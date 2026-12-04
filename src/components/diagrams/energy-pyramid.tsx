import { DiagramFrame } from "./frame";

const LEVELS = [
  { name: "Продуценты", example: "растения", energy: "10 000 кДж", width: 300, opacity: 0.16 },
  { name: "Консументы I порядка", example: "травоядные", energy: "1 000 кДж", width: 225, opacity: 0.3 },
  { name: "Консументы II порядка", example: "хищники", energy: "100 кДж", width: 150, opacity: 0.48 },
  { name: "Консументы III порядка", example: "крупные хищники", energy: "10 кДж", width: 80, opacity: 0.7 },
];

const CENTER = 170;
const BAR_H = 40;
const GAP = 6;
const BOTTOM = 214;

const DESCRIPTION =
  "Пирамида энергии из четырёх уровней. Продуценты (растения) 10 000 кДж, консументы первого порядка (травоядные) 1 000 кДж, консументы второго порядка 100 кДж, консументы третьего порядка 10 кДж. На каждый следующий уровень переходит около 10% энергии, остальное тратится на дыхание и рассеивается в виде тепла.";

export function EnergyPyramid() {
  return (
    <DiagramFrame caption="Правило 10%: на следующий трофический уровень переходит примерно десятая часть энергии.">
      <svg viewBox="0 0 560 230" role="img" aria-label={DESCRIPTION} className="mx-auto block h-auto w-full max-w-[600px]">
        {LEVELS.map((level, i) => {
          const top = BOTTOM - (i + 1) * BAR_H - i * GAP;
          return (
            <g key={level.name}>
              <rect
                x={CENTER - level.width / 2}
                y={top}
                width={level.width}
                height={BAR_H}
                rx="6"
                fill="var(--accent)"
                fillOpacity={level.opacity}
                stroke="var(--accent)"
                strokeOpacity="0.5"
              />
              <text
                x={CENTER}
                y={top + BAR_H / 2 + 5}
                textAnchor="middle"
                fontSize="13.5"
                fontWeight="600"
                fill={i === LEVELS.length - 1 ? "var(--accent-ink)" : "currentColor"}
              >
                {level.energy}
              </text>
              <text x={340} y={top + 17} fontSize="13.5" fontWeight="600" fill="currentColor">
                {level.name}
              </text>
              <text x={340} y={top + 33} fontSize="12.5" fill="var(--ink-2)">
                {level.example}
              </text>
            </g>
          );
        })}
      </svg>
    </DiagramFrame>
  );
}
