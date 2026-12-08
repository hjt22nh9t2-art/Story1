"""Ton-Plan Folge 004 (Neuauflage „Magic Egg“): Sounddesign aus Folge 001, angepasst an den neuen Mixer."""
import numpy as np
def build(S, add, dur):
    add(S.music(dur), 0, 0.3, duck=True)
    add(S.wind(dur), 0, 0.025)
    for at, p in [(1.2, -0.6), (6.8, 0.5), (12.5, -0.4), (22.8, 0.6), (31.5, -0.5), (34.2, 0.4)]: add(S.bird(), at, 0.04, p)
    for h in [-0.14, 0.62, 1.4, 2.35, 3.15]:
        add(S.boing(), max(0, h + 0.16), 0.2); add(S.step(), h + 0.69, 0.3)
    add(S.pling(), 4.55, 0.35, -0.3)
    for k in range(9): add(S.step(), 7.75 + k * 0.33, 0.28, (-1) ** k * 0.15)
    r = np.random.default_rng(3)
    for k in range(26): add(S.twinkle(), 9.4 + k * 0.4 + r.random() * 0.2, 0.1, r.uniform(-0.5, 0.5))
    add(S.rustle(0.8), 11.0, 0.22); add(S.tick(), 13.95, 0.28); add(S.rustle(0.5), 14.2, 0.18)
    add(S.riser(1.0), 15.0, 0.16)
    for k in range(30):
        at = 16.0 + k * 0.13
        if at < 19.9: add(S.rattle(800 + r.random() * 300), at, 0.15 * (0.5 + 0.5 * np.sin(at * 5.1)) + 0.04)
    add(S.boing(0.35, 500, 260), 16.45, 0.16)
    for at in [18.5, 18.9, 19.25, 19.55]: add(S.crack(), at, 0.45)
    add(S.riser(0.9), 19.1, 0.18); add(S.pop(), 20.0, 0.5); add(S.pling(), 20.05, 0.28)
    add(S.thud(), 20.9, 0.22, -0.4)
    add(S.poof(), 26.12, 0.45); add(S.shimmer(1.2), 26.2, 0.08)
    add(S.thud(), 29.95, 0.3, 0.3); add(S.tick(), 30.2, 0.18)
    for k in range(int((36 - 29.4) / 0.2)): add(S.flap(), 29.4 + k * 0.2, 0.07, 0.4)
    add(S.pling(), 34.6, 0.28)
