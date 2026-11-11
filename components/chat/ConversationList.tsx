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
    <nav aria-label={T.history}>
      <ul className="flex flex-col gap-9">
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
