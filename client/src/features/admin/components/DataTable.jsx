import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Skeleton } from '../../../components/ui/Skeleton';

export const DataTable = ({ columns, rows = [], loading, emptyText = 'No records found.', onRowClick, page = 1, totalPages = 1, onPageChange }) => (
  <Card className="overflow-hidden">
    {loading ? (
      <div className="p-4 space-y-2.5">
        {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10" />)}
      </div>
    ) : rows.length === 0 ? (
      <p className="p-8 text-center text-sm text-[var(--muted)]">{emptyText}</p>
    ) : (
      <>
        <div className="hidden md:block overflow-x-auto max-h-[65vh]">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-800/90 backdrop-blur text-[11px] uppercase tracking-wider text-[var(--muted)] border-b border-[var(--border)]">
              <tr>
                {columns.map((c) => (
                  <th key={c.key} className={`px-3 py-2.5 font-semibold ${c.className || ''}`}>{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-xs">
              {rows.map((row, idx) => (
                <tr
                  key={row._id || row.id || idx}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`${onRowClick ? 'cursor-pointer' : ''} hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition`}
                >
                  {columns.map((c) => (
                    <td key={c.key} className={`px-3 py-2.5 ${c.className || ''}`}>
                      {c.render ? c.render(row) : row[c.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="md:hidden divide-y divide-[var(--border)]">
          {rows.map((row, idx) => (
            <div
              key={row._id || row.id || idx}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`p-3.5 space-y-1.5 text-xs ${onRowClick ? 'cursor-pointer' : ''}`}
            >
              {columns.map((c) => (
                <div key={c.key} className="flex items-start justify-between gap-3">
                  <span className="text-[var(--muted)] shrink-0">{c.label}</span>
                  <div className="text-right font-medium">{c.render ? c.render(row) : row[c.key] ?? '—'}</div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </>
    )}
    {totalPages > 1 && onPageChange && (
      <div className="flex items-center justify-between border-t border-[var(--border)] px-4 py-2.5 text-xs">
        <span className="text-[var(--muted)]">Page {page} of {totalPages}</span>
        <div className="flex gap-2">
          <Button variant="outline" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="px-2.5 py-1 text-xs">
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </Button>
          <Button variant="outline" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} className="px-2.5 py-1 text-xs">
            Next <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    )}
  </Card>
);
