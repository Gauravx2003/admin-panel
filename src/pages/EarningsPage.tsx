import DataTable from '../components/common/DataTable';
import { useAdminData } from '../context/AdminDataContext';
import { formatCurrency } from '../utils/formatters';

const EarningsPage = () => {
  const { revenuePeriods, revenueByChef, earningsLoading, earningsError } = useAdminData();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Earnings</h2>
        <p className="text-sm text-slate-500">Breakdown of platform revenue and chef payouts</p>
      </div>

      {earningsError && (
        <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
          {earningsError}
        </div>
      )}

      {earningsLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Calculating revenue from delivered orders...
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-slate-900">Revenue by Day</h3>
            <DataTable
              columns={[
                { header: 'Period', accessor: 'label' },
                { header: 'Revenue', render: (record) => formatCurrency(record.amount) },
              ]}
              data={revenuePeriods}
              rowKey={(record) => record.id}
            />
          </div>

          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-slate-900">Revenue by Chef</h3>
            <DataTable
              columns={[
                { header: 'Chef', accessor: 'chef' },
                { header: 'Orders', accessor: 'orders' },
                { header: 'Amount', render: (record) => formatCurrency(record.amount) },
              ]}
              data={revenueByChef}
              rowKey={(record) => record.id}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default EarningsPage;


