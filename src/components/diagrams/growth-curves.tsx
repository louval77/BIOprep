import { DiagramFrame } from "./frame";

const X0 = 56;
const Y0 = 250;
const W = 400;
const H = 210;
const T_MAX = 10;
const N_MAX = 125;
const K = 100;
const N0 = 2;
const R = 0.7;

const x = (t: number) => X0 + (t / T_MAX) * W;
const y = (n: number) => Y0 - (n / N_MAX) * H;

function logistic(t: number) {
  return K / (1 + ((K - N0) / N0) * Math.exp(-R * t));
}

function path(fn: (t: number) => number, tMax: number) {
  const pts: string[] = [];
  for (let t = 0; t <= tMax + 1e-9; t += 0.1) {
    pts.push(`${pts.length ? "L" : "M"}${x(t).toFixed(1)} ${y(Math.min(fn(t), N_MAX)).toFixed(1)}`);
  }
  return pts.join("");
}

const J_END = Math.log(N_MAX / N0) / R;

const DESCRIPTION =
  "График роста численности популяции. По горизонтали время, по вертикали численность. J-образная кривая (экспоненциальный рост при неограниченных ресурсах) круто уходит вверх. S-образная кривая (логистический рост) сначала растёт медленно (лаг-фаза), затем быстро, а потом выходит на плато у пунктирной линии K, ёмкости среды.";

export function GrowthCurves() {
  return (
    <DiagramFrame caption="J-образная кривая: рост без ограничений. S-образная: рост упирается в ёмкость среды K.">
      <svg viewBox="0 0 480 290" role="img" aria-label={DESCRIPTION} className="mx-auto block h-auto w-full max-w-[520px]">
        <line x1={X0} y1={Y0} x2={X0 + W} y2={Y0} stroke="var(--ink-3)" strokeWidth="1.5" />
        <line x1={X0} y1={Y0} x2={X0} y2={Y0 - H} stroke="var(--ink-3)" strokeWidth="1.5" />
        <text x={X0 + W} y={Y0 + 22} textAnchor="end" fontSize="13" fill="var(--ink-2)">
          время
        </text>
        <text x={X0 - 10} y={Y0 - H - 8} fontSize="13" fill="var(--ink-2)">
          численность
        </text>
        <line x1={X0} y1={y(K)} x2={X0 + W} y2={y(K)} stroke="var(--ink-3)" strokeWidth="1.25" strokeDasharray="5 5" />
        <text x={X0 - 8} y={y(K) + 4} textAnchor="end" fontSize="14" fontWeight="600" fill="currentColor">
          K
        </text>
        <path d={path((t) => N0 * Math.exp(R * t), J_END)} fill="none" stroke="var(--info)" strokeWidth="2.5" strokeLinecap="round" />
        <path d={path(logistic, T_MAX)} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" />
        <text x={x(J_END) + 8} y={y(N_MAX) + 14} fontSize="14" fontWeight="600" fill="var(--info)">
          J-кривая
        </text>
        <text x={x(T_MAX) - 2} y={y(K) + 22} textAnchor="end" fontSize="14" fontWeight="600" fill="var(--accent)">
          S-кривая
        </text>
        <text x={x(1.2)} y={y(logistic(1.2)) - 12} textAnchor="middle" fontSize="12" fill="var(--ink-2)">
          лаг-фаза
        </text>
        <text x={x(6.6)} y={y(logistic(5.6)) + 4} fontSize="12" fill="var(--ink-2)">
          быстрый рост
        </text>
        <text x={x(8.6)} y={y(K) - 8} textAnchor="middle" fontSize="12" fill="var(--ink-2)">
          плато
        </text>
      </svg>
    </DiagramFrame>
  );
}
