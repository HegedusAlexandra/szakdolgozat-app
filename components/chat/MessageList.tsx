import type { Message } from "@/lib/types";
import { T } from "@/lib/texts";

export function MessageList({ messages }: { messages: Message[] }) {
  return (
    <ol role="log" aria-live="polite" className="flex flex-col gap-7">
      {messages.map((m, i) => (
        <li
          key={i}
          className={`rounded-lg px-4 py-7 text-lg leading-snug shadow-[0_-3px_8px_rgba(0,0,0,.12),0_2px_6px_rgba(0,0,0,.05)] ${m.role === "user" ? "bg-white" : "bg-[#eef2ee]"}`}
        >
          <span className="sr-only">{m.role === "user" ? T.you : T.assistant}: </span>
          {m.text}
        </li>
      ))}
    </ol>
  );
}
