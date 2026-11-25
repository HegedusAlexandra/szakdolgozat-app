// Írási/DDL kulcsszavak. A `replace` csak utasításként tiltott (REPLACE INTO), a REPLACE() szövegfüggvény engedett.
const FORBIDDEN = /\b(insert|update|delete|drop|alter|create|attach|detach|pragma|vacuum|reindex|analyze)\b|\breplace\b(?!\s*\()/i;

// A séma rejtett: a rendszertáblák és a pragma_* táblafüggvények sem kérdezhetők le.
const SCHEMA_ACCESS = /(sqlite_master|sqlite_schema|sqlite_temp_master|sqlite_temp_schema|sqlite_sequence|sqlite_stat\d*|pragma_\w+)/i;

// Egy menetben eltávolítja a megjegyzéseket, és kiüríti a '...' szövegliterálokat és a "..." / [...] / `...`
// azonosítókat. Így a bennük lévő szavak (pl. 'Update pending', "Order Details") és a ';' nem adnak találatot.
// `keepIdentifiers`: a sémaellenőrzéshez minden idézett tartalom megmarad, csak a megjegyzések tűnnek el.
function scan(sql: string, keepIdentifiers: boolean): string {
  let out = "";
  let i = 0;
  while (i < sql.length) {
    const c = sql[i];
    if (c === "-" && sql[i + 1] === "-") {
      const nl = sql.indexOf("\n", i);
      i = nl < 0 ? sql.length : nl;
      out += " ";
    } else if (c === "/" && sql[i + 1] === "*") {
      const end = sql.indexOf("*/", i + 2);
      i = end < 0 ? sql.length : end + 2;
      out += " ";
    } else if (c === "'" || c === '"' || c === "`" || c === "[") {
      const close = c === "[" ? "]" : c;
      let j = i + 1;
      while (j < sql.length) {
        if (sql[j] === close) {
          if (close !== "]" && sql[j + 1] === close) j += 2; // '' vagy "" escape
          else break;
        } else j++;
      }
      const body = sql.slice(i + 1, j);
      // A sémaellenőrzésnél a '...' tartalma is marad: az SQLite a FROM 'sqlite_master' alakot is elfogadja.
      out += keepIdentifiers ? `${c}${body}${close}` : `${c}${close}`;
      i = j + 1;
    } else {
      out += c;
      i++;
    }
  }
  return out;
}

export function validateSql(sql: string) {
  const code = scan(sql, false).trim().replace(/;\s*$/, "").trim();
  if (code.includes(";")) return { ok: false, reason: "több utasítás" };
  if (!/^(select|with)\b/i.test(code)) return { ok: false, reason: "csak SELECT engedélyezett" };
  if (FORBIDDEN.test(code)) return { ok: false, reason: "tiltott kulcsszó" };
  if (SCHEMA_ACCESS.test(scan(sql, true))) return { ok: false, reason: "az adatbázis szerkezete nem kérdezhető le" };
  return { ok: true };
}
