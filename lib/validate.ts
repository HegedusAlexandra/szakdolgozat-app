   const FORBIDDEN = /\b(insert|update|delete|drop|alter|create|attach|detach|pragma|replace|vacuum)\b/i;
   export function validateSql(sql: string) {
     const s = sql.replace(/--.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "")
                  .trim().replace(/;$/, "");
     if (s.includes(";")) return { ok: false, reason: "több utasítás" };
     if (!/^(select|with)\b/i.test(s)) return { ok: false, reason: "csak SELECT engedélyezett" };
     if (FORBIDDEN.test(s)) return { ok: false, reason: "tiltott kulcsszó" };
     return { ok: true };
   }