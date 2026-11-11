import UserImage from "@/components/icons/UserImage";

export function Header() {
  return (
    <header className="w-full h-[10vh] px-16 py-4 flex justify-end text-black">
      <UserImage />
    </header>
  );
}
