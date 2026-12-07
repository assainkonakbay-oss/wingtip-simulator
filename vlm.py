"""
Вихревая решётка (VLM) для крыла DLR-F4 в натурном масштабе (класс A320) с неплоскими законцовками.
Индуктивное сопротивление считается в плоскости Треффца, изгибающий момент в корне по распределению циркуляции.
Сжимаемость учитывается правилом Гёрерта (растяжение по x на 1/beta).
"""
import numpy as np

# ---------- крыло (DLR-F4, увеличенное в 29,1 раза) ----------
SCALE = 29.11                      # 1,1714 м модели -> 34,1 м
B = 34.1; S = 122.4; AR = B**2 / S # 9,5
LAM = 0.30
CR = 2 * S / (B * (1 + LAM)); CT = LAM * CR
SW_C4 = np.radians(25.0); DIH = np.radians(4.8)
TW_R, TW_T = np.radians(2.0), np.radians(-1.5)   # крутка (геометрическая), корень -> конец
Y0 = 1.95                          # борт фюзеляжа: от него считается корневой момент
L_DEV = 0.10 * SCALE               # длина законцовки по дуге, 2,9 м
S_DEV = 0.004 * SCALE**2           # площадь законцовки, 3,39 м2
C_DEV_END = 2 * S_DEV / L_DEV - CT # хорда на конце законцовки
SW_DEV = np.radians(38.0)          # стреловидность передней кромки законцовки

def x_le(y):
    """передняя кромка крыла (стреловидность по 1/4 хорды 25 градусов)"""
    eta = y / (B / 2)
    c = CR + (CT - CR) * eta
    return y * np.tan(SW_C4) + 0.25 * (CR - c), c

def wing_edges(ns=40):
    """крыло от оси самолёта: подъёмную силу в середине несёт фюзеляж, момент считается у борта (Y0)"""
    th = np.linspace(0, np.pi / 2, ns + 1)
    ys = (B / 2) * np.sin(th)                    # сгущение к концу крыла
    E = []
    for y in ys:
        xl, c = x_le(y)
        eta = y / (B / 2)
        E.append(dict(x=xl, y=y, z=max(y - Y0, 0) * np.tan(DIH), c=c, tw=TW_R + (TW_T - TW_R) * eta, dev=False))
    return E

def device_from_path(pts, tw0):
    """pts: точки оси законцовки (dy, dz) от конца крыла, равномерно по длине дуги"""
    xl, c = x_le(B / 2)
    tip = dict(y=B / 2, z=(B / 2 - Y0) * np.tan(DIH))
    seg = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
    E = []
    for (dy, dz), s in zip(pts, seg):
        f = s / seg[-1] if seg[-1] > 0 else 0
        cc = CT + (C_DEV_END - CT) * f
        E.append(dict(x=xl + s * np.tan(SW_DEV) + 0.0, y=tip['y'] + dy, z=tip['z'] + dz, c=cc, tw=tw0, dev=True))
    return E

def arc_points(fun, n=14, L=None):
    """точки кривой (dy, dz)=fun(t), перераспределённые на длину дуги L"""
    if L is None:
        L = L_DEV
    t = np.linspace(0, 1, 2000)
    P = np.array([fun(tt) for tt in t])
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    P = P * (L / s[-1]); s = s * (L / s[-1])
    q = np.linspace(0, L, n + 1)
    return np.c_[np.interp(q, s, P[:, 0]), np.interp(q, s, P[:, 1])]

def parabola(theta_end_deg):
    """Y = a z^2 при постоянной длине дуги; theta_end — угол наклона на конце законцовки"""
    te = np.radians(theta_end_deg)
    if te < 1e-6:
        return arc_points(lambda t: (t, 0.0)), 0.0
    k = np.tan(te) / 2          # кривая dz = k*dy^2 на отрезке dy in [0,1] (масштаб потом)
    P = arc_points(lambda t: (t, k * t * t))
    ze = P[-1, 0]                # реальный вылет по горизонтали после масштабирования
    a = np.tan(te) / (2 * ze)    # Y = a z^2 в метрах натуры
    return P, a

