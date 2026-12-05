// Web Audio 12트랙 믹서. 모든 스템은 디코드를 마친 뒤 같은 `when`·`offset`으로 시작한다.
import { FADER_MIN, MEDIA_BASE, SECTION_SECONDS, STEMS, type CompState, type MixState, type StemId } from './config';

export type Codec = 'opus' | 'aac';
export const MASTER_METER = STEMS.length; // 미터 입력 번호: 0~11 채널, 12 마스터(리미터 앞)

export const dbToGain = (db: number) => (db <= FADER_MIN ? 0 : Math.pow(10, db / 20));

export interface Loop {
  enabled: boolean;
  start: number;
  end: number;
}

interface Chain {
  input: AudioNode;
  hpf: BiquadFilterNode;
  low: BiquadFilterNode;
  mid: BiquadFilterNode;
  high: BiquadFilterNode;
  fader: GainNode;
  gate: GainNode;
  setPan: (pan: number) => void;
}

class DecodeError extends Error {}

export class MixEngine {
  readonly ctx: AudioContext;
  peaks = new Float32Array(STEMS.length + 1);
  compGr = 0;
  limiterGr = 0;
  codec: Codec = 'opus';
  loop: Loop = { enabled: true, start: 0, end: SECTION_SECONDS };
  onEnded: (() => void) | null = null;

  private chains = new Map<StemId, Chain>();
  private comp!: AudioWorkletNode;
  private master!: GainNode;
  private transport!: GainNode;
  private buffers = new Map<StemId, AudioBuffer>();
  private sources: AudioBufferSourceNode[] = [];
  private startedAt = 0;
  private startOffset = 0;
  private pausedAt = 0;
  private ready: Promise<void>;

