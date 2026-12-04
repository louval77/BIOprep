import { DiagramFrame } from "./frame";

const START = { x: 30, y: 262 };
const END = { x: 450, y: 32 };
const at = (t: number) => ({
  x: START.x + (END.x - START.x) * t,
  y: START.y + (END.y - START.y) * t,
});

const BRANCHES = [
  { label: "A", t: 0.22 },
  { label: "B", t: 0.42 },
  { label: "C", t: 0.62 },
  { label: "D", t: 0.8 },
];
const TRAITS = [0.11, 0.32, 0.52, 0.71, 0.9];

const DESCRIPTION =
  "Кладограмма из исходного вопроса. Основная линия идёт снизу слева вверх направо. От неё по очереди отходят ветви к организмам A, B, C и D, линия заканчивается организмом E. Признаки отмечены засечками на основной линии: признак 1 стоит до ветви A (есть у всех организмов), признак 2 между ветвями A и B (есть у B, C, D, E), признак 3 между B и C (у C, D, E), признак 4 между C и D (у D и E), признак 5 после ветви D (только у E).";

/** Кладограмма к вопросам 14 и 15 третьего уровня теста 11 класса. */
export function Cladogram() {
  return (
    <DiagramFrame caption="Кладограмма: буквы обозначают организмы, цифры — признаки.">
      <svg viewBox="0 0 480 280" role="img" aria-label={DESCRIPTION} className="mx-auto block h-auto w-full max-w-[520px]">
        <line x1={START.x} y1={START.y} x2={END.x} y2={END.y} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        {BRANCHES.map(({ label, t }) => {
          const p = at(t);
          const tip = { x: p.x - 95, y: p.y - 60 };
          return (
            <g key={label}>
              <line x1={p.x} y1={p.y} x2={tip.x} y2={tip.y} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <text x={tip.x} y={tip.y - 8} textAnchor="middle" fontSize="16" fontWeight="600" fill="currentColor">
                {label}
              </text>
            </g>
          );
        })}
        <text x={END.x + 10} y={END.y - 6} fontSize="16" fontWeight="600" fill="currentColor">
          E
        </text>
        {TRAITS.map((t, i) => {
          const p = at(t);
          return (
            <g key={t} className="text-accent">
              <line x1={p.x - 18} y1={p.y} x2={p.x + 18} y2={p.y} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <text x={p.x + 22} y={p.y + 16} fontSize="14" fontWeight="600" fill="currentColor">
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
    </DiagramFrame>
  );
}
