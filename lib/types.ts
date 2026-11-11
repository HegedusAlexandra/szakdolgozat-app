export type StepKind = "process" | "ai" | "sql" | "query" | "answer" | "typing";

export type Step = {
  kind: StepKind;
  label: string;        // pl. "SQL details: comparing sales with previous month"
  detail?: string;      // lenyíló tartalom (SQL, prompt, sorok száma...)
  status: "done" | "active";
};

export type Message = { role: "user" | "assistant"; text: string };

export type Conversation = {
  id: string;
  title: string;        // az első kérdés
  date: string;         // "2026.02.12"
  pinned: boolean;
  messages: Message[];
  steps: Step[];
};

export type AskResponse = { answer: string; steps: Step[] };

export type LlmResult = {
  text: string;
  inputTokens: number;
  outputTokens: number;
  ms: number;
  model: string;
};