  /** 사용자 조작(클릭) 안에서 만들어야 iOS에서 소리가 난다. */
  constructor() {
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'playback'; // iPhone 무음 스위치가 켜져 있어도 재생
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) throw new Error('이 브라우저는 Web Audio를 지원하지 않아 실습 음원을 재생할 수 없다.');
    this.ctx = new Ctor();
    void this.ctx.resume();
    this.ready = this.build();
  }

  private async build() {
    const ctx = this.ctx;
    if (!ctx.audioWorklet) throw new Error('이 브라우저는 AudioWorklet을 지원하지 않는다.');
    await ctx.audioWorklet.addModule('/audio-worklets/mix-processors.js');

    const meter = new AudioWorkletNode(ctx, 'mix-meter', { numberOfInputs: STEMS.length + 1, numberOfOutputs: 1, outputChannelCount: [1] });
    meter.port.onmessage = (e: MessageEvent<Float32Array>) => {
      // 화면이 읽어 갈 때까지 최댓값을 모아 둔다
      for (let i = 0; i < this.peaks.length; i++) this.peaks[i] = Math.max(this.peaks[i], e.data[i]);
    };
    meter.connect(ctx.destination); // 출력은 무음. 연결해야 처리기가 계속 돈다.

    const limiter = new AudioWorkletNode(ctx, 'mix-dynamics', {
      outputChannelCount: [2],
      channelCount: 2,
      channelCountMode: 'explicit',
      processorOptions: { mode: 'limiter', ceilingDb: -3 },
    });
    limiter.port.onmessage = (e: MessageEvent<number>) => (this.limiterGr = e.data);

    this.master = new GainNode(ctx, { channelCount: 2, channelCountMode: 'explicit' });
    this.transport = new GainNode(ctx, { gain: 0 });
    this.master.connect(meter, 0, MASTER_METER);
    this.master.connect(limiter).connect(this.transport).connect(ctx.destination);

    this.comp = new AudioWorkletNode(ctx, 'mix-dynamics', { outputChannelCount: [1], channelCount: 1, channelCountMode: 'explicit' });
    this.comp.port.onmessage = (e: MessageEvent<number>) => (this.compGr = e.data);

    STEMS.forEach((stem, index) => {
      const filter = (type: BiquadFilterType, frequency: number, Q = 1) => new BiquadFilterNode(ctx, { type, frequency, Q });
      // highpass의 Q는 dB 단위다. -3.01dB가 Butterworth.
      const hpf = filter('highpass', 10, -3.01);
      const low = filter('lowshelf', 100);
      const mid = filter('peaking', 1000);
      const high = filter('highshelf', 8000);
      const fader = new GainNode(ctx);
      const gate = new GainNode(ctx);
      hpf.connect(low).connect(mid).connect(high);
      if (stem.id === 'vox_main') high.connect(this.comp).connect(fader);
      else high.connect(fader);
      fader.connect(gate);
      gate.connect(meter, 0, index);

      let setPan: Chain['setPan'];
      if (stem.stereo) {
        // 밸런스: 반대쪽 채널만 줄인다
        const splitter = new ChannelSplitterNode(ctx, { numberOfOutputs: 2 });
        const merger = new ChannelMergerNode(ctx, { numberOfInputs: 2 });
        const left = new GainNode(ctx);
        const right = new GainNode(ctx);
        gate.connect(splitter);
        splitter.connect(left, 0).connect(merger, 0, 0);
        splitter.connect(right, 1).connect(merger, 0, 1);
        merger.connect(this.master);
        setPan = (p) => {
          this.ramp(left.gain, Math.min(1, 1 - p / 100));
          this.ramp(right.gain, Math.min(1, 1 + p / 100));
        };
      } else {
        const panner = new StereoPannerNode(ctx);
        gate.connect(panner).connect(this.master);
        setPan = (p) => this.ramp(panner.pan, p / 100);
      }
      this.chains.set(stem.id, { input: hpf, hpf, low, mid, high, fader, gate, setPan });
    });
  }

  private ramp(param: AudioParam, value: number) {
    param.setTargetAtTime(value, this.ctx.currentTime, 0.015);
  }

  private setComp(comp: CompState) {
    this.ramp(this.comp.parameters.get('threshold')!, comp.on ? comp.threshold : 0);
    this.ramp(this.comp.parameters.get('ratio')!, comp.on ? comp.ratio : 1);
  }

  async apply(mix: MixState, masterDb: number) {
    await this.ready;
    const anySolo = STEMS.some((s) => mix.channels[s.id].solo);
    for (const stem of STEMS) {
      const c = mix.channels[stem.id];
      const n = this.chains.get(stem.id)!;
      this.ramp(n.hpf.frequency, c.hpfOn ? c.hpf : 10);
      this.ramp(n.low.gain, c.low);
      this.ramp(n.mid.frequency, c.midFreq);
      this.ramp(n.mid.gain, c.mid);
      this.ramp(n.high.gain, c.high);
      this.ramp(n.fader.gain, dbToGain(c.fader));
      this.ramp(n.gate.gain, !c.mute && (!anySolo || c.solo) ? 1 : 0);
      n.setPan(c.pan);
    }
    this.setComp(mix.comp);
    this.ramp(this.master.gain, dbToGain(masterDb));
  }

  /** 구간 하나(12파일)를 내려받아 디코드한다. Opus를 디코드하지 못하면 전부 AAC로 다시 받는다. */
  async load(section: number, signal: AbortSignal, onProgress: (ratio: number, decoded: number) => void) {
    await this.ready;
    this.pause();
    this.buffers.clear(); // 이전 구간의 메모리를 먼저 놓아준다
    this.pausedAt = 0;
    this.loop = { enabled: this.loop.enabled, start: 0, end: SECTION_SECONDS };
    try {
      await this.loadWith(this.codec, section, signal, onProgress);
    } catch (error) {
      if (!(error instanceof DecodeError) || this.codec !== 'opus' || signal.aborted) throw error;
      this.codec = 'aac';
      this.buffers.clear();
      await this.loadWith('aac', section, signal, onProgress);
    }
  }

  private async loadWith(codec: Codec, section: number, signal: AbortSignal, onProgress: (ratio: number, decoded: number) => void) {
    const ext = codec === 'opus' ? 'webm' : 'm4a';
    const fraction = new Array<number>(STEMS.length).fill(0);
    const loaded = new Map<StemId, AudioBuffer>();
    const report = () => onProgress(fraction.reduce((a, b) => a + b, 0) / STEMS.length, loaded.size);
    let failed = false;

    const one = async (index: number) => {
      const { id } = STEMS[index];
      const response = await fetch(`${MEDIA_BASE}/s${section + 1}/${id}.${ext}`, { signal });
      if (!response.ok) throw new Error(`음원을 받지 못했다 (${response.status}).`);
      const total = Number(response.headers.get('Content-Length')) || 0;
      let data: ArrayBuffer;
      if (response.body && total) {
        const reader = response.body.getReader();
        const chunks: Uint8Array<ArrayBuffer>[] = [];
        let received = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value as Uint8Array<ArrayBuffer>);
          received += value.length;
          fraction[index] = Math.min(1, received / total) * 0.8;
          report();
        }
        data = await new Blob(chunks).arrayBuffer();
      } else {
        data = await response.arrayBuffer();
      }
      let buffer: AudioBuffer;
      try {
        buffer = await this.ctx.decodeAudioData(data);
      } catch {
        throw new DecodeError('음원을 디코드하지 못했다.');
      }
      if (buffer.duration < SECTION_SECONDS - 0.05) throw new DecodeError('디코드한 음원의 길이가 모자란다.');
      loaded.set(id, buffer);
      fraction[index] = 1;
      report();
    };

    // 첫 파일로 디코드 가능 여부를 확인한 뒤 나머지를 세 개씩 받는다
    await one(0);
    let next = 1;
    const worker = async () => {
      while (next < STEMS.length && !failed && !signal.aborted) {
        try {
          await one(next++);
        } catch (error) {
          failed = true;
          throw error;
        }
      }
    };
    const results = await Promise.allSettled([worker(), worker(), worker()]);
    const rejected = results.find((r): r is PromiseRejectedResult => r.status === 'rejected');
    if (rejected) throw rejected.reason;
    if (signal.aborted) throw new DOMException('aborted', 'AbortError');
    this.buffers = loaded;
  }

  get playing() {
    return this.sources.length > 0;
  }

  get loadedCount() {
    return this.buffers.size;
  }

  /** 구간 안의 현재 위치(초) */
  position(): number {
    if (!this.playing) return this.pausedAt;
    const raw = this.startOffset + Math.max(0, this.ctx.currentTime - this.startedAt);
    const { enabled, start, end } = this.loop;
    if (enabled && raw >= end) return start + ((raw - end) % (end - start));
    return Math.min(raw, SECTION_SECONDS);
  }

  async play(from = this.pausedAt) {
    if (this.buffers.size !== STEMS.length) return;
    await this.ctx.resume();
    this.pause();
    const { enabled, start, end } = this.loop;
    let offset = from;
    if (enabled && (offset < start || offset >= end - 0.01)) offset = start;
    if (offset >= SECTION_SECONDS - 0.01) offset = 0;

    // 모든 소스를 먼저 만든 다음 하나의 시각으로 예약한다
    const sources = STEMS.map((stem) => {
      const source = new AudioBufferSourceNode(this.ctx, { buffer: this.buffers.get(stem.id)!, loop: enabled, loopStart: start, loopEnd: end });
      source.connect(this.chains.get(stem.id)!.input);
      return source;
    });
    const when = this.ctx.currentTime + 0.1;
    for (const source of sources) source.start(when, offset);
    sources[0].onended = () => {
      if (this.sources !== sources) return;
      this.release(sources, 0);
      this.sources = [];
      this.pausedAt = 0;
      this.onEnded?.();
    };
    this.sources = sources;
    this.startedAt = when;
    this.startOffset = offset;
    const gain = this.transport.gain;
    gain.setValueAtTime(0, when);
    gain.linearRampToValueAtTime(1, when + 0.02);
  }

  private release(sources: AudioBufferSourceNode[], at: number) {
    for (const source of sources) {
      source.onended = () => source.disconnect();
      try {
        source.stop(at);
      } catch {
        source.disconnect();
      }
    }
  }

  pause() {
    if (!this.playing) return;
    this.pausedAt = this.position();
    const now = this.ctx.currentTime;
    const gain = this.transport.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(0, now + 0.02); // 클릭 방지
    this.release(this.sources, now + 0.025);
    this.sources = [];
  }

  async seek(to: number) {
    if (this.playing) await this.play(to);
    else this.pausedAt = to;
  }

  async setLoop(loop: Loop) {
    const at = this.position();
    this.loop = loop;
    if (this.playing) await this.play(at);
  }

  close() {
    this.pause();
    this.buffers.clear();
    void this.ctx.close();
  }
}
