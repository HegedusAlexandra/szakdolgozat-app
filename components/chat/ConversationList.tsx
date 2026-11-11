import type { Conversation } from "@/lib/types";
import { T } from "@/lib/texts";
import { ConversationItem } from "./ConversationItem";

type Props = {
  conversations: Conversation[];
  activeId: string;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
};

export function ConversationList({ conversations, activeId, onOpen, onDelete }: Props) {
  return (
    <nav
      aria-labelledby="history-heading"
      className="sticky top-20 max-h-[calc(100vh-6.5rem)] self-start overflow-y-auto"
    >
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
