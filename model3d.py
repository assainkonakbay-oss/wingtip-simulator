import json, struct, numpy as np, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import vlm
from aircraft import AC, setup, L

R = json.load(open("aircraft.json"))
SW = np.radians(38.0)
def naca(x, t):
    return 5 * t * (0.2969 * np.sqrt(x) - 0.126 * x - 0.3516 * x**2 + 0.2843 * x**3 - 0.1036 * x**4)

def geometry(name, n_s=48, n_c=36):
    a = AC[name]; setup(a); best = R[name]["best"]
    P, aa = vlm.parabola(best["theta"])                  # путь на длине L
    t = np.linspace(0, 1, 400); seg = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    s = np.linspace(0, seg[-1], n_s + 1)
    Y = np.interp(s, seg, P[:, 0]); Z = np.interp(s, seg, P[:, 1])
    # вылет по горизонтали z и высота Y = a z^2: строим точно по формуле с найденным a
    zz = np.linspace(0, best["reach"], 4000); yy = best["a"] * zz**2
    sl = np.r_[0, np.cumsum(np.hypot(np.diff(zz), np.diff(yy)))]
    Y = np.interp(s * sl[-1] / s[-1], sl, zz); Z = np.interp(s * sl[-1] / s[-1], sl, yy)
    sa = s * sl[-1] / s[-1]
    ct, ce = vlm.CT, vlm.C_DEV_END; delta = np.radians(best["delta"])
    xc = (1 - np.cos(np.linspace(0, np.pi, n_c))) / 2
    secs = []
    for i in range(len(sa)):
        f = sa[i] / sa[-1]; c = ct + (ce - ct) * f; th = 0.11 + (0.08 - 0.11) * f
        if i == 0: T = np.array([Y[1] - Y[0], Z[1] - Z[0]])
        elif i == len(sa) - 1: T = np.array([Y[-1] - Y[-2], Z[-1] - Z[-2]])
        else: T = np.array([Y[i + 1] - Y[i - 1], Z[i + 1] - Z[i - 1]])
        T /= np.linalg.norm(T); up = np.array([0, -T[1], T[0]])
        d = delta * min(1, f / 0.15)
        cd = np.array([np.cos(d), 0, 0]) - np.sin(d) * up; td = np.array([np.sin(d), 0, 0]) + np.cos(d) * up
        q = np.array([sa[i] * np.tan(SW) + 0.25 * c, Y[i], Z[i]])
        le = q - 0.25 * c * cd
        top = [le + c * x * cd + c * naca(x, th) * td for x in xc[::-1]]
        bot = [le + c * x * cd - c * naca(x, th) * td for x in xc[1:]]
        secs.append(np.array(top + bot))
    return np.array(secs), dict(Y=Y, Z=Z, sa=sa, ct=ct, ce=ce, best=best)

def triangles(secs):
    tri = []; m = secs.shape[1]
    for i in range(len(secs) - 1):
        for j in range(m):
            a, b, c, d = secs[i, j], secs[i, (j + 1) % m], secs[i + 1, j], secs[i + 1, (j + 1) % m]
            tri += [(a, c, b), (b, c, d)]
    for k, sec in [(0, secs[0]), (1, secs[-1])]:
        cen = sec.mean(0)
        for j in range(m):
            tri.append((cen, sec[j], sec[(j + 1) % m]) if k else (cen, sec[(j + 1) % m], sec[j]))
    return np.array(tri)

def write_stl(path, tri, name):
    with open(path, "wb") as f:
        f.write(name.encode("ascii", "ignore").ljust(80, b" ")[:80]); f.write(struct.pack("<I", len(tri)))
        for t in tri:
            n = np.cross(t[1] - t[0], t[2] - t[0]); n = n / (np.linalg.norm(n) or 1)
            f.write(struct.pack("<12fH", *n, *t[0], *t[1], *t[2], 0))

def write_obj(path, secs, name):
    m = secs.shape[1]; V = secs.reshape(-1, 3)
    with open(path, "w") as f:
        f.write(f"# {name}\n# единицы: мм. X — по хорде назад, Y — вбок от конца крыла, Z — вверх. Начало: передняя кромка концевой хорды крыла\n")
        for v in V: f.write("v %.3f %.3f %.3f\n" % tuple(v))
        nv = len(V)
        for i in range(len(secs) - 1):
            for j in range(m):
                a = i * m + j + 1; b = i * m + (j + 1) % m + 1; c = (i + 1) * m + j + 1; d = (i + 1) * m + (j + 1) % m + 1
                f.write(f"f {a} {c} {b}\nf {b} {c} {d}\n")
        for k, base in [(0, 0), (1, (len(secs) - 1) * m)]:
            cen = secs[0 if k == 0 else -1].mean(0); f.write("v %.3f %.3f %.3f\n" % tuple(cen)); nv += 1
            for j in range(m):
                p, q = base + j + 1, base + (j + 1) % m + 1
                f.write(f"f {nv} {q} {p}\n" if k == 0 else f"f {nv} {p} {q}\n")

