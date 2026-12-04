import type { Metadata } from "next";
import Link from "next/link";
import { questions, totals } from "@/content/questions";
import { keyLabels, originLabel, sourceDocs } from "@/content/sources";
import { topicById } from "@/content/topics";
import type { IssueKind } from "@/content/types";
import { plain } from "@/lib/inline";
import { countLabel, plural, QUESTION_FORMS } from "@/lib/plural";

export const metadata: Metadata = { title: "О материалах и проверке ответов" };

const ISSUE_TITLES: Record<IssueKind, string> = {
  error: "Ошибка в исходном вопросе",
  ambiguous: "Неоднозначная формулировка",
  outdated: "Сведения могли устареть",
  note: "Уточнение",
};

export default function AboutPage() {
  const originals = questions.filter((q) => q.source === "original");
  const withIssues = questions.filter((q) => q.issue);
  const edited = questions.filter((q) => q.edited);
  const issueOrder: IssueKind[] = ["error", "ambiguous", "outdated", "note"];

  return (
    <div className="mx-auto max-w-[920px] px-4 pt-10 sm:px-6 md:pt-14">
      <h1 className="text-[2rem] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
        О материалах и проверке ответов
      </h1>
      <p className="mt-3 text-lg leading-relaxed text-ink-2">
        В приложении {countLabel(totals.questions, QUESTION_FORMS)}: {totals.original}{" "}
        {plural(totals.original, ["оригинальный", "оригинальных", "оригинальных"])} из предоставленных файлов и{" "}
        {totals.generated} {plural(totals.generated, ["дополнительный", "дополнительных", "дополнительных"])},
        составленных ИИ по тем же темам.
      </p>

      <section aria-labelledby="sources-title" className="mt-12">
        <h2 id="sources-title" className="text-xl font-semibold text-ink">
          Исходные файлы
        </h2>
        <div className="relative mt-4 overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[36rem] text-left text-[0.9375rem]">
            <thead className="border-b border-line bg-surface-2 text-sm text-ink-2">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Файл</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">В файле</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">В приложении</th>
                <th scope="col" className="px-4 py-3 font-medium">Ответы</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {sourceDocs.map((doc) => {
                const list = originals.filter((q) => q.origin?.doc === doc.id);
                const corrected = list.filter((q) => q.origin?.key === "corrected").length;
                return (
                  <tr key={doc.id}>
                    <th scope="row" className="px-4 py-3 align-top font-medium text-ink">
                      {doc.title}
                      <p className="mt-1 text-sm font-normal text-ink-2">{doc.note}</p>
                    </th>
                    <td className="px-4 py-3 text-right align-top tabular-nums">{doc.total}</td>
                    <td className="px-4 py-3 text-right align-top tabular-nums">{list.length}</td>
                    <td className="px-4 py-3 align-top text-ink-2">
                      {doc.hasKey
                        ? `ключ проверен, исправлено ответов: ${corrected}`
                        : "ключа нет, ответы определены при проверке"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="method-title" className="mt-12">
        <h2 id="method-title" className="text-xl font-semibold text-ink">
          Как проверялись ответы
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-ink">
          <li>
            Каждый ответ из ключа сверен с биологическими фактами и расчётом. Если ключ противоречит
            фактам, ответ исправлен, а у вопроса стоит пометка с объяснением.
          </li>
          <li>
            Для файлов без ключа ответ определён разбором каждого варианта. Под каждым вопросом
            указано, откуда взят ответ: {keyLabels.document}, {keyLabels.corrected} или{" "}
            {keyLabels.derived}.
          </li>
          <li>
            Если формулировка допускает два ответа или варианты в документе повторяются,
            засчитываются оба варианта, а в пояснении сказано почему.
          </li>
          <li>
            Повторяющиеся вопросы включены один раз. Текст оригиналов сохранён; исправлены только
            явные опечатки, они перечислены ниже.
          </li>
          <li>
            Дополнительные вопросы помечены «Дополнительный вопрос — сгенерирован ИИ». Они
            составлены по темам ваших тестов и проверены, но не входят в исходные материалы. Если
            ответ вызывает сомнение, сверьтесь с учебником.
          </li>
        </ul>
      </section>

      <section aria-labelledby="issues-title" className="mt-12">
        <h2 id="issues-title" className="text-xl font-semibold text-ink">
          Вопросы с замечаниями ({withIssues.length})
        </h2>
        <p className="mt-2 text-ink-2">
          Ошибки, неоднозначности и уточнения, найденные при проверке. Номер ведёт к вопросу в
          практике.
        </p>
        {issueOrder.map((kind) => {
          const list = withIssues.filter((q) => q.issue!.kind === kind);
          if (list.length === 0) return null;
          return (
            <div key={kind} className="mt-6">
              <h3 className="font-semibold text-ink">
                {ISSUE_TITLES[kind]} ({list.length})
              </h3>
              <ul className="mt-3 divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
                {list.map((q) => (
                  <li key={q.id} className="flex gap-4 px-4 py-3.5 sm:px-5">
                    <Link
                      href={`/practice?q=${q.number}`}
                      className="w-10 shrink-0 font-semibold tabular-nums text-accent underline-offset-4 hover:underline"
                      aria-label={`Вопрос ${q.number}`}
                    >
                      {q.number}
                    </Link>
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-ink">{plain(q.q)}</p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-2">{plain(q.issue!.text)}</p>
                      <p className="mt-1 text-xs text-ink-3">
                        {q.origin ? originLabel(q.origin) : "Дополнительный вопрос"},{" "}
                        {topicById.get(q.topic)!.short}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      {edited.length > 0 ? (
        <section aria-labelledby="edits-title" className="mt-12">
          <h2 id="edits-title" className="text-xl font-semibold text-ink">
            Исправленные опечатки ({edited.length})
          </h2>
          <ul className="mt-4 divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
            {edited.map((q) => (
              <li key={q.id} className="flex gap-4 px-4 py-3.5 sm:px-5">
                <Link
                  href={`/practice?q=${q.number}`}
                  className="w-10 shrink-0 font-semibold tabular-nums text-accent underline-offset-4 hover:underline"
                  aria-label={`Вопрос ${q.number}`}
                >
                  {q.number}
                </Link>
                <div className="min-w-0 text-ink">
                  <p>{plain(q.q)}</p>
                  <p className="mt-1 text-sm text-ink-2">{q.edited}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
