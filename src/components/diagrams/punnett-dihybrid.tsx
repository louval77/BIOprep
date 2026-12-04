import { DiagramFrame } from "./frame";

const GAMETES = ["AB", "Ab", "aB", "ab"];
const CELL_W = 68;
const CELL_H = 46;
const HEAD = 52;

function genotype(g1: string, g2: string) {
  const pair = (a: string, b: string) => [a, b].sort((x, y) => (x === x.toUpperCase() ? -1 : 1) - (y === y.toUpperCase() ? -1 : 1)).join("");
  return pair(g1[0], g2[0]) + pair(g1[1], g2[1]);
}

/** 1: A_B_, 2: A_bb, 3: aaB_, 4: aabb */
function phenotypeClass(g: string) {
  const hasA = g.slice(0, 2).includes("A");
  const hasB = g.slice(2).includes("B");
  if (hasA && hasB) return 1;
  if (hasA) return 2;
  if (hasB) return 3;
  return 4;
}

const CLASS_STYLE: Record<number, { fill: string; label: string; count: number }> = {
  1: { fill: "var(--mint)", label: "жёлтые гладкие (A_B_)", count: 9 },
  2: { fill: "var(--accent-soft)", label: "жёлтые морщинистые (A_bb)", count: 3 },
  3: { fill: "var(--info-soft)", label: "зелёные гладкие (aaB_)", count: 3 },
  4: { fill: "var(--warn-soft)", label: "зелёные морщинистые (aabb)", count: 1 },
};

const DESCRIPTION =
  "Решётка Пеннета для скрещивания AaBb × AaBb. Каждый родитель даёт 4 типа гамет: AB, Ab, aB, ab. В 16 клетках решётки 9 сочетаний A_B_ (жёлтые гладкие), 3 сочетания A_bb (жёлтые морщинистые), 3 сочетания aaB_ (зелёные гладкие) и 1 сочетание aabb (зелёные морщинистые): расщепление 9 : 3 : 3 : 1.";

export function PunnettDihybrid() {
  const size = HEAD + CELL_W * 4;
  return (
    <DiagramFrame
      caption="Дигибридное скрещивание AaBb × AaBb (горох: A — жёлтый, a — зелёный, B — гладкий, b — морщинистый)."
      legend={
        <ul className="mx-auto mt-4 grid max-w-[480px] gap-1.5 text-sm text-ink-2 sm:grid-cols-2">
          {[1, 2, 3, 4].map((c) => (
            <li key={c} className="flex items-center gap-2">
              <span
                aria-hidden
                className="inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] border border-line-strong text-[11px] font-semibold text-ink"
                style={{ background: CLASS_STYLE[c].fill }}
              >
                {c}
              </span>
              <span>
                {CLASS_STYLE[c].label}: <strong className="font-semibold text-ink">{CLASS_STYLE[c].count}</strong>
              </span>
            </li>
          ))}
        </ul>
      }
    >
      <svg
        viewBox={`0 0 ${size + 2} ${HEAD - 14 + CELL_H * 4 + 2}`}
        role="img"
        aria-label={DESCRIPTION}
        className="mx-auto block h-auto w-full max-w-[360px]"
      >
        {GAMETES.map((g, i) => (
          <text key={`c${g}`} x={HEAD + CELL_W * i + CELL_W / 2} y={24} textAnchor="middle" fontSize="15" fontWeight="600" fill="currentColor">
            {g}
          </text>
        ))}
        {GAMETES.map((row, r) => (
          <g key={row}>
            <text x={HEAD / 2 - 4} y={HEAD - 14 + CELL_H * r + CELL_H / 2 + 5} textAnchor="middle" fontSize="15" fontWeight="600" fill="currentColor">
              {row}
            </text>
            {GAMETES.map((col, c) => {
              const g = genotype(row, col);
              const cls = phenotypeClass(g);
              const x0 = HEAD + CELL_W * c;
              const y0 = HEAD - 14 + CELL_H * r;
              return (
                <g key={col}>
                  <rect x={x0} y={y0} width={CELL_W} height={CELL_H} fill={CLASS_STYLE[cls].fill} stroke="var(--line-strong)" />
                  <text x={x0 + CELL_W / 2} y={y0 + CELL_H / 2 + 5} textAnchor="middle" fontSize="14" fill="currentColor">
                    {g}
                  </text>
                  <text x={x0 + 5} y={y0 + 13} fontSize="10" fontWeight="600" fill="var(--ink-2)">
                    {cls}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
      </svg>
    </DiagramFrame>
  );
}
