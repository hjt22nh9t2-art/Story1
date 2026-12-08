"""Ton-Plan Folge 002: Musik + Geräusche (eigene Synthese) – zeitlich passend zur Animation."""
def build(S, add, dur):
    add(S.music2(dur), 0, 0.3, duck=True)
    add(S.wind(dur), 0, 0.025)
    for at, p in [(1.0, -0.6), (8.8, 0.5), (19.0, -0.4), (33.8, 0.5)]: add(S.bird(), at, 0.04, p)
    add(S.bubble_grow(3.2), 0.1, 0.22, 0.3)
    add(S.shimmer(0.8), 3.3, 0.2, 0.4)
    yips = [(2.7, 1000), (3.05, 1100), (4.3, 950), (4.85, 1050), (5.4, 1150), (6.2, 1200), (25.25, 1050), (25.5, 1150), (27.0, 1100), (27.3, 1200), (31.05, 1000), (31.35, 1100), (31.65, 1200), (34.0, 1100)]
    for at, f in yips: add(S.yip(f0=f), at, 0.2, 0.3)
    add(S.yip(f0=900, up=1.8, d=0.22), 9.55, 0.35, 0.3)                  # „Yip?!“
    add(S.whimper(), 11.9, 0.22, 0.4); add(S.whimper(d=0.7), 13.2, 0.2, 0.4)
    for at in [4.42, 4.97, 5.52]: add(S.step(), at, 0.25, 0.3)
    add(S.boing(0.35, 300, 700), 6.15, 0.18, 0.3); add(S.whoosh(0.5), 6.4, 0.2, 0.3); add(S.thud(), 6.85, 0.35, 0.3); add(S.rustle(0.6), 6.9, 0.18, 0.3)
    add(S.shimmer(1.0), 8.4, 0.18, 0.3); add(S.bubble_grow(1.0), 8.6, 0.12, 0.3)
    add(S.whoosh(0.8), 9.5, 0.12, 0.3)
    add(S.tick(), 10.35, 0.2, -0.1); add(S.thud(), 10.7, 0.12, -0.1)                   # Stab fällt
    for k in range(5): add(S.step(), 15.0 + k * 0.28, 0.25, 0.1)
    for h in [16.55, 17.45]: add(S.boing(0.3, 240, 520), h + 0.15, 0.15); add(S.step(), h + 0.72, 0.3)
    add(S.pling(), 19.35, 0.3, -0.2)                                       # Idee!
    add(S.blow_air(0.9), 20.45, 0.15)                                      # Einatmen
    add(S.blow_air(2.3), 21.45, 0.3, 0.2); add(S.shimmer(2.6), 21.6, 0.1, 0.4)
    add(S.bubble_pop(), 24.75, 0.6, 0.1); add(S.shimmer(0.6), 24.8, 0.2)
    add(S.thud(), 25.12, 0.22); add(S.pant(6), 25.6, 0.12, 0.2)
    for k in range(5): add(S.lick(), 26.8 + k * 0.17, 0.25, -0.1)
    add(S.step(), 28.7, 0.25, 0.2); add(S.tick(), 28.95, 0.25, 0.2)
    add(S.blow_air(0.5), 29.35, 0.14, 0.2); add(S.bubble_grow(1.2), 29.45, 0.06, 0.1)
    add(S.bubble_pop(big=False), 30.75, 0.45)
    add(S.tick(), 31.25, 0.2, 0.2); add(S.rustle(0.8), 31.2, 0.15, 0.2); add(S.pant(8), 31.8, 0.1, 0.2)
    add(S.pling(), 34.4, 0.25)
