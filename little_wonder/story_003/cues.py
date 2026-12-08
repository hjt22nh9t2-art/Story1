"""Ton-Plan Folge 003: Musik + Geräusche (eigene Synthese) – zeitlich passend zur Animation."""
def build(S, add, dur):
    add(S.music3(dur), 0, 0.3, duck=True)
    add(S.wind(dur), 0, 0.025)
    for at, p in [(9.0, -0.6), (26.8, 0.5)]: add(S.bird(), at, 0.03, p)
    # Luna (Piepser zu den Schnabel-Zeiten aus episode.js)
    for at, f in [(0.55, 2500), (0.8, 2800), (3.0, 2400), (4.35, 2700), (13.55, 2600), (13.75, 2900), (16.0, 2700), (17.0, 2800), (18.55, 2900), (23.4, 2800), (23.6, 3100), (25.9, 2900), (26.1, 3200), (27.3, 3000), (29.4, 2700), (29.6, 3000), (32.1, 2900), (34.2, 3000)]:
        add(S.chirp(f0=f), at, 0.22, 0.1)
    add(S.chirps(3, f0=3000, gap=0.07), 5.05, 0.22, 0.2)              # „Iiiih!“ beim Sprung
    add(S.sad_chirp(), 8.7, 0.22, 0.1); add(S.sad_chirp(), 12.2, 0.2, 0.1)
    add(S.rustle(0.4), 0.6, 0.1)                                       # Strecken
    add(S.flutter(1.2, 10), 1.65, 0.12, 0.1); add(S.thud(), 2.9, 0.12, 0.1)
    add(S.step(), 4.25, 0.15, 0.1); add(S.flutter(0.9, 11), 4.95, 0.14, 0.2); add(S.whoosh(0.5), 5.2, 0.15, 0.2)
    # Pip
    for at, f in [(3.6, 1000), (3.9, 1100), (13.4, 1050), (13.7, 1150), (15.8, 1000), (16.3, 1100), (16.8, 1200), (24.85, 1050), (25.35, 1150), (25.85, 1250), (28.9, 1000), (29.2, 1100), (31.0, 1050), (31.3, 1150), (34.0, 1100)]:
        add(S.yip(f0=f), at, 0.2, 0.3)
    add(S.yip(f0=900, up=1.8, d=0.22), 5.1, 0.28, 0.3); add(S.yip(f0=1100, up=1.6), 18.0, 0.2, 0.3)
    for k in range(5): add(S.step(), 5.05 + k * 0.15, 0.2, 0.3)
    add(S.boing(0.35, 320, 720), 5.86, 0.2, 0.3); add(S.thud(), 5.9, 0.3, 0.3); add(S.rustle(0.6), 5.95, 0.15, 0.3)
    add(S.shimmer(1.6), 6.0, 0.07, 0.3)                                # Sterne
    add(S.whimper(d=0.7), 9.3, 0.15, 0.3)
    # Milo kommt
    for k in range(4): add(S.step(), 6.3 + k * 0.26, 0.22, -0.1)
    # Üben: Flattern von allen
    add(S.flutter(2.3, 6), 15.5, 0.1, 0.0)
    for at in [16.1, 16.8, 17.45]: add(S.step(), at + 0.33, 0.12, 0.1)
    add(S.boing(0.3, 260, 140), 17.6, 0.18, 0.3); add(S.thud(), 17.95, 0.18, 0.3); add(S.rustle(0.6), 17.9, 0.12, 0.3)
    add(S.flutter(0.5, 9), 18.05, 0.12, 0.0)
    # Countdown-Wipper + Wurf + Flug
    for at in [19.55, 20.25, 20.95]: add(S.tick(), at, 0.12)
    add(S.whoosh(0.6), 21.15, 0.22)
    add(S.flutter(1.8, 10), 21.2, 0.16, 0.1); add(S.boing(0.4, 500, 250), 22.15, 0.1, 0.1)
    add(S.flutter(5.0, 6), 23.0, 0.1, 0.2)
    add(S.pling(), 23.2, 0.25); add(S.shimmer(4.8), 23.3, 0.07, 0.3)
    for h in [24.75, 25.55]: add(S.step(), h + 0.66, 0.22)
    for k in range(6): add(S.step(), 26.15 + k * 0.2, 0.12, 0.3)
    add(S.thud(), 27.55, 0.2, 0.3)
    add(S.flutter(0.8, 9), 28.4, 0.12); add(S.rustle(0.5), 29.25, 0.15); add(S.rustle(1.4), 29.5, 0.08)
    add(S.pling(), 34.4, 0.22)
