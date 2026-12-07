import json, numpy as np, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from vlm import parabola, canted, arc_points, SCALE, B, L_DEV

R = json.load(open("results.json")); Q = json.load(open("constrained.json"))
LIM = (36.0 - B) / 2
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 12, "axes.spines.top": False, "axes.spines.right": False})
RED, BLUE, GREY, INK = "#d7262d", "#2747a8", "#9aa4ad", "#15181b"

# 1. главный график: тяга от угла загиба, граница стоянки 36 м
fig, ax = plt.subplots(figsize=(9, 5.2))
ax.axvspan(0, 80, color="#f1f2f3", zorder=0)
ax.text(40, -1.15, "здесь размах больше 36 м:\nсамолёт не встанет на стоянку кода C", ha="center", fontsize=11, color="#5b636b")
for case, col, lab in [("cruise", RED, "крейсер, M = 0,78, H = 11 км"), ("work", BLUE, "условия работы, M = 0,6, CL = 0,5")]:
    th = R[case]["thetas"]; v = [r["dP"] for r in R[case]["par"]]
    ax.plot(th, v, color=col, lw=2.6, label=lab)
    ax.plot([th[0]], [v[0]], "o", mfc="white", mec=col, mew=2, ms=8)
    p = min(Q[case]["par"], key=lambda r: r["dP"])
    ax.plot([p["theta"]], [p["dP"]], "o", color=col, ms=10)
    ax.text(p["theta"] - 1.5, p["dP"] - 0.28, f"{p['dP']:.2f}%".replace(".", ","), color=col, ha="right", fontsize=11, fontweight="bold")
    ax.text(3, v[0] + 0.22, f"{v[0]:.2f}%".replace(".", ","), color=col, fontsize=11)
ax.axvline(80, color=INK, lw=1)
ax.text(80.8, -5.6, "θ = 80°\nоптимум\nпри 36 м", fontsize=11, color=INK, va="bottom")
ax.set_xlim(0, 90); ax.set_ylim(-6, 0)
ax.set_xlabel("угол загиба на конце законцовки θ, °  (0° = горизонтальная, 90° = вертикальная)")
ax.set_ylabel("изменение потребной тяги, %")
ax.set_title("Парабола Y = a·z²: выигрыш по тяге в зависимости от загиба", loc="left", fontsize=14)
ax.legend(frameon=False, loc="lower left", bbox_to_anchor=(0.0, 0.62), fontsize=11)
fig.tight_layout(); fig.savefig("ris1_optimum.png", dpi=170); plt.close(fig)

# 2. сравнение форм при ограничении 36 м, крейсер
c = Q["cruise"]; p = min(c["par"], key=lambda r: r["dP"]); g = min(c["can"], key=lambda r: r["dP"]); v = [r for r in c["can"] if r["gamma"] == 90][0]
rows = [(f"Парабола, θ = 80°", p["dP"], RED), (f"Прямая под углом γ = {g['gamma']:.0f}°", g["dP"], GREY), ("Раздвоенная (верх и низ)", c["split"]["dP"], GREY),
        ("Просто удлинить крыло до 36 м", c["ext"]["dP"], GREY), ("Вертикальная, γ = 90°", v["dP"], GREY)]
fig, ax = plt.subplots(figsize=(9, 3.9))
y = np.arange(len(rows))[::-1]
ax.barh(y, [r[1] for r in rows], color=[r[2] for r in rows], height=.6)
for yy, r in zip(y, rows):
    ax.text(r[1] - 0.06, yy, f"{r[1]:.2f}%".replace(".", ","), va="center", ha="right", fontsize=11, color=INK)
ax.set_yticks(y); ax.set_yticklabels([r[0] for r in rows]); ax.axvline(0, color=INK, lw=.8)
ax.set_xlim(-4.3, 0.1); ax.set_xlabel("изменение потребной тяги на крейсерском режиме, %")
ax.set_title("Размах не больше 36 м: лучшая форма — парабола", loc="left", fontsize=14)
fig.tight_layout(); fig.savefig("ris2_sravnenie.png", dpi=170); plt.close(fig)

# 3. формы на виде спереди
fig, ax = plt.subplots(figsize=(7.5, 4.2))
ax.axvspan(LIM, 3.2, color="#f1f2f3"); ax.axvline(LIM, color=INK, lw=1, ls="--")
ax.text(LIM + 0.08, 2.75, "граница\nразмаха 36 м", fontsize=10, va="top")
for lab, P, col, lw in [("горизонтальная", parabola(0)[0], GREY, 1.8), ("парабола θ = 45°", parabola(45)[0], GREY, 1.8), ("вертикальная", canted(90), GREY, 1.8),
                        ("прямая γ = 71°", canted(71), "#5b636b", 1.8), ("оптимум: парабола θ = 80°", parabola(80)[0], RED, 3.4)]:
    ax.plot(P[:, 0], P[:, 1], color=col, lw=lw, label=lab if col != GREY else None)
    if col == GREY:
        ax.text(P[-1, 0] + 0.06, P[-1, 1] + (0.12 if P[-1, 1] < .3 else 0), lab, fontsize=10, color="#5b636b")
ax.plot([-2.4, 0], [-2.4 * np.tan(np.radians(4.8)), 0], color=INK, lw=5, solid_capstyle="butt")
ax.text(-1.2, -0.42, "конец крыла", ha="center", fontsize=10)
ax.set_aspect("equal"); ax.set_xlim(-2.6, 3.2); ax.set_ylim(-0.6, 3.1)
ax.set_xlabel("вылет вбок от конца крыла, м (натура)"); ax.set_ylabel("высота, м")
ax.set_title("Формы законцовки длиной 2,9 м на виде спереди", loc="left", fontsize=13)
ax.legend(frameon=False, loc="upper left", fontsize=10)
fig.tight_layout(); fig.savefig("ris3_formy.png", dpi=170); plt.close(fig)
print("ok")
