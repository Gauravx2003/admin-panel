interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
}

const StatCard = ({ title, value, subtitle }: StatCardProps) => (
  <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
    <p className="text-sm font-medium text-slate-500">{title}</p>
    <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
    {subtitle && <p className="mt-1 text-xs font-medium text-emerald-600">{subtitle}</p>}
  </div>
);

export default StatCard;


