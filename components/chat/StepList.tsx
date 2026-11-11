import type { Step } from "@/lib/types";
import { T } from "@/lib/texts";
import { StepItem } from "@/components/StepItem";

export function StepList({ steps }: { steps: Step[] }) {
  return (
    <aside
      aria-labelledby="steps-heading"
      className="sticky top-20 max-h-[calc(100vh-6.5rem)] self-start overflow-y-auto pb-4 mb-4"
    >
      <h2
        id="steps-heading"
        className="mb-2 px-1 text-xs font-medium uppercase tracking-wider text-neutral-500"
      >
        {T.steps}
      </h2>
      <ol aria-live="polite" className="flex flex-col gap-2 p-0.5 ">
        {steps.map((s, i) => (
          <li key={i}>
            <StepItem step={s} />
          </li>
        ))}
      </ol>
    </aside>
  );
}