def canted(gamma_deg):
    g = np.radians(gamma_deg)
    return arc_points(lambda t: (t * np.cos(g), t * np.sin(g)))

def raked():
    return arc_points(lambda t: (t, 0.0))

# ---------- решётка ----------
def build(edges_list, nc=4):
    """edges_list: список цепочек кромок (правая половина). Возвращает панели обеих половин."""
    P = []
    for edges in edges_list:
        for e0, e1 in zip(edges[:-1], edges[1:]):
            tw = 0.5 * (e0['tw'] + e1['tw'])
            for k in range(nc):
                f0, f1 = k / nc, (k + 1) / nc
                A = np.array([e0['x'] + e0['c'] * (f0 + 0.25 * (f1 - f0)), e0['y'], e0['z']])
                Bp = np.array([e1['x'] + e1['c'] * (f0 + 0.25 * (f1 - f0)), e1['y'], e1['z']])
                cm = 0.5 * (e0['c'] + e1['c'])
                xm = 0.5 * (e0['x'] + e1['x']) + cm * (f0 + 0.75 * (f1 - f0))
                C = np.array([xm, 0.5 * (e0['y'] + e1['y']), 0.5 * (e0['z'] + e1['z'])])
                sv = np.array([0, e1['y'] - e0['y'], e1['z'] - e0['z']])
                n = np.cross([1, 0, 0], sv); n /= np.linalg.norm(n)
                P.append(dict(A=A, B=Bp, C=C, n=n, tw=tw, dev=e0['dev'] and e1['dev'], strip=(id(edges), id(e0))))
    R = []
    for p in P:   # левая половина: зеркало, порядок A/B меняется, чтобы подъёмная сила была вверх
        m = np.array([1, -1, 1])
        R.append(dict(A=p['B'] * m, B=p['A'] * m, C=p['C'] * m, n=p['n'] * m, tw=p['tw'], dev=p['dev'], strip=('L',) + p['strip']))
    return P + R

def seg_v(P, A, B, rc=1e-10):
    r1, r2 = P - A, P - B
    cr = np.cross(r1, r2); cr2 = np.sum(cr * cr, -1)
    r0 = B - A
    n1, n2 = np.linalg.norm(r1, axis=-1), np.linalg.norm(r2, axis=-1)
    k = np.where(cr2 > rc * np.sum(r0 * r0, -1), (np.sum(r0 * r1, -1) / np.maximum(n1, 1e-12) - np.sum(r0 * r2, -1) / np.maximum(n2, 1e-12)) / (4 * np.pi * np.maximum(cr2, 1e-30)), 0.0)
    return cr * k[..., None]

def semi_v(P, A, d, rc=1e-12):
    """полубесконечная нить из A по направлению d (единичный)"""
    r = P - A
    cr = np.cross(d, r); cr2 = np.sum(cr * cr, -1)
    nr = np.linalg.norm(r, axis=-1)
    k = np.where(cr2 > rc, (1 + np.sum(r * d, -1) / np.maximum(nr, 1e-12)) / (4 * np.pi * np.maximum(cr2, 1e-30)), 0.0)
    return cr * k[..., None]

def solve(panels, beta):
    n = len(panels)
    sc = np.array([1 / beta, 1, 1])
    A = np.array([p['A'] for p in panels]) * sc
    Bq = np.array([p['B'] for p in panels]) * sc
    C = np.array([p['C'] for p in panels]) * sc
    N = np.array([p['n'] for p in panels])
    X = np.array([1.0, 0, 0])
    Pc = C[:, None, :]
    v = seg_v(Pc, A[None], Bq[None]) + semi_v(Pc, Bq[None], X) - semi_v(Pc, A[None], X)
    M = np.einsum('ijk,ik->ij', v, N)
    tw = np.array([p['tw'] for p in panels]); dev = np.array([p['dev'] for p in panels], float)
    rhs = np.c_[-N[:, 2], -np.sin(tw), -dev]          # для альфа, крутки, отклонения законцовки
    G = np.linalg.solve(M, rhs)
    return G

