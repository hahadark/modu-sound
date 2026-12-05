// 믹싱 실습용 AudioWorklet. 브라우저 내장 DynamicsCompressorNode는 자동 보정 게인과 지연이 있어 쓰지 않는다.
// 아래 처리기들은 지연이 없으므로 12트랙의 시간 정렬이 그대로 유지된다.

const REPORT_SAMPLES = 1536;
const coef = (sec) => Math.exp(-1 / (sec * sampleRate));
const peakAt = (input, i) => {
  let p = 0;
  for (let c = 0; c < input.length; c++) p = Math.max(p, Math.abs(input[c][i]));
  return p;
};

class MixDynamics extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'threshold', defaultValue: 0, minValue: -60, maxValue: 0, automationRate: 'k-rate' },
      { name: 'ratio', defaultValue: 1, minValue: 1, maxValue: 100, automationRate: 'k-rate' },
    ];
  }

  constructor(options) {
    super();
    // limiter: 순간 어택, 천장(ceiling)을 넘는 샘플이 나가지 않는다.
    this.limiter = options.processorOptions?.mode === 'limiter';
    this.ceiling = Math.pow(10, (options.processorOptions?.ceilingDb ?? -3) / 20);
    this.attack = coef(0.01);
    this.release = coef(0.15);
    this.env = 0;
    this.gain = 1;
    this.minGain = 1;
    this.count = 0;
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    const output = outputs[0];
    const frames = output[0].length;
    const threshold = parameters.threshold[0];
    const slope = 1 - 1 / parameters.ratio[0];
    for (let i = 0; i < frames; i++) {
      const x = input.length ? peakAt(input, i) : 0;
      let g = 1;
      if (this.limiter) {
        const need = x > this.ceiling ? this.ceiling / x : 1;
        this.gain = Math.min(need, 1 - (1 - this.gain) * this.release);
        g = this.gain;
      } else {
        const c = x > this.env ? this.attack : this.release;
        this.env = c * this.env + (1 - c) * x;
        const over = 20 * Math.log10(this.env + 1e-9) - threshold;
        if (over > 0 && slope > 0) g = Math.pow(10, (-over * slope) / 20);
      }
      if (g < this.minGain) this.minGain = g;
      for (let c = 0; c < output.length; c++) {
        const src = input[c] || input[0];
        output[c][i] = src ? src[i] * g : 0;
      }
    }
    this.count += frames;
    if (this.count >= REPORT_SAMPLES) {
      this.port.postMessage(-20 * Math.log10(this.minGain)); // GR(dB)
      this.count = 0;
      this.minGain = 1;
    }
    return true;
  }
}

class MixMeter extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.peaks = new Float32Array(options.numberOfInputs);
    this.count = 0;
  }

  process(inputs, outputs) {
    for (let n = 0; n < inputs.length; n++) {
      for (const channel of inputs[n]) {
        for (let i = 0; i < channel.length; i++) {
          const a = Math.abs(channel[i]);
          if (a > this.peaks[n]) this.peaks[n] = a;
        }
      }
    }
    this.count += outputs[0][0].length;
    if (this.count >= REPORT_SAMPLES) {
      this.port.postMessage(this.peaks);
      this.peaks.fill(0);
      this.count = 0;
    }
    return true;
  }
}

registerProcessor('mix-dynamics', MixDynamics);
registerProcessor('mix-meter', MixMeter);
