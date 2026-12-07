import numpy as np, json, vlm, study
from vlm import *
LIM = (36.0 - B) / 2          # допустимый вылет законцовки вбок, м
out = {}
for ck, c in study.CASES.items():
    res = {'par': [], 'can': []}
    for th in np.arange(60, 89.1, 1.0):
        P, a = parabola(th)
        if P[:, 0].max() <= LIM + 1e-9:
            r = study.evaluate(c, f'cp{th}', [P], th); r.update(theta=th, a=a, reach=P[:, 0].max()); res['par'].append(r)
    for g in np.arange(60, 90.1, 1.0):
        P = canted(g)
        if P[:, 0].max() <= LIM + 1e-9:
            r = study.evaluate(c, f'cc{g}', [P], g); r.update(gamma=g, reach=P[:, 0].max()); res['can'].append(r)
    # раздвоенная в пределах 36 м: верх — парабола, низ — прямой элемент вниз
    best = None
    for th_u in [80, 84, 88]:
        for g_l in [-30, -45, -60]:
            Pu0, _ = parabola(th_u)
            Pu = arc_points(lambda t: tuple(np.interp(t, np.linspace(0, 1, len(Pu0)), Pu0[:, i]) for i in (0, 1)), L=0.65 * L_DEV)
            Pl = arc_points(lambda t: (t * np.cos(np.radians(g_l)), t * np.sin(np.radians(g_l))), L=0.35 * L_DEV)
            if max(Pu[:, 0].max(), Pl[:, 0].max()) > LIM: continue
            r = study.evaluate(c, f'sp{th_u}{g_l}', [Pu, Pl], 70); r.update(th_u=th_u, g_l=g_l)
            if best is None or r['dP'] < best['dP']: best = r
    res['split'] = best
    # просто удлинить крыло до 36 м (законцовка короче, площадь пропорционально меньше)
    oL, oS, oC = vlm.L_DEV, vlm.S_DEV, vlm.C_DEV_END
    vlm.L_DEV = LIM; vlm.S_DEV = oS * LIM / oL; vlm.C_DEV_END = 2 * vlm.S_DEV / vlm.L_DEV - CT
    so = study.S_DEV; study.S_DEV = vlm.S_DEV; study.L_DEV = vlm.L_DEV
    res['ext'] = study.evaluate(c, 'ext36', [arc_points(lambda t: (t, 0.0), L=LIM)], 0)
    vlm.L_DEV, vlm.S_DEV, vlm.C_DEV_END = oL, oS, oC; study.S_DEV = oS; study.L_DEV = oL
    bp = min(res['par'], key=lambda r: r['dP']); bc = min(res['can'], key=lambda r: r['dP'])
    print(ck, 'вылет не больше %.2f м' % LIM)
    print('  парабола: лучший theta=%.0f a(натура)=%.3f a(модель)=%.2f dP=%.2f%% dm=%.0f M/M0=%.3f' % (bp['theta'], bp['a'], bp['a'] * SCALE, bp['dP'], bp['dm'], bp['Mr']))
    print('  прямая под углом: лучший gamma=%.0f dP=%.2f%%' % (bc['gamma'], bc['dP']))
    print('  вертикальная: dP=%.2f%%' % [r for r in res['can'] if r['gamma'] == 90][0]['dP'])
    print('  раздвоенная: dP=%.2f%% (верх %s, низ %s)' % (best['dP'], best['th_u'], best['g_l']))
    print('  удлинение до 36 м: dP=%.2f%% dm=%.0f' % (res['ext']['dP'], res['ext']['dm']))
    print('  парабола по theta:', [(r['theta'], round(r['dP'], 2)) for r in res['par']])
    out[ck] = res
json.dump(out, open('constrained.json', 'w'), default=float, ensure_ascii=False, indent=1)
