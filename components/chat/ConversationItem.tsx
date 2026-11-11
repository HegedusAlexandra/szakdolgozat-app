import type { Conversation } from "@/lib/types";
import { T } from "@/lib/texts";
import { toIsoDate } from "@/lib/date";
import PinIcon from "@/components/icons/PinIcon";
import TrashIcon from "@/components/icons/TrashIcon";

type Props = {
  conversation: Conversation;
  active: boolean;
  onOpen: () => void;
  onDelete: () => void;
};

export function ConversationItem({ conversation: c, active, onOpen, onDelete }: Props) {
  return (
    <li
      className={`group relative rounded-xl transition ${
        active
          ? "border border-neutral-200 bg-white shadow-sm"
          : "border border-transparent hover:bg-white/70"
      }`}
    >
      <button
        type="button"
        aria-current={active ? "true" : undefined}
        className="flex w-full flex-col gap-1 rounded-xl px-3 py-2.5 pr-10 text-left focus-visible:outline-2 focus-visible:outline-neutral-900"
        onClick={onOpen}
      >
        <span className="line-clamp-2 text-sm leading-snug text-neutral-800">
          {c.pinned && (
            <span className="mr-1 inline-block align-[-2px] text-neutral-400 [&_svg]:size-3.5">
              <PinIcon />
              <span className="sr-only">{T.pinned}: </span>
            </span>
          )}
          {c.title}
        </span>
        <time dateTime={toIsoDate(c.date)} className="text-xs text-neutral-500">
          {c.date}
        </time>
      </button>
      <button
        type="button"
        aria-label={`${T.del}: ${c.title}`}
        onClick={onDelete}
        className="absolute right-2 top-2 grid size-7 place-items-center rounded-lg text-neutral-400 opacity-0 transition hover:bg-red-50 hover:text-red-700 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-red-700 group-hover:opacity-100 [&_svg]:size-4"
      >
        <TrashIcon />
      </button>
    </li>
  );
}
