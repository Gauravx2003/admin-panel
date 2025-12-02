import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DataTable from '../../components/common/DataTable';

import { useAdminData } from '../../context/AdminDataContext';
import { formatCurrency } from '../../utils/formatters';
import { processRefund } from '../../services/adminApi';
import type { Order } from '../../types';

const CancelledOrdersPage = () => {
    const { orders, ordersLoading, ordersError, refreshOrders } = useAdminData();
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [penaltyAmount, setPenaltyAmount] = useState<string>('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [processing, setProcessing] = useState(false);

    const cancelledOrders = useMemo(() => {
        return orders.filter((order) => order.status === 'cancelled');
    }, [orders]);

    const handleOpenRefundModal = (order: Order) => {
        setSelectedOrder(order);
        // If penalty is already set (e.g. 0 for Mom cancel), use it. Otherwise default to Delivery + Tax
        const defaultPenalty = order.penalty_amount !== undefined
            ? order.penalty_amount
            : (order.delivery_fee || 0) + (order.tax || 0);

        setPenaltyAmount(defaultPenalty.toString());
        setIsModalOpen(true);
    };

    const handleProcessRefund = async (action: 'approve' | 'reject') => {
        if (!selectedOrder) return;
        setProcessing(true);
        try {
            await processRefund(selectedOrder.id, action, action === 'approve' ? Number(penaltyAmount) : 0);
            await refreshOrders();
            setIsModalOpen(false);
            setSelectedOrder(null);
        } catch (error) {
            console.error("Refund Error:", error);
            alert("Failed to process refund");
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-semibold text-slate-900">Cancelled Orders & Refunds</h2>
                <p className="text-sm text-slate-500">Manage cancellations and approve refunds</p>
            </div>

            {ordersError && (
                <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-700">
                    {ordersError}
                </div>
            )}

            {ordersLoading ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                    Loading orders...
                </div>
            ) : (
                <DataTable
                    columns={[
                        {
                            header: 'Order ID',
                            render: (order) => (
                                <Link className="font-semibold text-primary-600 hover:underline" to={`/orders/${order.id}`}>
                                    {order.id}
                                </Link>
                            ),
                        },
                        {
                            header: 'Date',
                            render: (order) => new Date(order.date).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })
                        },
                        { header: 'User', accessor: 'user' },
                        { header: 'Chef', accessor: 'chef' },
                        {
                            header: 'Cancelled By',
                            render: (order) => (
                                <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${order.cancelled_by === 'mom' ? 'bg-purple-50 text-purple-700 ring-purple-600/20' :
                                    order.cancelled_by === 'admin' ? 'bg-blue-50 text-blue-700 ring-blue-600/20' :
                                        'bg-gray-50 text-gray-600 ring-gray-500/10'
                                    }`}>
                                    {order.cancelled_by?.toUpperCase() || 'USER'}
                                </span>
                            )
                        },
                        { header: 'Amount', render: (order) => formatCurrency(order.amount) },
                        {
                            header: 'Refund Status',
                            render: (order) => (
                                <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${order.refund_status === 'approved' || order.refund_status === 'processed' ? 'bg-green-50 text-green-700 ring-green-600/20' :
                                    order.refund_status === 'pending_approval' ? 'bg-yellow-50 text-yellow-800 ring-yellow-600/20' :
                                        order.refund_status === 'rejected' ? 'bg-red-50 text-red-700 ring-red-600/20' :
                                            'bg-gray-50 text-gray-600 ring-gray-500/10'
                                    }`}>
                                    {order.refund_status?.replace('_', ' ') || 'None'}
                                </span>
                            )
                        },
                        {
                            header: 'Actions',
                            render: (order) => {
                                const needsAction =
                                    order.refund_status === 'pending_approval' ||
                                    (order.refund_status === 'approved' && order.payment_status !== 'refunded');

                                return needsAction ? (
                                    <button
                                        onClick={() => handleOpenRefundModal(order)}
                                        className="rounded bg-primary-600 px-3 py-1 text-xs font-semibold text-white hover:bg-primary-500"
                                    >
                                        {order.refund_status === 'approved' ? 'Process Refund' : 'Review Refund'}
                                    </button>
                                ) : (
                                    <span className="text-xs text-slate-400">—</span>
                                );
                            },
                        },
                    ]}
                    data={cancelledOrders}
                    rowKey={(order) => order.id}
                />
            )}

            {/* Refund Modal */}
            {isModalOpen && selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <h3 className="text-lg font-semibold text-slate-900">Process Refund</h3>
                        <p className="mt-1 text-sm text-slate-500">
                            Order #{selectedOrder.id} • Total: {formatCurrency(selectedOrder.amount)}
                        </p>

                        <div className="mt-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Penalty Amount (Delivery + Tax)</label>
                                <div className="mt-1 flex rounded-md shadow-sm">
                                    <span className="inline-flex items-center rounded-l-md border border-r-0 border-slate-300 bg-slate-50 px-3 text-slate-500 sm:text-sm">₹</span>
                                    <input
                                        type="number"
                                        value={penaltyAmount}
                                        onChange={(e) => setPenaltyAmount(e.target.value)}
                                        className="block w-full min-w-0 flex-1 rounded-none rounded-r-md border-slate-300 focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                                    />
                                </div>
                                <p className="mt-1 text-xs text-slate-500">
                                    Refund Amount: {formatCurrency(selectedOrder.amount - Number(penaltyAmount))}
                                </p>
                            </div>

                            <div className="rounded-md bg-yellow-50 p-3">
                                <p className="text-xs text-yellow-800">
                                    <strong>Note:</strong> Approving this will mark the refund as approved. In a production environment, this would trigger the Stripe refund.
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                disabled={processing}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleProcessRefund('reject')}
                                className="rounded-lg bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-100"
                                disabled={processing}
                            >
                                Reject Refund
                            </button>
                            <button
                                onClick={() => handleProcessRefund('approve')}
                                className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-500"
                                disabled={processing}
                            >
                                {processing ? 'Processing...' : 'Approve Refund'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CancelledOrdersPage;
