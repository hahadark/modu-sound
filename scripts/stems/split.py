"""원본 스템(12개, 298초)을 6구간으로 잘라 AAC·Opus로 다시 인코딩한다.
사용: python scripts/stems/split.py <원본 폴더> <출력 폴더>  (음원은 저장소에 넣지 않는다)
출력: <출력>/s1..s6/<id>.{m4a,webm}, 구간별 RMS/피크를 담은 sections.json
"""
import json, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np

SR, TOTAL, N = 48000, 14304000, 6
SEG = TOTAL // N  # 2,384,000 샘플 (49.667초)
FADE = int(SR * 0.01)  # 구간 반복의 이음매 클릭 방지

src, out = Path(sys.argv[1]), Path(sys.argv[2])
meta = json.loads((src / 'stems.json').read_text(encoding='utf-8'))

def decode(path, ch):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch)

def encode(data, ch, path, codec):
    rate = {'aac': {1: '128k', 2: '192k'}, 'libopus': {1: '64k', 2: '112k'}}[codec][ch]
    extra = ['-movflags', '+faststart'] if codec == 'aac' else []
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-',
                    '-map_metadata', '-1', '-c:a', codec, '-b:a', rate, *extra, str(path)],
                   input=data.tobytes(), check=True)

def run(stem):
    ch, sid = stem['channels'], stem['id']
    stats = []
    for kind, codec, ext in (('aac', 'aac', 'm4a'), ('opus', 'libopus', 'webm')):
        pcm = decode(src / stem['files'][kind], ch)
        assert len(pcm) >= TOTAL - 960, (sid, kind, len(pcm))
        pcm = np.pad(pcm, ((0, max(0, TOTAL - len(pcm))), (0, 0)))[:TOTAL]
        for i in range(N):
            seg = pcm[i * SEG:(i + 1) * SEG].copy()
            if kind == 'aac':
                stats.append({'rms': float(10 * np.log10(np.mean(seg ** 2) + 1e-20)),
                              'peak': float(20 * np.log10(np.abs(seg).max() + 1e-10))})
            ramp = np.linspace(0, 1, FADE, dtype=np.float32)[:, None]
            seg[:FADE] *= ramp
            seg[-FADE:] *= ramp[::-1]
            d = out / f's{i + 1}'
            d.mkdir(parents=True, exist_ok=True)
            encode(seg, ch, d / f'{sid}.{ext}', codec)
    print('done', sid, flush=True)
    return sid, stats

with ThreadPoolExecutor(4) as ex:
    result = dict(ex.map(run, meta['stems']))
(out / 'sections.json').write_text(json.dumps(result, indent=1), encoding='utf-8')
