import { MOCK_ANSWER, type AskResponse } from "./mockData";

const USE_MOCK = true; // false: a /api/ask végpontot hívja

export async function askQuestion(question: string): Promise<AskResponse> {
  if (USE_MOCK) {
    return new Promise((resolve) => setTimeout(() => resolve(MOCK_ANSWER), 800));
  }
  const res = await fetch("/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question })
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}
