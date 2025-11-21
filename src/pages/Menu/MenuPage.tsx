import { useNavigate } from 'react-router-dom';

import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { useAdminData } from '../../context/AdminDataContext';
import { formatCurrency } from '../../utils/formatters';

const MenuPage = () => {
  const navigate = useNavigate();
  const { menuItems, menuLoading, menuError, toggleMenuItemStatus } = useAdminData();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Menu</h2>
          <p className="text-sm text-slate-500">Enable, disable, edit or add dishes</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/menu')}
          className="cursor-not-allowed rounded-xl bg-slate-400 px-4 py-2 text-sm font-semibold text-white"
          disabled
        >
          + Add Item (moms only in backend)
        </button>
      </div>

      {menuError && (
        <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
          {menuError}
        </div>
      )}

      {menuLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Loading menus...
        </div>
      ) : (
        <DataTable
          columns={[
            { header: 'Name', accessor: 'name' },
            { header: 'Category', accessor: 'category' },
            { header: 'Price', render: (item) => formatCurrency(item.price) },
            { header: 'Status', render: (item) => <StatusBadge status={item.status} /> },
            {
              header: 'Actions',
              render: (item) => {
                const nextStatus = item.status === 'available' ? 'unavailable' : 'available';
                return (
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => toggleMenuItemStatus(item.id, nextStatus)}
                      className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                    >
                      {item.status === 'available' ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                );
              },
            },
          ]}
          data={menuItems}
          rowKey={(item) => item.id}
        />
      )}
    </div>
  );
};

export default MenuPage;


