/* Bemeneti korlátok egy helyen (a kliens és a szerver is ezt használja). */
export const MAX_QUESTION_CHARS = 1000;
/* Tokenkorlát: ha a kérdés vagy a teljes kérés túllépi, a rendszer az LLM-hívás előtt elutasítja. */
export const MAX_QUESTION_TOKENS = 300;
export const MAX_REQUEST_TOKENS = 12_000;
