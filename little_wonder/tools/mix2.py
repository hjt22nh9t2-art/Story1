"""Generischer Mix: Sprache (Lippensync-Quelle) + Musik/Geräusche aus <story>/cues.py.
Aufruf: python tools/mix2.py story_002  -> build/<story>_mix_en.wav"""
import json, sys, pathlib, importlib.util, numpy as np, soundfile as sf
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import sound as S
ROOT = pathlib.Path(__file__).resolve().parent.parent; story = ROOT / sys.argv[1]
sc = json.loads((story / 'script.json').read_text()); DUR = sc['duration']; N = S.n(DUR)
voice = np.zeros(N)
for ln in sc['lines']:
    x, sr = sf.read(story / 'audio' / f"{ln['id']}.wav"); o = S.n(ln['at']); e = min(N, o + len(x)); voice[o:e] += x[:e - o] * (1.0 if ln['who'] == 'narrator' else 1.05)
vr = np.sqrt(np.convolve(voice ** 2, np.ones(4800) / 4800, 'same')); duck = np.convolve(1 - 0.7 * np.clip(vr / 0.05, 0, 1), np.ones(9600) / 9600, 'same')
LR = np.zeros((N, 2))
def add(x, at, g=1.0, pan=0.0, duck=False):
    o = S.n(at)
    if o >= N: return
    e = min(N, o + len(x)); seg = x[:e - o] * g * (duck_env[o:e] if duck else (0.45 + 0.55 * duck_env[o:e]))
    LR[o:e, 0] += seg * np.cos((pan + 1) * np.pi / 4) * 1.414; LR[o:e, 1] += seg * np.sin((pan + 1) * np.pi / 4) * 1.414
duck_env = duck
spec = importlib.util.spec_from_file_location('cues', story / 'cues.py'); cues = importlib.util.module_from_spec(spec); spec.loader.exec_module(cues)
cues.build(S, add, DUR)
bed = LR.mean(1).copy(); act = vr > 0.01
LR += (voice * 2.7)[:, None]
if act.any(): print('Sprache RMS dB', round(20 * np.log10(np.sqrt(((voice * 2.7)[act] ** 2).mean())), 1), '| Bett während Sprache dB', round(20 * np.log10(np.sqrt((bed[act] ** 2).mean())), 1))
if not sc.get('loop'): LR[:S.n(0.02)] *= np.linspace(0, 1, S.n(0.02))[:, None]; LR[-S.n(0.6):] *= np.linspace(1, 0, S.n(0.6))[:, None]
(ROOT / 'build').mkdir(exist_ok=True); out = ROOT / 'build' / f'{story.name}_mix_en.wav'
sf.write(out, (LR / np.abs(LR).max() * 0.7).astype(np.float32), S.SR, subtype='FLOAT'); print('ok', out)
