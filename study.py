import numpy as np, json, vlm
from vlm import *

G0 = 9.81; W = 64000.0                      # средняя крейсерская масса самолёта класса A320, кг
M_BEND = 3000.0                             # масса материала крыла, работающего на изгиб (оценка), кг
RHO_DEV = 18.0                              # масса законцовки на м2 площади, кг/м2
CASES = {
 "work":   dict(M=0.60, CL=0.50, CD0=0.0195, nu=2.7e-5, title="M = 0,6, CL = 0,5 (условия работы)"),
 "cruise": dict(M=0.78, H=11000, CD0=0.0205, nu=3.9e-5, title="M = 0,78, H = 11 км (реальный крейсер)"),
}
def qdyn(c):
    if 'CL' in c:
        return W * G0 / (S * c['CL'])
    rho, a = 0.3639, 295.07
    V = c['M'] * a
    return 0.5 * rho * V * V

def cf(Re, M):
    return 0.455 / (np.log10(Re) ** 2.58 * (1 + 0.144 * M * M) ** 0.65)

def dev_friction(c, q, theta_end_deg):
    V = np.sqrt(2 * q / (0.3639 if 'H' in c else 0.59))
    Re = V * (S_DEV / L_DEV) / c['nu']
    FF = 1 + 2.7 * 0.10 + 100 * 0.10 ** 4
    Q = 1 + 0.10 * np.sin(np.radians(theta_end_deg)) ** 2      # интерференция в стыке неплоской законцовки
    return cf(Re, c['M']) * FF * Q * 2 * 2.04 * S_DEV / S       # две законцовки, обе стороны обшивки

_cache = {}
def config(key, paths, beta):
    k = (key, round(beta, 4))
    if k not in _cache:
        _cache[k] = Config(key, paths, beta)
    return _cache[k]

def evaluate(c, key, paths, theta_end, kS=1.0, deltas=np.radians(np.arange(-8, 8.01, 0.25))):
    beta = np.sqrt(1 - c['M'] ** 2); q = qdyn(c)
    base = config('base', [], beta)
    CLb = W * G0 / (q * S)
    rb = base.at_CL(CLb, 0.0)
    Db = c['CD0'] + 1.04 * rb['CDi']
    if not paths:
        return dict(dP=0.0, dm=0.0, dK=0.0, CDi=rb['CDi'], Mr=1.0, delta=0.0, K=CLb / Db)
    cfg = config(key, paths, beta)
    dCD0 = dev_friction(c, q, theta_end)
    best = None
    for d in deltas:
        r = cfg.at_CL(CLb, d)
        Mr = r['Mroot'] / rb['Mroot']
        dm = M_BEND * (Mr - 1) * kS + 2 * S_DEV * RHO_DEV
        CL2 = (W + dm) * G0 / (q * S)
        r2 = cfg.at_CL(CL2, d)
        D = c['CD0'] + dCD0 + 1.04 * r2['CDi']
        dP = D / Db - 1                                         # тяга = сопротивление при том же скоростном напоре
        K_aero = CLb / (c['CD0'] + dCD0 + 1.04 * r['CDi'])
        if best is None or dP * 100 < best['dP']:
            best = dict(dP=dP * 100, dm=dm, dK=K_aero - CLb / Db, CDi=r['CDi'], CDi_ratio=r['CDi'] / rb['CDi'], Mr=Mr, delta=np.degrees(d), dCD0=dCD0, K=CLb / D)
    return best

if __name__ == "__main__":
    out = {}
    thetas = np.arange(0, 89, 2.0)
    gammas = np.arange(0, 91, 5.0)
    for ck, c in CASES.items():
        beta = np.sqrt(1 - c['M'] ** 2)
        res = dict(par=[], can=[], a=[])
        for th in thetas:
            P, a = parabola(th)
            res['par'].append(evaluate(c, f'par{th}', [P], th)); res['a'].append(a)
        for g in gammas:
            res['can'].append(evaluate(c, f'can{g}', [canted(g)], g))
        # стреловидная (raked): плоское продолжение с большей стреловидностью
        old = vlm.SW_DEV; vlm.SW_DEV = np.radians(55)
        res['raked'] = evaluate(c, 'raked', [raked()], 0); vlm.SW_DEV = old
        # раздвоенная: верхний элемент — парабола до 70°, нижний — прямой вниз под -45°
        Pu, _ = parabola(70)
        Pu = arc_points(lambda t: tuple(np.interp(t, np.linspace(0, 1, len(Pu)), Pu[:, i]) for i in (0, 1)), L=0.65 * L_DEV)
        Pl = arc_points(lambda t: (t * np.cos(np.radians(-45)), t * np.sin(np.radians(-45))), L=0.35 * L_DEV)
        old_end, old_S = vlm.C_DEV_END, vlm.S_DEV
        res['split'] = evaluate(c, 'split', [Pu, Pl], 60)
        res['thetas'] = thetas.tolist(); res['gammas'] = gammas.tolist()
        # чувствительность к весовой модели
        sens = {}
        for kS in [0.5, 1.0, 1.5, 2.0]:
            v = [evaluate(c, f'par{th}', [parabola(th)[0]], th, kS=kS)['dP'] for th in thetas]
            i = int(np.argmin(v)); sens[kS] = dict(theta=float(thetas[i]), a=float(res['a'][i]), dP=float(v[i]))
        res['sens'] = sens
        out[ck] = res
        i = int(np.argmin([r['dP'] for r in res['par']]))
        print(ck, c['title'])
        print('  оптимум параболы: theta_end', thetas[i], 'a(натура)=%.3f 1/м' % res['a'][i], 'a(модель)=%.2f 1/м' % (res['a'][i] * SCALE), res['par'][i])
        for nm, r in [('горизонтальная', res['par'][0]), ('вертикальная', res['can'][-1]), ('стреловидная', res['raked']), ('раздвоенная', res['split'])]:
            print('  %-15s dP=%.2f%%  dm=%.0f кг  CDi/CDi0=%.3f  M/M0=%.3f  delta=%.1f' % (nm, r['dP'], r['dm'], r['CDi_ratio'], r['Mr'], r['delta']))
        print('  чувствительность:', sens)
    json.dump(out, open('results.json', 'w'), default=float, ensure_ascii=False, indent=1)
