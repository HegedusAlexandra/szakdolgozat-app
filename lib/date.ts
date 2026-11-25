
export function todayDotted(): string {
  return new Date().toISOString().slice(0, 10).replaceAll("-", ".");
}


export function toIsoDate(dotted: string): string {
  return dotted.replaceAll(".", "-");
}
