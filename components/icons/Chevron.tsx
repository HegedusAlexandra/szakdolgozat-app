import { memo } from "react";

 function Chevron({ open }: { open: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden style={{ transform: open ? "rotate(180deg)" : undefined, transition: "transform .15s" }}>
      <path d="M5 8l7 8 7-8z" fill="currentColor" />
    </svg>
  );
}

export default memo(Chevron);