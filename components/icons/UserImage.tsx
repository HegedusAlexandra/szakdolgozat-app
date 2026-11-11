import { memo } from "react";
import { T } from "@/lib/texts";

function UserImage() {
  return (
    <svg width="38" height="38" viewBox="0 0 24 24" role="img" aria-label={T.profile}>
      <circle cx="12" cy="12" r="12" fill="currentColor" />
      <circle cx="12" cy="9" r="4" fill="#fff" />
      <path d="M4.5 20c1.2-4 4-5.5 7.5-5.5s6.3 1.5 7.5 5.5A11 11 0 0112 23a11 11 0 01-7.5-3z" fill="#fff" />
    </svg>
  );
}

export default memo(UserImage);
