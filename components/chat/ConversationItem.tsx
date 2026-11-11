import type { Conversation } from "@/lib/types";
import { T } from "@/lib/texts";
import { toIsoDate } from "@/lib/date";
import PinIcon from "@/components/icons/PinIcon";

const SHADOW = "shadow-[0_-3px_8px_rgba(0,0,0,.12),0_3px_10px_rgba(0,0,0,.08)]";

type Props = {
  conversation: Conversation;
  active: boolean;
  onOpen: () => void;
  onDelete: () => void;
};

export function ConversationItem({ conversation: c, active, onOpen, onDelete }: Props) {
  return (
    <li className="group relative flex">
      <button
        type="button"
        aria-current={active ? "true" : undefined}
        className={`z-10 flex w-60 cursor-pointer flex-col items-start gap-2 rounded-[28px] bg-white px-4 py-4 text-left text-[17px] leading-snug ${SHADOW}`}
        onClick={onOpen}
      >
        {c.pinned && (
          <span className="self-center">
            <PinIcon />
            <span className="sr-only">{T.pinned}: </span>
          </span>
        )}
        <span>{c.title}</span>
      </button>
      <div className="absolute inset-y-0 left-50 hidden w-42.5 flex-col justify-center gap-3 rounded-r-[28px] bg-white pl-14 text-[17px] shadow-[0_-3px_8px_rgba(0,0,0,.1)] group-focus-within:flex group-hover:flex">
        <button
          type="button"
          className="text-left text-[#e0714f]"
          aria-label={`${T.del}: ${c.title}`}
          onClick={onDelete}
        >
          {T.del}
        </button>
        <button
          type="button"
          className="text-left text-[#2c7a1f]"
          aria-label={`${T.open}: ${c.title}`}
          onClick={onOpen}
        >
          {T.open}
        </button>
        <time dateTime={toIsoDate(c.date)}>{c.date}</time>
      </div>
    </li>
  );
}
