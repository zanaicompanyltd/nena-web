#!/usr/bin/env python3
"""Add one new sign to Nena, or replace an old one.

    pip install "mediapipe==0.10.21" opencv-python-headless numpy scipy        (Python 3.9 to 3.12)
    python tools/add_sign.py film.mp4 --id hapana --label Hapana --group salamu --code S0071 --words hapana la

The film: one person, one sign, 1 to 4 seconds, from head to waist, good light, arms down at the beginning and at the end.
The film itself is not stored. Only the points of hands and body go into signs.json.
"""
import argparse, json, os, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sign import FPS, active_span, cut, features, fill, usage

GROUPS = 'salamu vitendo familia watu maswali viwakilishi vitu'.split()
POSE = [0, 2, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 23, 24]


def points(path):
    """Every picture of the film -> 75 points (33 body, 21 left hand, 21 right hand)."""
    import mediapipe as mp
    film = cv2.VideoCapture(path); fps = film.get(cv2.CAP_PROP_FPS) or 30; rows = []
    with mp.solutions.holistic.Holistic(model_complexity=1, min_detection_confidence=.5, min_tracking_confidence=.5) as h:
        while True:
            ok, f = film.read()
            if not ok: break
            H, W = f.shape[:2]; s = 720 / max(H, W)
            if s < 1: f = cv2.resize(f, (int(W * s), int(H * s)), interpolation=cv2.INTER_AREA)
            r = h.process(cv2.cvtColor(f, cv2.COLOR_BGR2RGB)); k = f.shape[1] / f.shape[0]
            get = lambda l, n: np.full((n, 4), np.nan) if l is None else np.array([[p.x * k, p.y, p.z * k, 1.] for p in l.landmark[:n]])
            rows.append(np.concatenate([get(r.pose_landmarks, 33), get(r.left_hand_landmarks, 21), get(r.right_hand_landmarks, 21)]))
    if len(rows) < 8: sys.exit('The film is too short, or it cannot be read.')
    return np.array(rows), fps


def figure(L, fps, a, b):
    """The movement for the drawn figure: 57 points, 15 pictures a second, one unit = width of the shoulders."""
    from scipy.signal import savgol_filter
    T = len(L); X = L[..., :2].copy(); P = fill(X[:, :33].reshape(T, -1)).reshape(T, 33, 2)
    width = np.percentile(np.linalg.norm(P[:, 11] - P[:, 12], axis=-1), 80); base = np.median((P[:, 11] + P[:, 12]) / 2, axis=0); hands = []
    for off, wrist in ((33, 15), (54, 16)):
        h = X[:, off:off + 21]; seen = np.isfinite(h[:, 0, 0])
        if seen.any():
            h = fill(h.reshape(T, -1)).reshape(T, 21, 2); h[~seen] += (P[~seen, wrist] - h[~seen, 0])[:, None]
        else: h = np.repeat(P[:, wrist][:, None], 21, 1)
        P[:, wrist] = np.where(seen[:, None], h[:, 0], P[:, wrist]); hands.append(h)
    A = np.concatenate([P[:, POSE], *hands], 1).reshape(T, -1)
    if T >= 7: A = savgol_filter(A, 7, 2, axis=0)
    n = max(3, int(round((b - a) * 15)) + 1); t = np.clip(np.linspace(a, b, n) * fps, 0, T - 1)
    return (np.stack([np.interp(t, np.arange(T), A[:, j]) for j in range(A.shape[1])], 1).reshape(n, -1, 2) - base) / width


def entry(path, o):
    L, fps = points(path); F = features(L, fps); a, b = active_span(F); C = cut(F, a, b); u = {s: usage(C, s) for s in 'LR'}
    if o.one_hand: u['L'] = .15                       # the left hand only rests on the body
    q = lambda x: np.round(np.asarray(x) * 100).astype(int).ravel().tolist()
    A = figure(L, fps, max(0, (a - 1) / FPS), min((len(L) - 1) / fps, b / FPS))
    feat = np.concatenate([np.concatenate([C[s][k] for k in ('w', 'tip', 'ext', 'pin', 'n', 'd')], 1) for s in 'LR'], 1)
    e = dict(id=o.id, code=o.code, sw=o.label, g=o.group, u=[round(u['L'], 2), round(u['R'], 2)], n=len(feat), f=q(feat), m=len(A), a=q(np.clip(A, -6, 6)))
    if o.words: e['w'] = o.words
    seen = [np.isfinite(L[:, k, 0]).mean() for k in (33, 54)]
    print(f'{len(L)} pictures, left hand seen in {seen[0]:.0%}, right hand in {seen[1]:.0%}, the sign lasts {(b - a) / FPS:.1f} s')
    if max(seen) < .7: print('WARNING: the hands are often not visible. Please film again with more light.')
    return e


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('film'); p.add_argument('--id', required=True); p.add_argument('--label', required=True); p.add_argument('--group', required=True, choices=GROUPS)
    p.add_argument('--code', default=''); p.add_argument('--words', nargs='*', default=[]); p.add_argument('--one-hand', action='store_true')
    p.add_argument('--data', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'signs.json'))
    o = p.parse_args(); D = json.load(open(o.data, encoding='utf8')); e = entry(o.film, o)
    old = next((i for i, s in enumerate(D['signs']) if s['id'] == o.id), None)
    if old is None: D['signs'].append(e)
    else: e = {**{k: v for k, v in D['signs'][old].items() if k in ('au', 'w')}, **e}; D['signs'][old] = e
    json.dump(D, open(o.data, 'w', encoding='utf8'), separators=(',', ':'), ensure_ascii=False)
    print(f"{'added' if old is None else 'replaced'}: {o.id}. Nena now knows {len(D['signs'])} signs. Please change VERSION in sw.js.")


if __name__ == '__main__': main()
