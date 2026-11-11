import { useId, useState } from "react";
import type { Step } from "@/lib/types";
import { T } from "@/lib/texts";
import Chevron from "./icons/Chevron";

export function StepItem({ step }: { step: Step }) {
  const [open, setOpen] = useState(false);
  const detailId = useId();
  const expandable = !!step.detail;
  const isActive = step.status === "active";
  const ring = isActive
    ? "outline outline-2 outline-[#22e000]"
    : open
      ? "outline outline-2 outline-neutral-800 text-neutral-800"
      : "shadow-[0_2px_8px_rgba(0,0,0,.18)]";
  const rowClass = "flex w-full items-center justify-between gap-3 px-4 py-4 text-left text-lg";

  const label = (
    <span>
      {step.label}
      {isActive && <span className="sr-only"> ({T.inProgress})</span>}
    </span>
  );

  return (
    <div
      className={`rounded-sm bg-white text-neutral-500 ${ring}`}
      aria-current={isActive ? "step" : undefined}
    >
      {expandable ? (
        <button
          type="button"
          className={rowClass}
          aria-expanded={open}
          aria-controls={detailId}
          onClick={() => setOpen(!open)}
        >
          {label}
          <span className="text-neutral-800">
            <Chevron open={open} />
          </span>
        </button>
      ) : (
        <div className={rowClass}>{label}</div>
      )}
      {expandable && (
        <pre
          id={detailId}
          hidden={!open}
          className="whitespace-pre-wrap px-4 pb-4 font-mono text-[13px] leading-6 text-neutral-800"
        >
          {step.detail}
        </pre>
      )}
    </div>
  );
}
