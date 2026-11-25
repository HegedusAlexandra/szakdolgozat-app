import { useId } from "react";
import { T } from "@/lib/texts";
import { MAX_QUESTION_CHARS } from "@/lib/limits";
import SendIcon from "@/components/icons/SendIcon";

type Props = {
  value: string;
  busy: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
  useMeta: boolean;
  onUseMetaChange: (value: boolean) => void;
};

export function ChatInput({ value, busy, onChange, onSubmit, useMeta, onUseMetaChange }: Props) {
  const inputId = useId();
  return (
    // sticky: a képernyő aljára tapad, de a szülő szekció végén megáll (footer előtt).
    <div className="sticky bottom-0 bg-linear-to-t from-neutral-50 from-70% to-transparent pb-6 pt-6">
      <form
        className="flex items-center gap-2 rounded-2xl border border-neutral-200 bg-white py-2 pl-4 pr-2 shadow-sm transition focus-within:border-neutral-400 focus-within:ring-4 focus-within:ring-neutral-200"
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
          className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-neutral-400"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={T.placeholder}
          autoComplete="off"
          maxLength={MAX_QUESTION_CHARS}
        />
        <button
          type="submit"
          disabled={busy || !value.trim()}
          aria-label={T.send}
          className="grid size-9 shrink-0 place-items-center rounded-xl bg-green-500 text-white shadow-sm shadow-green-200 transition hover:bg-green-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 disabled:bg-neutral-300 disabled:shadow-none [&_svg]:size-4"
        >
          <SendIcon />
        </button>
      </form>
      <label
        className="mt-2 flex w-fit cursor-pointer items-center gap-2 pl-1 text-xs text-neutral-500"
        title={T.metaToggleHint}
      >
        <input
          type="checkbox"
          role="switch"
          aria-checked={useMeta}
          checked={useMeta}
          disabled={busy}
          onChange={(e) => onUseMetaChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className="relative h-4 w-7 rounded-full bg-neutral-300 transition peer-checked:bg-green-500 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-green-600 peer-disabled:opacity-50 after:absolute after:left-0.5 after:top-0.5 after:size-3 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-3"
        />
        {T.metaToggle}
      </label>
    </div>
  );
}
