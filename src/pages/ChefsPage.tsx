import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import { useAdminData } from '../context/AdminDataContext';
import { formatCurrency } from '../utils/formatters';

const ChefsPage = () => {
  const { chefs, chefsLoading, chefsError, toggleChefStatus } = useAdminData();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Chefs</h2>
          <p className="text-sm text-slate-500">Track chef performance & availability</p>
        </div>
      </div>

      {chefsError && (
        <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
          {chefsError}
        </div>
      )}

      {chefsLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Loading chefs...
        </div>
      ) : (
        <DataTable
          columns={[
            { header: 'Name', accessor: 'name' },
            { header: 'Email / Phone', accessor: 'email' },
            { header: 'Total Orders', accessor: 'totalOrders' },
            { header: 'Earnings', render: (chef) => formatCurrency(chef.earnings) },
            { header: 'Status', render: (chef) => <StatusBadge status={chef.status} /> },
            {
              header: 'Actions',
              render: (chef) => {
                const nextStatus = chef.status === 'active' ? 'inactive' : 'active';
                return (
                  <button
                    onClick={() => toggleChefStatus(chef.id, nextStatus)}
                    className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                  >
                    {chef.status === 'active' ? 'Block' : 'Unblock'}
                  </button>
                );
              },
            },
          ]}
          data={chefs}
          rowKey={(chef) => chef.id}
        />
      )}
    </div>
  );
};

export default ChefsPage;


