import { Bar, BarChart, CartesianGrid, Legend, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartCard } from '../../admin/components/ChartCard';

export const WorkloadChart = ({ workload = [], loading }) => {
  const rows = workload.map((s) => ({
    name: s.name,
    onTrack: Math.max((s.open || 0) - (s.overdue || 0), 0),
    overdue: s.overdue || 0,
  }));

  return (
    <ChartCard title="Staff workload" subtitle="Open vs overdue per staff" loading={loading} empty={!rows.length}>
      <BarChart data={rows} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--muted)' }} />
        <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11, fill: 'var(--muted)' }} />
        <Tooltip />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <Bar dataKey="onTrack" name="Open" stackId="a" fill="#4F46E5" />
        <Bar dataKey="overdue" name="Overdue" stackId="a" fill="#EF4444" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ChartCard>
  );
};
