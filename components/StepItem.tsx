import { Step } from "@/lib/types";
import { useState } from "react";
import Chevron from "./icons/Chevron";

export function StepItem({ step }: { step: Step }) {
  const [open, setOpen] = useState(false);
  const expandable = !!step.detail;
  const ring = step.status === "active" ? "outline outline-2 outline-[#22e000]" : open ? "outline outline-2 outline-neutral-800 text-neutral-800" : "shadow-[0_2px_8px_rgba(0,0,0,.18)]";
  return (
    <div className={`rounded-[22px] bg-white text-neutral-500 ${ring}`}>
      <button
        className="flex w-full items-center justify-between gap-3 px-7 py-4 text-left text-lg disabled:cursor-default"
        onClick={() => expandable && setOpen(!open)}
        disabled={!expandable}
      >
        <span>{step.label}</span>
        {expandable && <span className="text-neutral-800"><Chevron open={open} /></span>}
      </button>
      {open && step.detail && (
        <pre className="whitespace-pre-wrap px-7 pb-4 font-mono text-[13px] leading-6 text-neutral-800">{step.detail}</pre>
      )}
    </div>
  );
}