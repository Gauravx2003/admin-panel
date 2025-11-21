interface StatusBadgeProps {
  status: string;
}

const statusColors: Record<string, string> = {
  active: 'text-emerald-700 bg-emerald-50',
  blocked: 'text-rose-700 bg-rose-50',
  inactive: 'text-amber-700 bg-amber-50',
  pending: 'text-amber-700 bg-amber-50',
  preparing: 'text-blue-700 bg-blue-50',
  delivered: 'text-emerald-700 bg-emerald-50',
  cancelled: 'text-rose-700 bg-rose-50',
  available: 'text-emerald-700 bg-emerald-50',
  unavailable: 'text-slate-600 bg-slate-100',
};

const StatusBadge = ({ status }: StatusBadgeProps) => (
  <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusColors[status] ?? 'bg-slate-100 text-slate-600'}`}>
    {status}
  </span>
);

export default StatusBadge;


