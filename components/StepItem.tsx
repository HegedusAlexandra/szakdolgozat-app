import { useId, useState } from "react";
import type { Step } from "@/lib/types";
import { T } from "@/lib/texts";
import Chevron from "./icons/Chevron";

export function StepItem({ step }: { step: Step }) {
  const [open, setOpen] = useState(false);
  const detailId = useId();
  const expandable = !!step.detail;
  const isActive = step.status === "active";
  // Az aktuális fázis részletei mindig látszanak.
  const shown = open || (isActive && expandable);
  const frame = isActive
    ? "border-green-400 animate-pulse ring-2 ring-green-100"
    : open
      ? "border-neutral-400"
      : "border-neutral-200";
  const rowClass =
    "flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm text-neutral-700";

  const label = (
    <>
      <span
        aria-hidden
        className={`size-2 shrink-0 rounded-full ${isActive ? "animate-pulse bg-green-500" : "bg-neutral-300"}`}
      />
      <span className="flex-1">
        {step.label}
        {isActive && <span className="sr-only"> ({T.inProgress})</span>}
      </span>
    </>
  );

  return (
    <div
      className={`rounded-xl border bg-white shadow-sm transition ${frame}`}
      aria-current={isActive ? "step" : undefined}
    >
      {expandable && !isActive ? (
        <button
          type="button"
          className={`${rowClass} rounded-xl hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-neutral-900`}
          aria-expanded={open}
          aria-controls={detailId}
          onClick={() => setOpen(!open)}
        >
          {label}
          <span className="text-neutral-400 [&_svg]:size-3.5">
            <Chevron open={open} />
          </span>
        </button>
      ) : (
        <div className={rowClass}>{label}</div>
      )}
      {expandable && (
        <pre
          id={detailId}
          hidden={!shown}
          className="mx-3 mb-3 overflow-x-auto whitespace-pre-wrap rounded-lg bg-neutral-50 px-3 py-2 font-mono text-xs leading-5 text-neutral-800"
        >
          {step.detail}
        </pre>
      )}
    </div>
  );
}
