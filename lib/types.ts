export type StepKind = "process" | "validate" | "ai" | "sql" | "query" | "answer" | "typing";

export type Step = {
  kind: StepKind;
  label: string;       
  detail?: string;  
  status: "done" | "active";
};

export type ChartType = "bar" | "line" | "pie";

export type ResultTable = {
  columns: string[];
  rows: (string | number | null)[][];
  total: number;
};

export type Message = {
  role: "user" | "assistant";
  text: string;
  table?: ResultTable;
  chart?: ChartType;
  sql?: string;
};

/* Egy korábbi kérdés-válasz pár ugyanabból a beszélgetésből, amit kontextusként átadunk az AI-nak. */
export type HistoryTurn = {
  question: string;
  answer: string;
  sql: string;
};

/* Egy kérdés feldolgozásának teljes lépéssora (a jobb oldali előzményekhez). */
export type Run = {
  question: string;
  time: string;
  steps: Step[];
};

export type Conversation = {
  id: string;
  title: string;        
  date: string;       
  pinned: boolean;
  messages: Message[];
  runs: Run[];
};

export type AskResponse = { answer: string; steps: Step[] , table?: ResultTable;
  chart?: ChartType; sql?: string;};

export type LlmResult = {
  text: string;
  inputTokens: number;
  outputTokens: number;
  ms: number;
  model: string;
};