import numpy as np, json, vlm, study
AC = {
 "A320": dict(b=34.1, S=122.6, lam=0.24, sw=25.0, dih=5.1, W=64000, Y0=1.98),
 "B737": dict(b=34.32, S=124.6, lam=0.20, sw=25.0, dih=6.0, W=66000, Y0=1.88),
}
L = 2.5                               # длина законцовки по дуге, м (как у шарклета и винглета 737)
def setup(a):
    for m in (vlm, study):
        m.B = a['b']; m.S = a['S']; m.Y0 = a['Y0']
    vlm.AR = a['b'] ** 2 / a['S']; vlm.LAM = a['lam']
    vlm.CR = 2 * a['S'] / (a['b'] * (1 + a['lam'])); vlm.CT = a['lam'] * vlm.CR
    vlm.SW_C4 = np.radians(a['sw']); vlm.DIH = np.radians(a['dih'])
    vlm.L_DEV = L; vlm.S_DEV = L * vlm.CT * (1 + 0.35) / 2; vlm.C_DEV_END = 0.35 * vlm.CT
    study.L_DEV = vlm.L_DEV; study.S_DEV = vlm.S_DEV; study.W = a['W']; study._cache.clear()
def main():
    c = study.CASES["cruise"]; out = {}
    for name, a in AC.items():
        setup(a); lim = (36.0 - a['b']) / 2
        rows = []
        for th in np.arange(60, 89.6, 0.5):
            P, aa = vlm.parabola(th)
            if P[:, 0].max() > lim + 1e-9: continue
            r = study.evaluate(c, f'p{th}', [P], th); r.update(theta=float(th), a=float(aa), reach=float(P[:, 0].max()), height=float(P[:, 1].max())); rows.append(r)
        best = min(rows, key=lambda r: r['dP'])
        vert = study.evaluate(c, 'v', [vlm.canted(90)], 90)
        cans = []
        for g in np.arange(60, 90.1, 1.0):
            P = vlm.canted(g)
            if P[:, 0].max() <= lim: r = study.evaluate(c, f'c{g}', [P], g); r['gamma'] = float(g); cans.append(r)
        bc = min(cans, key=lambda r: r['dP'])
        out[name] = dict(best=best, vert=vert, canted=bc, lim=lim, L=L, S_dev=vlm.S_DEV, c_root=vlm.CT, c_end=vlm.C_DEV_END, sw_dev=38.0)
        print(name, 'вылет до %.2f м' % lim, '| парабола θ=%.1f a=%.3f 1/м вылет %.2f высота %.2f м δ=%.2f° dP=%.2f%% dm=%.0f кг' % (best['theta'], best['a'], best['reach'], best['height'], best['delta'], best['dP'], best['dm']),
              '| прямая γ=%.0f dP=%.2f%%' % (bc['gamma'], bc['dP']), '| вертикальная dP=%.2f%%' % vert['dP'])
    json.dump(out, open('aircraft.json', 'w'), default=float, ensure_ascii=False, indent=1)

if __name__ == "__main__":
    main()
