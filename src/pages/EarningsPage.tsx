import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import DataTable from '../components/common/DataTable';
import { useAdminData } from '../context/AdminDataContext';
import { formatCurrency } from '../utils/formatters';

const EarningsPage = () => {
  const { revenuePeriods, revenueByChef, earningsLoading, earningsError, earningsAnalytics } = useAdminData();

  const topChefs = useMemo(() => {
    return [...revenueByChef].sort((a, b) => b.amount - a.amount).slice(0, 5);
  }, [revenueByChef]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Earnings & Analytics</h2>
        <p className="text-sm text-slate-500">Platform revenue, delivery fees, and chef payouts</p>
      </div>

      {earningsError && (
        <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
          {earningsError}
        </div>
      )}

      {earningsLoading || !earningsAnalytics ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Calculating revenue from delivered orders...
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-slate-500">Total Platform Revenue</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">{formatCurrency(earningsAnalytics.totalRevenue)}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-slate-500">Net Mom Earnings</p>
              <p className="mt-2 text-3xl font-bold text-emerald-600">{formatCurrency(earningsAnalytics.netEarnings)}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-slate-500">Total Delivery Fees</p>
              <p className="mt-2 text-3xl font-bold text-blue-600">{formatCurrency(earningsAnalytics.totalDelivery)}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-slate-500">Total Taxes</p>
              <p className="mt-2 text-3xl font-bold text-amber-600">{formatCurrency(earningsAnalytics.totalTax)}</p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Revenue Trends Chart */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-lg font-semibold text-slate-900">Revenue Trends</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenuePeriods}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                    <Tooltip formatter={(val: number) => [`₹${val}`, 'Revenue']} />
                    <Line type="monotone" dataKey="amount" stroke="#0f766e" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Chefs Chart */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-lg font-semibold text-slate-900">Top 5 Moms (Earnings)</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topChefs} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                    <XAxis type="number" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                    <YAxis dataKey="chef" type="category" width={100} fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip formatter={(val: number) => [`₹${val}`, 'Earnings']} />
                    <Bar dataKey="amount" fill="#10b981" radius={[0, 4, 4, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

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
              <h3 className="text-lg font-semibold text-slate-900">Revenue by Chef (Net Earnings)</h3>
              <DataTable
                columns={[
                  { header: 'Chef', accessor: 'chef' },
                  { header: 'Orders', accessor: 'orders' },
                  { header: 'Net Earnings', render: (record) => formatCurrency(record.amount) },
                ]}
                data={revenueByChef}
                rowKey={(record) => record.id}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default EarningsPage;


