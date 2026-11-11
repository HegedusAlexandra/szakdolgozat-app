/** Mai dátum "2026.02.12" formátumban (a felületen így jelenik meg). */
export function todayDotted(): string {
  return new Date().toISOString().slice(0, 10).replaceAll("-", ".");
}

/** "2026.02.12" -> "2026-02-12" a <time dateTime> attribútumhoz. */
export function toIsoDate(dotted: string): string {
  return dotted.replaceAll(".", "-");
}
