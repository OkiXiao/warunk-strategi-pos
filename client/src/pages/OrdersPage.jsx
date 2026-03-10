import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { fetchOrders, updateOrderStatus, createTransaction } from '../api'
import OrderTicket from '../components/OrderTicket'

function formatRupiah(num) {
    return 'Rp ' + num.toLocaleString('id-ID')
}

const STATUS_MAP = {
    pending: { label: '⏳ Menunggu', color: '#E07A5F', bg: 'rgba(224, 122, 95, 0.12)' },
    confirmed: { label: '✅ Dikonfirmasi', color: '#6BAA75', bg: 'rgba(107, 170, 117, 0.12)' },
    preparing: { label: '🍳 Disiapkan', color: '#D4A017', bg: 'rgba(212, 160, 23, 0.12)' },
    completed: { label: '✔️ Selesai', color: '#888', bg: 'rgba(136, 136, 136, 0.12)' },
    cancelled: { label: '❌ Dibatalkan', color: '#D9534F', bg: 'rgba(217, 83, 79, 0.12)' },
}

export default function OrdersPage() {
    const [orders, setOrders] = useState([])
    const [filter, setFilter] = useState('')
    const [toast, setToast] = useState(null)
    const [printOrder, setPrintOrder] = useState(null)
    const [printType, setPrintType] = useState('kitchen')
    const [processing, setProcessing] = useState(false)

    const loadOrders = () => {
        fetchOrders(filter).then(setOrders).catch(console.error)
    }

    useEffect(() => { loadOrders() }, [filter])

    useEffect(() => {
        const interval = setInterval(loadOrders, 5000)
        return () => clearInterval(interval)
    }, [filter])

    const showToast = (msg) => {
        setToast(msg)
        setTimeout(() => setToast(null), 2500)
    }

    const handleStatusUpdate = async (orderId, newStatus) => {
        try {
            await updateOrderStatus(orderId, newStatus)
            showToast(`Order status updated to ${newStatus}`)
            loadOrders()
        } catch (err) {
            showToast('Failed to update status')
        }
    }

    const handleProcessPayment = async (order) => {
        setProcessing(true)
        try {
            await createTransaction({
                items: order.items.map(i => ({ menu_item_id: i.menu_item_id, quantity: i.quantity })),
                payment_amount: order.total,
                payment_method: 'cash',
            })
            await updateOrderStatus(order.id, 'completed')
            showToast('✅ Payment processed!')
            loadOrders()
        } catch (err) {
            showToast('❌ Failed to process payment')
        }
        setProcessing(false)
    }

    const handlePrint = (order, type) => {
        setPrintOrder(order)
        setPrintType(type)
        setTimeout(() => {
            window.print()
        }, 250)
    }

    const pendingCount = orders.filter(o => o.status === 'pending').length

    return (
        <div>
            <div className="page-header">
                <h2>📬 Incoming Orders {pendingCount > 0 && <span className="header-badge">{pendingCount} baru</span>}</h2>
                <p>Pesanan dari pelanggan via QR Code</p>
            </div>

            <div className="filter-tabs">
                <button className={`filter-tab ${filter === '' ? 'active' : ''}`} onClick={() => setFilter('')}>Semua</button>
                <button className={`filter-tab ${filter === 'pending' ? 'active' : ''}`} onClick={() => setFilter('pending')}>⏳ Menunggu</button>
                <button className={`filter-tab ${filter === 'confirmed' ? 'active' : ''}`} onClick={() => setFilter('confirmed')}>✅ Dikonfirmasi</button>
                <button className={`filter-tab ${filter === 'preparing' ? 'active' : ''}`} onClick={() => setFilter('preparing')}>🍳 Disiapkan</button>
                <button className={`filter-tab ${filter === 'completed' ? 'active' : ''}`} onClick={() => setFilter('completed')}>✔️ Selesai</button>
            </div>

            {orders.length === 0 ? (
                <div className="empty-state">
                    <span style={{ fontSize: '3rem' }}>📭</span>
                    <h3>Belum ada pesanan</h3>
                    <p>Pesanan dari pelanggan akan muncul di sini</p>
                </div>
            ) : (
                <div className="orders-grid">
                    {orders.map(order => {
                        const statusInfo = STATUS_MAP[order.status] || STATUS_MAP.pending
                        return (
                            <div key={order.id} className={`order-card ${order.status === 'pending' ? 'pulse-border' : ''}`}>
                                <div className="order-card-header">
                                    <div>
                                        <span className="order-table">Meja #{order.table_number}</span>
                                        <span className="order-name">{order.customer_name}</span>
                                    </div>
                                    <span className="order-status-badge" style={{ color: statusInfo.color, background: statusInfo.bg }}>
                                        {statusInfo.label}
                                    </span>
                                </div>

                                <div className="order-card-items">
                                    {order.items.map((item, i) => (
                                        <div key={i} className="order-card-item">
                                            <span>{item.menu_item_name}</span>
                                            <span className="order-card-qty">x{item.quantity}</span>
                                        </div>
                                    ))}
                                </div>

                                {order.notes && (
                                    <div className="order-notes">📝 {order.notes}</div>
                                )}

                                <div className="order-card-footer">
                                    <div>
                                        <span className="order-total-label">{formatRupiah(order.total)}</span>
                                        <span className="order-time">
                                            {new Date(order.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                    <div className="order-actions">
                                        <button className="btn btn-secondary btn-sm" onClick={() => handlePrint(order, 'kitchen')}>🍳 Print Dapur</button>
                                        <button className="btn btn-secondary btn-sm" onClick={() => handlePrint(order, 'receipt')}>🧾 Print Struk</button>
                                        {order.status === 'pending' && (
                                            <>
                                                <button className="btn btn-success btn-sm" onClick={() => handleStatusUpdate(order.id, 'confirmed')}>✅ Konfirmasi</button>
                                                <button className="btn btn-danger btn-sm" onClick={() => handleStatusUpdate(order.id, 'cancelled')}>❌</button>
                                            </>
                                        )}
                                        {order.status === 'confirmed' && (
                                            <button className="btn btn-primary btn-sm" onClick={() => handleStatusUpdate(order.id, 'preparing')}>🍳 Siapkan</button>
                                        )}
                                        {order.status === 'preparing' && (
                                            <button className="btn btn-success btn-sm" onClick={() => handleProcessPayment(order)}>💵 Bayar & Selesai</button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* Portal: render print area at body level so print CSS works correctly */}
            {printOrder && createPortal(
                <div className="print-area" id="print-area">
                    <OrderTicket order={printOrder} type={printType} />
                </div>,
                document.body
            )}

            {toast && <div className="toast success">{toast}</div>}
        </div>
    )
}
