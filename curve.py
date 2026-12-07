import numpy as np, json, vlm, study, aircraft
from aircraft import AC, setup
c = study.CASES['cruise']; out = {}
for name in ["A320", "B737"]:
    setup(AC[name]); pts = []
    for th in list(np.arange(0, 88.1, 4.0)) + [78.0, 80.0]:
        P, a = vlm.parabola(th); r = study.evaluate(c, f'u{th}', [P], th)
        pts.append(dict(theta=float(th), dP=float(r['dP']), reach=float(P[:, 0].max()), dK=float(r['dK']), dm=float(r['dm'])))
    out[name] = sorted(pts, key=lambda p: p['theta'])
    print(name, [(p['theta'], round(p['dP'], 2), round(p['reach'], 2)) for p in out[name]])
json.dump(out, open('curve.json', 'w'), indent=1)
