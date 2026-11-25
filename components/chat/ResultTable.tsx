import type { ResultTable as Table } from "@/lib/types";

function fmt(v: string | number | null) {
  if (v === null) return "–";
  if (typeof v === "number") return v.toLocaleString("hu-HU", { maximumFractionDigits: 2 });
  return v;
}

export default function ResultTable({ table }: { table: Table }) {
  if (!table.columns.length) return null;
  return (
    <div className="mt-4">
      <div className="max-h-80 overflow-auto rounded-2xl border border-neutral-200">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 bg-neutral-100 text-left">
            <tr>
              {table.columns.map((c) => (
                <th key={c} className="whitespace-nowrap px-4 py-2 font-semibold">
                  {c.replaceAll("_", " ")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => (
              <tr key={i} className="border-t border-neutral-100 odd:bg-white even:bg-neutral-50">
                {row.map((v, j) => (
                  <td key={j} className={`whitespace-nowrap px-4 py-2 ${typeof v === "number" ? "text-right tabular-nums" : ""}`}>
                    {fmt(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-neutral-500">
        {table.total > table.rows.length
          ? `${table.total} sorból az első ${table.rows.length} látható`
          : `${table.total} sor`}
      </p>
    </div>
  );
}