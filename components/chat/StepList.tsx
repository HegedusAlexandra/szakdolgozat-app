"use client";

import { useEffect, useRef } from "react";
import type { Run, Step } from "@/lib/types";
import { T } from "@/lib/texts";
import { StepItem } from "@/components/StepItem";

type Props = {
  runs: Run[];
  /* Még el nem küldött kérdés (gépelés) lépése, a lista végén jelenik meg. */
  pending?: Step;
};

export function StepList({ runs, pending }: Props) {
  const boxRef = useRef<HTMLElement>(null);
  const lastSteps = runs[runs.length - 1]?.steps.length ?? 0;
  const hasPending = !!pending;

  // Új kérdésnél / új lépésnél a panel aljára görgetünk (csak a panelt, nem az oldalt).
  useEffect(() => {
    const el = boxRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [runs.length, lastSteps, hasPending]);

  const empty = runs.length === 0 && !pending;

  return (
    <aside
      ref={boxRef}
      aria-labelledby="steps-heading"
      className="sticky top-20 max-h-[calc(100vh-6.5rem)] self-start overflow-y-auto pb-4 mb-4"
    >
      <h2
        id="steps-heading"
        className="mb-2 px-1 text-xs font-medium uppercase tracking-wider text-neutral-500"
      >
        {T.steps}
      </h2>

      {empty && <p className="px-1 text-sm text-neutral-400">{T.noSteps}</p>}

      <ol aria-live="polite" className="flex flex-col gap-4 p-0.5">
        {runs.map((run, r) => (
          <li key={r}>
            <section aria-label={T.question(r + 1)}>
              <header className="mb-1.5 px-1">
                <div className="flex items-baseline justify-between text-xs text-neutral-500">
                  <span className="font-medium">{T.question(r + 1)}</span>
                  <time>{run.time}</time>
                </div>
                <p className="line-clamp-2 text-sm text-neutral-800" title={run.question}>
                  {run.question}
                </p>
              </header>
              <ol className="flex flex-col gap-2 border-l-2 border-neutral-200 pl-2">
                {run.steps.map((s, i) => (
                  <li key={i}>
                    <StepItem step={s} />
                  </li>
                ))}
              </ol>
            </section>
          </li>
        ))}

        {pending && (
          <li>
            <StepItem step={pending} />
          </li>
        )}
      </ol>
    </aside>
  );
}
