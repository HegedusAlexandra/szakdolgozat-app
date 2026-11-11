import { T } from "@/lib/texts";
import { memo } from "react";

function Footer() {
  return (
    <footer className="bg-neutral-900 text-neutral-400">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-1 px-6 py-12">
        <p className="text-2xl font-semibold tracking-tight text-neutral-100">{T.appName}</p>
        <p className="text-sm">{T.footerNote}</p>
      </div>
    </footer>
  );
}

export default memo(Footer);