def strips(panels):
    """суммарная циркуляция по полосам и геометрия плоскости Треффца"""
    keys = []
    idx = {}
    for i, p in enumerate(panels):
        k = p['strip']
        if k not in idx:
            idx[k] = []; keys.append(k)
        idx[k].append(i)
    S_ = []
    for k in keys:
        p = panels[idx[k][0]]
        a, b = p['A'][1:], p['B'][1:]
        S_.append(dict(ids=idx[k], a=a, b=b, m=0.5 * (a + b), ds=np.linalg.norm(b - a),
                       n=np.array([-(b - a)[1], (b - a)[0]]) / np.linalg.norm(b - a) * 1.0, right=k[0] != 'L', dev=p['dev']))
    # нормаль: поворот вектора полосы на +90 в плоскости (y,z): для правого крыла (0,1)->( -1? )
    for s in S_:
        t = (s['b'] - s['a']) / s['ds']
        s['n'] = np.array([-t[1], t[0]])          # (y,z): t=(1,0) -> n=(0,1) вверх
    return S_

def trefftz(S_, Gs):
    a = np.array([s['a'] for s in S_]); b = np.array([s['b'] for s in S_]); m = np.array([s['m'] for s in S_])
    def v2(P, P0, g):            # бесконечная нить вдоль +x с циркуляцией g в точке P0
        r = P[:, None, :] - P0[None]
        r2 = np.sum(r * r, -1) + 1e-9
        return np.stack([-r[..., 1], r[..., 0]], -1) * (g[None, :] / (2 * np.pi * r2))[..., None]
    # нога из B уходит в +x (+G), нога в A приходит из +x (-G)
    V = v2(m, b, Gs).sum(1) - v2(m, a, Gs).sum(1)
    N = np.array([s['n'] for s in S_]); ds = np.array([s['ds'] for s in S_])
    wn = np.sum(V * N, -1)
    Di = -0.5 * np.sum(Gs * wn * ds)          # rho=1, V=1
    L = np.sum(Gs * ds * N[:, 1])
    return L, Di

def root_moment(S_, Gs):
    M = 0.0
    zr = 0.0
    for s, g in zip(S_, Gs):
        if not s['right'] or s['m'][0] < Y0:
            continue
        F = g * s['ds'] * s['n']                  # (Fy, Fz)
        r = s['m'] - np.array([Y0, zr])
        M += r[0] * F[1] - r[1] * F[0]
    return M

class Config:
    def __init__(self, name, dev_paths, beta):
        wing = wing_edges()
        chains = [wing]
        for P in dev_paths:
            chains.append(device_from_path(P, TW_T))
        self.panels = build(chains)
        self.G = solve(self.panels, beta)
        self.S = strips(self.panels)
        self.has_dev = len(dev_paths) > 0
        self.name = name
    def state(self, alpha, delta):
        g = self.G[:, 0] * alpha + self.G[:, 1] + self.G[:, 2] * delta
        Gs = np.array([g[s['ids']].sum() for s in self.S])
        return Gs
    def at_CL(self, CL, delta):
        # линейность: CL(alpha) = CL0 + alpha*CLa
        L0, _ = trefftz(self.S, self.state(0.0, delta)); L1, _ = trefftz(self.S, self.state(1.0, delta))
        CLa = 2 * (L1 - L0) / S; CL0 = 2 * L0 / S
        al = (CL - CL0) / CLa
        Gs = self.state(al, delta)
        L, Di = trefftz(self.S, Gs)
        return dict(alpha=np.degrees(al), CL=2 * L / S, CDi=2 * Di / S, Mroot=2 * root_moment(self.S, Gs) / S, Gs=Gs)
