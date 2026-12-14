import { ResponsiveContainer } from 'recharts';
import { Card } from '../../../components/ui/Card';
import { Skeleton } from '../../../components/ui/Skeleton';

export const ChartCard = ({ title, subtitle, loading, empty, emptyText = 'No data available', height = 240, children }) => (
  <Card className="p-5 space-y-3">
    <div>
      <h2 className="text-sm font-semibold">{title}</h2>
      {subtitle && <p className="text-xs text-[var(--muted)]">{subtitle}</p>}
    </div>
    {loading ? (
      <Skeleton className="w-full" style={{ height }} />
    ) : empty ? (
      <div className="flex items-center justify-center text-xs text-[var(--muted)]" style={{ height }}>
        {emptyText}
      </div>
    ) : (
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    )}
  </Card>
);
