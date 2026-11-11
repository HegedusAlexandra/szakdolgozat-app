import type { Step } from "@/lib/types";
import { T } from "@/lib/texts";
import { StepItem } from "@/components/StepItem";

export function StepList({ steps }: { steps: Step[] }) {
  return (
    <aside aria-label={T.steps} className="h-screen overflow-y-auto py-1 pl-1 pr-4">
      <ol aria-live="polite" className="flex flex-col gap-3.5">
        {steps.map((s, i) => (
          <li key={i}>
            <StepItem step={s} />
          </li>
        ))}
      </ol>
    </aside>
  );
}
