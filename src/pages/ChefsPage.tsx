import DataTable from '../components/common/DataTable';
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
            { header: 'Phone', accessor: 'email' }, // Using email field for phone as per
            // { header: 'Rating', render: (chef) => <span className="font-medium text-slate-900">⭐ {chef.rating}</span> },
            { header: 'Joined', accessor: 'joinedAt' },
            { header: 'Total Orders', accessor: 'totalOrders' },
            { header: 'Cancelled', render: (chef) => <span className="text-rose-600">{chef.cancelledOrders}</span> },
            { header: 'Total Revenue', render: (chef) => formatCurrency(chef.totalRevenue) },
            {
              header: 'Total Sales',
              render: (chef) => `₹${(chef.earnings ?? 0).toLocaleString()}`
            },
            {
              header: 'Net Earnings',
              render: (chef) => `₹${(chef.netEarnings ?? 0).toLocaleString()}`
            },
            {
              header: 'Status',
              render: (chef) => (
                <span
                  className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${chef.status === 'active'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-700'
                    }`}
                >
                  {chef.status.charAt(0).toUpperCase() + chef.status.slice(1)}
                </span>
              ),
            },
            {
              header: 'Actions',
              render: (chef) => (
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => toggleChefStatus(chef.id, chef.status === 'active' ? 'inactive' : 'active')}
                    className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                  >
                    {chef.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              ),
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


