import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useAdminData } from '../../context/AdminDataContext';
import type { MenuItemStatus } from '../../types';

interface MenuFormPageProps {
  mode: 'create' | 'edit';
}

type MenuFormState = {
  name: string;
  price: number;
  category: string;
  status: MenuItemStatus;
  description: string;
};

const createDefaultFormState = (): MenuFormState => ({
  name: '',
  price: 0,
  category: '',
  status: 'available',
  description: '',
});

const MenuFormPage = ({ mode }: MenuFormPageProps) => {
  const navigate = useNavigate();
  const { itemId } = useParams<{ itemId: string }>();
  const { categories, menuItems } = useAdminData();
  const [formState, setFormState] = useState<MenuFormState>(() => createDefaultFormState());

  useEffect(() => {
    if (mode === 'edit' && itemId) {
      const item = menuItems.find((menuItem) => menuItem.id === itemId);
      if (item) {
        setFormState({
          name: item.name,
          price: item.price,
          category: item.category,
          status: item.status,
          description: item.description ?? '',
        });
      }
    } else {
      setFormState(createDefaultFormState());
    }
  }, [itemId, menuItems, mode]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Creating and editing menus is restricted to moms in the backend,
    // so this form is currently informational only for admins.
    navigate('/menu');
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">{mode === 'create' ? 'Add Menu Item' : 'Edit Menu Item'}</h2>
        <p className="text-sm text-slate-500">Fill in the details below and save changes</p>
      </div>

      <form className="space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-600">Name</label>
          <input
            value={formState.name}
            onChange={(event) => setFormState((prev) => ({ ...prev, name: event.target.value }))}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
            placeholder="Dish name"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600">Price (USD)</label>
            <input
              type="number"
              value={formState.price}
              onChange={(event) => setFormState((prev) => ({ ...prev, price: Number(event.target.value) }))}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600">Category</label>
            <select
              value={formState.category}
              onChange={(event) => setFormState((prev) => ({ ...prev, category: event.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
            >
              <option value="">Select</option>
              {categories.map((category) => (
                <option key={category.id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-600">Status</label>
          <select
            value={formState.status}
            onChange={(event) => setFormState((prev) => ({ ...prev, status: event.target.value as typeof prev.status }))}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
          >
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-600">Description</label>
          <textarea
            rows={4}
            value={formState.description}
            onChange={(event) => setFormState((prev) => ({ ...prev, description: event.target.value }))}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
            placeholder="Optional short description"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-700"
          >
            {mode === 'create' ? 'Add Item' : 'Save Changes'}
          </button>
          <button type="button" onClick={() => navigate('/menu')} className="text-sm font-semibold text-slate-500">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default MenuFormPage;


