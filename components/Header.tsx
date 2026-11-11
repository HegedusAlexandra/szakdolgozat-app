import UserImage from "@/components/icons/UserImage";
import { T } from "@/lib/texts";

export function Header() {
  return (
    <header className="sticky top-0 z-20 h-14 border-b border-neutral-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6">
        <span className="text-base font-semibold tracking-tight text-neutral-900">
          {T.appName}
        </span>
        <span className="text-neutral-800 [&_svg]:size-8">
          <UserImage />
        </span>
      </div>
    </header>
  );
}
