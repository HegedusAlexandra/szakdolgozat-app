import type { AskResponse } from "./types";


export async function askQuestion(question: string): Promise<AskResponse> {
 
  const res = await fetch("/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question })
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error ?? `Request failed: ${res.status}`);
  return data as AskResponse;
}
