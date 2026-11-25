import type { Message } from "@/lib/types";
import { T } from "@/lib/texts";
import ResultChart from "./ResultChart";
import ResultTable from "./ResultTable";

export function MessageList({ messages }: { messages: Message[] }) {
  return (
    <div className="flex-1">
      {messages.length === 0 && (
        <p className="pt-24 text-center text-sm text-neutral-500">
          {T.emptyChat}
        </p>
      )}
      <ol role="log" aria-live="polite" className="flex flex-col gap-4">
        {messages.map((m, i) => (
          <li
            key={i}
            className={
              m.role === "user"
                ? "max-w-[80%] self-end rounded-2xl rounded-br-md bg-neutral-900 px-4 py-2.5 text-[15px] leading-relaxed text-white"
                : `${m.table ? "w-full" : "max-w-[90%]"} self-start rounded-2xl rounded-bl-md border border-neutral-200 bg-white px-4 py-3 text-[15px] leading-relaxed text-neutral-800 shadow-sm`
            }
          >
            <span className="sr-only">
              {m.role === "user" ? T.you : T.assistant}:{" "}
            </span>
            {m.text}
            {m.chart && m.table && (
              <ResultChart table={m.table} type={m.chart} />
            )}
            {m.table && <ResultTable table={m.table} />}
          </li>
        ))}
      </ol>
    </div>
  );
}