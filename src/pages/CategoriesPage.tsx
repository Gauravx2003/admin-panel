import { useState } from 'react';
import type { FormEvent } from 'react';

import DataTable from '../components/common/DataTable';
import { useAdminData } from '../context/AdminDataContext';

const CategoriesPage = () => {
  const {
    categories,
    categoriesLoading,
    categoriesError,
    addCategoryLocal,
    updateCategoryLocal,
    deleteCategoryLocal,
  } = useAdminData();
  const [formState, setFormState] = useState({ name: '', description: '' });
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formState.name) return;

    if (editingId) {
      updateCategoryLocal(editingId, formState);
    } else {
      addCategoryLocal(formState);
    }

    setFormState({ name: '', description: '' });
    setEditingId(null);
  };

  const handleEdit = (categoryId: string) => {
    const category = categories.find((item) => item.id === categoryId);
    if (!category) return;
    setFormState({ name: category.name, description: category.description ?? '' });
    setEditingId(categoryId);
  };

  const resetForm = () => {
    setFormState({ name: '', description: '' });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Categories</h2>
          <p className="text-sm text-slate-500">Group dishes into easy-to-browse sections</p>
          <div className="mt-4">
            {categoriesError && (
              <div className="mb-3 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
                {categoriesError}
              </div>
            )}

            {categoriesLoading ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                Loading categories from items...
              </div>
            ) : (
              <DataTable
                columns={[
                  { header: 'Name', accessor: 'name' },
                  { header: 'Description', accessor: 'description' },
                  {
                    header: 'Actions',
                    render: (category) => (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(category.id)}
                          className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteCategoryLocal(category.id)}
                          className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                        >
                          Delete
                        </button>
                      </div>
                    ),
                  },
                ]}
                data={categories}
                rowKey={(category) => category.id}
              />
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">{editingId ? 'Edit Category' : 'Add Category'}</h3>
          <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-600">Name</label>
              <input
                value={formState.name}
                onChange={(event) => setFormState((prev) => ({ ...prev, name: event.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
                placeholder="e.g., Healthy Meals"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-600">Description</label>
              <textarea
                rows={3}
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
                {editingId ? 'Save Changes' : 'Add Category'}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm} className="text-sm font-semibold text-slate-500">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CategoriesPage;


