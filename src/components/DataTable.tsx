import { useMemo, useState, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight, ArrowUpDown, Search } from "lucide-react";

export type Column<T> = {
  key: keyof T | string;
  header: string;
  render?: (row: T) => ReactNode;
  sortable?: boolean;
  className?: string;
  accessor?: (row: T) => string | number;
};

export function DataTable<T extends { id: string }>({
  rows, columns, searchKeys, filters, actions, pageSize = 10,
}: {
  rows: T[];
  columns: Column<T>[];
  searchKeys?: (keyof T)[];
  filters?: { label: string; value: string; setValue: (v: string) => void; options: { label: string; value: string }[] }[];
  actions?: (row: T) => ReactNode;
  pageSize?: number;
}) {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let r = rows;
    if (search && searchKeys) {
      const q = search.toLowerCase();
      r = r.filter((row) => searchKeys.some((k) => String(row[k] ?? "").toLowerCase().includes(q)));
    }
    if (sortKey) {
      const col = columns.find((c) => String(c.key) === sortKey);
      r = [...r].sort((a, b) => {
        const av = col?.accessor ? col.accessor(a) : (a as Record<string, unknown>)[sortKey] as string | number;
        const bv = col?.accessor ? col.accessor(b) : (b as Record<string, unknown>)[sortKey] as string | number;
        if (av == null) return 1;
        if (bv == null) return -1;
        if (av < bv) return sortDir === "asc" ? -1 : 1;
        if (av > bv) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
    }
    return r;
  }, [rows, search, sortKey, sortDir, searchKeys, columns]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (k: string) => {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(k); setSortDir("asc"); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {searchKeys && (
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-9" />
          </div>
        )}
        {filters?.map((f) => (
          <Select key={f.label} value={f.value} onValueChange={(v) => { f.setValue(v); setPage(1); }}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder={f.label} />
            </SelectTrigger>
            <SelectContent>
              {f.options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        ))}
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50">
              <tr>
                {columns.map((c) => (
                  <th key={String(c.key)} className={`text-left font-medium text-xs uppercase tracking-wider text-muted-foreground px-4 py-3 ${c.className ?? ""}`}>
                    {c.sortable ? (
                      <button onClick={() => toggleSort(String(c.key))} className="flex items-center gap-1 hover:text-foreground">
                        {c.header} <ArrowUpDown className="h-3 w-3" />
                      </button>
                    ) : c.header}
                  </th>
                ))}
                {actions && <th className="px-4 py-3 text-right text-xs uppercase tracking-wider text-muted-foreground font-medium">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr><td colSpan={columns.length + (actions ? 1 : 0)} className="text-center py-12 text-sm text-muted-foreground">No records found.</td></tr>
              ) : paged.map((row) => (
                <tr key={row.id} className="border-t border-border hover:bg-secondary/40 transition-colors">
                  {columns.map((c) => (
                    <td key={String(c.key)} className={`px-4 py-3 ${c.className ?? ""}`}>
                      {c.render ? c.render(row) : (row as Record<string, unknown>)[c.key as string] as ReactNode}
                    </td>
                  ))}
                  {actions && <td className="px-4 py-3 text-right">{actions(row)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 border-t border-border text-sm">
          <p className="text-muted-foreground text-xs">
            Showing {(safePage - 1) * pageSize + 1}-{Math.min(safePage * pageSize, filtered.length)} of {filtered.length}
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={safePage === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs px-2">Page {safePage} of {totalPages}</span>
            <Button variant="outline" size="sm" disabled={safePage === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