def drawing(name, secs, g, path):
    b = g["best"]; RED, INK, GREY = "#d7262d", "#15181b", "#9aa4ad"
    plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 10})
    fig = plt.figure(figsize=(11.7, 8.3))
    title = {"A320": "Airbus A320", "B737": "Boeing 737-800"}[name]
    fig.text(0.04, 0.95, f"Параболическая законцовка для {title}", fontsize=16, fontweight="bold")
    fig.text(0.04, 0.92, (f"Y = {b['a']:.2f}·z² (м), длина по дуге {L:.1f} м, размах самолёта с законцовками 36,0 м. Размеры в мм.").replace(".", ",", 2), fontsize=11)
    ax1 = fig.add_axes([0.05, 0.40, 0.42, 0.48]); ax2 = fig.add_axes([0.55, 0.40, 0.42, 0.48]); ax3 = fig.add_axes([0.05, 0.06, 0.58, 0.28])
    mm = 1000
    # вид спереди
    for sec in secs[::4]: pass
    ax1.fill(np.r_[secs[:, :, 1].max(1), secs[::-1, :, 1].min(1)] * mm, np.r_[secs[:, :, 2].max(1), secs[::-1, :, 2].min(1)] * mm, color="#fbe3e4", ec=RED, lw=1.2)
    ax1.plot(g["Y"] * mm, g["Z"] * mm, color=RED, lw=1, ls="-.")
    ax1.plot([-1200, 0], [0, 0], color=INK, lw=6, solid_capstyle="butt"); ax1.text(-600, -160, "конец крыла", ha="center")
    rch, hgt = b["reach"] * mm, b["height"] * mm
    ax1.annotate("", (0, hgt + 180), (rch, hgt + 180), arrowprops=dict(arrowstyle="<->", lw=.8)); ax1.text(rch / 2, hgt + 230, f"{rch:.0f}", ha="center")
    ax1.annotate("", (rch + 260, 0), (rch + 260, hgt), arrowprops=dict(arrowstyle="<->", lw=.8)); ax1.text(rch + 320, hgt / 2, f"{hgt:.0f}", va="center")
    ax1.text(rch + 320, hgt * .25, f"угол на конце\nθ = {b['theta']:.0f}°", color=RED)
    ax1.set_title("Вид спереди (против полёта)", loc="left"); ax1.set_aspect("equal"); ax1.set_xlim(-1300, rch + 900); ax1.set_ylim(-400, hgt + 450); ax1.axis("off")
    # вид сверху (развёртка по дуге)
    sa = g["sa"] * mm; le = sa * np.tan(SW); c = (g["ct"] + (g["ce"] - g["ct"]) * g["sa"] / g["sa"][-1]) * mm
    ax2.fill(np.r_[sa, sa[::-1]], np.r_[le, (le + c)[::-1]], color="#fbe3e4", ec=RED, lw=1.2)
    ax2.annotate("", (-120, 0), (-120, c[0]), arrowprops=dict(arrowstyle="<->", lw=.8)); ax2.text(-180, c[0] / 2, f"{c[0]:.0f}", ha="right", va="center")
    ax2.annotate("", (sa[-1] + 120, le[-1]), (sa[-1] + 120, le[-1] + c[-1]), arrowprops=dict(arrowstyle="<->", lw=.8)); ax2.text(sa[-1] + 180, le[-1] + c[-1] / 2, f"{c[-1]:.0f}", va="center")
    yb = le[-1] + c[-1] + 250; ax2.annotate("", (0, yb), (sa[-1], yb), arrowprops=dict(arrowstyle="<->", lw=.8)); ax2.text(sa[-1] / 2, yb + 170, f"длина по дуге {sa[-1]:.0f}", ha="center", va="top")
    ax2.text(sa[-1] * .35, le[-1] * .25 - 120, "стреловидность\nпередней кромки 38°", fontsize=9)
    ax2.set_title("Развёртка в плане (по длине дуги)", loc="left"); ax2.set_aspect("equal"); ax2.invert_yaxis(); ax2.axis("off")
    ax2.set_xlim(-700, sa[-1] + 800)
    # таблица параметров
    ax3.axis("off")
    rows = [("Форма на виде спереди", f"Y = a·z², a = {b['a']:.3f} 1/м (натура)"), ("Вылет вбок / высота", f"{rch:.0f} / {hgt:.0f} мм"),
            ("Хорда у корня / на конце", f"{c[0]:.0f} / {c[-1]:.0f} мм"), ("Профиль", "NACA 0011 у корня → NACA 0008 на конце"),
            ("Угол установки", f"+{b['delta']:.1f}° к концевой хорде, носком к фюзеляжу"), ("Площадь одной законцовки", f"{g['ct']*L*(1+.35)/2:.2f} м²"),
            ("Расчётная экономия тяги (VLM, M = 0,78)", f"{b['dP']:.2f}%".replace(".", ",")), ("Прирост массы (2 законцовки + усиление)", f"≈{b['dm']:.0f} кг")]
    for k, (a_, v_) in enumerate(rows):
        ax3.text(0, 1 - k * .125, a_, fontsize=10, color="#5b636b"); ax3.text(.47, 1 - k * .125, v_.replace(".", ","), fontsize=10)
    fig.text(0.66, 0.33, "Система координат файлов STL/OBJ:\nначало — передняя кромка концевой хорды крыла,\nX — по хорде назад, Y — вбок от фюзеляжа, Z — вверх.\nЗаконцовка правая, левая — зеркальная.\n\nПрофиль симметричный, для реального изделия\nего нужно заменить на профиль конца крыла\nи проверить прочность креплений.", fontsize=9.5, va="top")
    fig.savefig(path, dpi=150); plt.close(fig)

for name in ["A320", "B737"]:
    secs, g = geometry(name)
    tri = triangles(secs * 1000)
    tag = {"A320": "A320", "B737": "B737"}[name]
    write_stl(f"zakoncovka_{tag}.stl", tri, f"parabolic wingtip {tag}, mm")
    write_obj(f"zakoncovka_{tag}.obj", secs * 1000, f"Параболическая законцовка {tag}")
    drawing(name, secs, g, f"chertezh_{tag}.png")
    json.dump(dict(Y=g["Y"].tolist(), Z=g["Z"].tolist()), open(f"path_{tag}.json", "w"))
    print(name, len(tri), "треугольников", secs.shape, "вылет", g["Y"][-1], "высота", g["Z"][-1])
