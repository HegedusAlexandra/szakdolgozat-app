import { useId } from "react";
import { T } from "@/lib/texts";
import SendIcon from "@/components/icons/SendIcon";

type Props = {
  value: string;
  busy: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export function ChatInput({ value, busy, onChange, onSubmit }: Props) {
  const inputId = useId();
  return (
    <form
      className="fixed bottom-[10vh] w-[54vw] flex items-center rounded-lg bg-white px-4 py-2 shadow-[0_-3px_8px_rgba(0,0,0,.14),0_2px_6px_rgba(0,0,0,.05)] focus-within:outline-2 focus-within:outline-neutral-800"
      aria-busy={busy}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <label htmlFor={inputId} className="sr-only">
        {T.questionLabel}
      </label>
      <input
        id={inputId}
        className="flex-1 bg-transparent text-lg outline-none"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={T.placeholder}
        autoComplete="off"
      />
      <button
        type="submit"
        disabled={busy}
        aria-label={T.send}
        className="text-neutral-700 disabled:opacity-40"
      >
        <SendIcon />
      </button>
    </form>
  );
}
