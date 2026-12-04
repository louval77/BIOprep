import { DiagramFrame } from "./frame";

const CX = 280;
const CY = 165;
const R_OUT = 110;
const R_IN = 76;

/** Точка на окружности: угол в градусах от верха по часовой стрелке. */
function point(r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: CX + r * Math.sin(rad), y: CY - r * Math.cos(rad) };
}

function segment(a0: number, a1: number) {
  const large = a1 - a0 > 180 ? 1 : 0;
  const o0 = point(R_OUT, a0);
  const o1 = point(R_OUT, a1);
  const i1 = point(R_IN, a1);
  const i0 = point(R_IN, a0);
  return `M${o0.x} ${o0.y} A${R_OUT} ${R_OUT} 0 ${large} 1 ${o1.x} ${o1.y} L${i1.x} ${i1.y} A${R_IN} ${R_IN} 0 ${large} 0 ${i0.x} ${i0.y} Z`;
}

/** Наконечник стрелки по касательной к окружности (по часовой стрелке). */
function arrowHead(r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  const end = point(r, deg);
  const dir = { x: Math.cos(rad), y: Math.sin(rad) };
  const normal = { x: -dir.y, y: dir.x };
  const tip = { x: end.x + dir.x * 5, y: end.y + dir.y * 5 };
  const a = { x: end.x - dir.x * 5 + normal.x * 4.5, y: end.y - dir.y * 5 + normal.y * 4.5 };
  const b = { x: end.x - dir.x * 5 - normal.x * 4.5, y: end.y - dir.y * 5 - normal.y * 4.5 };
  return `M${tip.x} ${tip.y}L${a.x} ${a.y}L${b.x} ${b.y}Z`;
}

const PHASES = [
  { name: "G₁", note: ["рост клетки, синтез", "белков и РНК; 2n2c"], from: 0, to: 140, fill: "var(--mint)", anchor: "start" as const },
  { name: "S", note: ["репликация ДНК;", "2n2c → 2n4c"], from: 140, to: 245, fill: "var(--accent-soft)", anchor: "end" as const },
  { name: "G₂", note: ["подготовка к делению,", "синтез АТФ; 2n4c"], from: 245, to: 318, fill: "var(--info-soft)", anchor: "end" as const },
  { name: "M", note: ["митоз и цитокинез:", "2 клетки 2n2c"], from: 318, to: 360, fill: "var(--accent)", anchor: "end" as const },
];

const DESCRIPTION =
  "Клеточный цикл в виде кольца, направление по часовой стрелке. Интерфаза занимает большую часть цикла: период G1 (рост клетки, синтез белков и РНК, набор 2n2c), период S (репликация ДНК, 2n2c становится 2n4c), период G2 (подготовка к делению, 2n4c). Затем митоз M и цитокинез, в результате образуются две клетки 2n2c.";

export function CellCycle() {
  return (
    <DiagramFrame caption="Клеточный цикл. Интерфаза (G₁, S, G₂) занимает около 90% времени цикла.">
      <svg viewBox="0 0 560 330" role="img" aria-label={DESCRIPTION} className="mx-auto block h-auto w-full max-w-[560px]">
        {PHASES.map((p) => (
          <path key={p.name} d={segment(p.from, p.to)} fill={p.fill} stroke="var(--surface)" strokeWidth="3" />
        ))}
        {PHASES.map((p) => {
          const mid = (p.from + p.to) / 2;
          const inside = point((R_OUT + R_IN) / 2, mid);
          const label = point(R_OUT + (p.name === "M" ? 24 : 16), mid);
          return (
            <g key={p.name}>
              <text
                x={inside.x}
                y={inside.y + 6}
                textAnchor="middle"
                fontSize="17"
                fontWeight="700"
                fill={p.name === "M" ? "var(--accent-ink)" : "currentColor"}
              >
                {p.name}
              </text>
              <text x={label.x} y={label.y} textAnchor={p.anchor} fontSize="13" fill="var(--ink-2)">
                {p.note.map((line, i) => (
                  <tspan key={i} x={label.x} dy={i === 0 ? 0 : 16}>
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}
        <text x={CX} y={CY - 6} textAnchor="middle" fontSize="15" fontWeight="600" fill="currentColor">
          Интерфаза
        </text>
        <text x={CX} y={CY + 14} textAnchor="middle" fontSize="12.5" fill="var(--ink-2)">
          G₁ → S → G₂
        </text>
        <path
          d={`M${point(R_OUT + 6, 345).x} ${point(R_OUT + 6, 345).y} A${R_OUT + 6} ${R_OUT + 6} 0 0 1 ${point(R_OUT + 6, 12).x} ${point(R_OUT + 6, 12).y}`}
          fill="none"
          stroke="var(--ink-3)"
          strokeWidth="1.5"
        />
        <path d={arrowHead(R_OUT + 6, 12)} fill="var(--ink-3)" />
      </svg>
    </DiagramFrame>
  );
}
