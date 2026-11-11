import { memo } from "react";

function SendIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
      <path d="M3 4l18 8-18 8 3-8z" />
      <path d="M6 12h9" />
    </svg>
  );
}

export default memo(SendIcon);