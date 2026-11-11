import type { Conversation } from "@/lib/types";
import { T } from "@/lib/texts";
import { ConversationItem } from "./ConversationItem";

type Props = {
  conversations: Conversation[];
  activeId: string;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
};

export function ConversationList({ conversations, activeId, onOpen, onDelete, onNew }: Props) {
  return (
    <nav
      aria-labelledby="history-heading"
      className="sticky top-20 max-h-[calc(100vh-6.5rem)] self-start overflow-y-auto"
    >
      <button
        type="button"
        onClick={onNew}
        className="mb-4 w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-left text-sm font-medium text-neutral-700 shadow-sm transition hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-neutral-900"
      >
        + {T.newChat}
      </button>
      <h2
        id="history-heading"
        className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-neutral-500"
      >
        {T.history}
      </h2>
      <ul className="flex flex-col gap-1">
        {conversations.map((c) => (
          <ConversationItem
            key={c.id}
            conversation={c}
            active={c.id === activeId}
            onOpen={() => onOpen(c.id)}
            onDelete={() => onDelete(c.id)}
          />
        ))}
      </ul>
    </nav>
  );
}
