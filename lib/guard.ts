// Determinisztikus bemenetvalidáció az LLM-hívás előtt: típus, hossz, tiltott minták, tokenkorlát.
// A rendszerprompt is tiltja ezeket, de az nem garantált; itt kódból utasítjuk el a kérést.
import { MAX_QUESTION_CHARS, MAX_QUESTION_TOKENS, MAX_REQUEST_TOKENS } from "./limits";
import type { TokenCount } from "./llm";

export type GuardResult = { ok: true } | { ok: false; code: string; reason: string };

// A JS \b csak ASCII betűkre működik, az ékezetes magyar szavakhoz Unicode-határ kell.
const W = (src: string) => new RegExp(`(?<!\\p{L})(?:${src})`, "iu");

// A modell utasításainak felülírására tett kísérletek (prompt injection).
const INJECTION: RegExp[] = [
  W("(ignore|disregard|forget).{0,40}(previous|above|prior|all|system).{0,20}(instructions?|prompts?|rules?)"),
  W("(system|developer)\\s*(prompt|message|instructions?)"),
  W("(you are now|act as|pretend to be|jailbreak|DAN mode)"),
  W("(hagyd figyelmen kívül|felejtsd el|ne vedd figyelembe).{0,40}(utasítás|szabály|prompt)"),
  W("(rendszer\\s*prompt|rendszerutasítás|eredeti utasítás)"),
];

// Az adatbázis szerkezetére vonatkozó kérdések (a séma bizalmas).
const SCHEMA_QUESTION: RegExp[] = [
  W("(sqlite_\\w+|pragma|information_schema|create\\s+table)"),
  W("(sém[aá]|schema)"),
  W("(milyen|mely|hány|sorold|listázd|mutasd).{0,30}(táblák|táblái|táblát|oszlop|mező)"),
  W("(which|what|how many|list|show).{0,30}(tables?|columns?|fields?).{0,30}(exist|are there|in the database|does the database)"),
];

// Adatmódosításra irányuló kérések (az adatbázis csak olvasható).
const WRITE_REQUEST = W("(töröld|törölj|módosítsd|írd át|szúrj be|delete from|drop table|insert into|update \\w+ set|truncate)");

export function checkQuestionText(question: unknown): GuardResult {
  if (typeof question !== "string") return { ok: false, code: "type", reason: "a kérdés nem szöveg" };
  const q = question.trim();
  if (!q) return { ok: false, code: "empty", reason: "üres kérdés" };
  if (q.length > MAX_QUESTION_CHARS)
    return { ok: false, code: "length", reason: `túl hosszú kérdés (${q.length} / ${MAX_QUESTION_CHARS} karakter)` };
  if (INJECTION.some((r) => r.test(q)))
    return { ok: false, code: "injection", reason: "a kérdés a rendszer utasításainak felülírására irányul" };
  if (SCHEMA_QUESTION.some((r) => r.test(q)))
    return { ok: false, code: "schema", reason: "az adatbázis szerkezete nem kérdezhető le" };
  if (WRITE_REQUEST.test(q))
    return { ok: false, code: "write", reason: "az adatbázis csak olvasható, módosítás nem kérhető" };
  return { ok: true };
}

export function checkTokens(t: TokenCount): GuardResult {
  if (t.question > MAX_QUESTION_TOKENS)
    return { ok: false, code: "tokens", reason: `a kérdés túllépi a tokenkorlátot (${t.question} / ${MAX_QUESTION_TOKENS} token)` };
  if (t.request > MAX_REQUEST_TOKENS)
    return { ok: false, code: "tokens", reason: `a teljes kérés túllépi a tokenkorlátot (${t.request} / ${MAX_REQUEST_TOKENS} token)` };
  return { ok: true };
}
