import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import StatusBadge from '../../components/common/StatusBadge';
import { fetchOrderById } from '../../services/adminApi';
import type { Order } from '../../types';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

const OrderDetailsPage = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadOrder = async () => {
      if (!orderId) return;
      try {
        setLoading(true);
        setError(null);
        const loaded = await fetchOrderById(orderId);
        if (!loaded) {
          setError('Order not found');
        }
        setOrder(loaded);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load order');
      } finally {
        setLoading(false);
      }
    };

    void loadOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
        Loading order details...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
        <p className="text-lg font-semibold text-slate-600">{error ?? 'Order not found'}</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-sm font-semibold text-primary-600 underline">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button className="text-sm font-semibold text-primary-600 hover:underline" onClick={() => navigate(-1)}>
        &larr; Back to orders
      </button>

      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Order ID</p>
            <h2 className="text-2xl font-semibold text-slate-900">{order.id}</h2>
            <p className="text-sm text-slate-500">{formatDateTime(order.date)}</p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={order.status} />
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">User</p>
            <p className="text-lg font-semibold text-slate-900">{order.user}</p>
            <p className="text-sm text-slate-500">{order.address}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Chef</p>
            <p className="text-lg font-semibold text-slate-900">{order.chef}</p>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Items</p>
          <ul className="mt-3 space-y-2 rounded-2xl border border-slate-100 bg-slate-50 p-4">
            {order.items.map((item) => (
              <li key={item.name} className="flex items-center justify-between text-sm">
                <span>{item.name}</span>
                <span className="font-semibold">x{item.qty}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex items-center justify-between rounded-2xl bg-slate-900 px-6 py-4 text-white">
          <p className="text-sm uppercase tracking-wide">Order Total</p>
          <p className="text-2xl font-semibold">{formatCurrency(order.amount)}</p>
        </div>

        {order.notes && (
          <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Notes</p>
            <p className="mt-1">{order.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderDetailsPage;


