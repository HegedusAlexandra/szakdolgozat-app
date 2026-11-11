import { T } from "@/lib/texts";

export function Footer() {
  return (
    <footer className="bg-neutral-800 w-full h-[30vh] text-neutral-100 text-9xl flex justify-center items-center">
      <p>{T.appName}</p>
    </footer>
  );
}
