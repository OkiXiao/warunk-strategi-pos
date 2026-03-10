import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { fetchMenu, createTransaction } from '../api'
import ReceiptView from '../components/ReceiptView'

function formatRupiah(num) {
    return 'Rp ' + num.toLocaleString('id-ID')
}

export default function CashierPage() {
    const [menuItems, setMenuItems] = useState([])
    const [order, setOrder] = useState([])
    const [showPayment, setShowPayment] = useState(false)
    const [paymentAmount, setPaymentAmount] = useState('')
    const [receipt, setReceipt] = useState(null)
    const [toast, setToast] = useState(null)
    const [loading, setLoading] = useState(false)
    const [isPrinting, setIsPrinting] = useState(false)

    useEffect(() => {
        fetchMenu().then(setMenuItems).catch(console.error)
    }, [])

    const addToOrder = (item) => {
        setOrder((prev) => {
            const existing = prev.find((o) => o.menu_item_id === item.id)
            if (existing) {
                return prev.map((o) =>
                    o.menu_item_id === item.id ? { ...o, quantity: o.quantity + 1 } : o
                )
            }
            return [...prev, {
                menu_item_id: item.id,
                name: item.name,
                price: item.price,
                emoji: item.image_emoji,
                quantity: 1,
            }]
        })
    }

    const updateQty = (menuItemId, delta) => {
        setOrder((prev) =>
            prev
                .map((o) =>
                    o.menu_item_id === menuItemId ? { ...o, quantity: o.quantity + delta } : o
                )
                .filter((o) => o.quantity > 0)
        )
    }

    const total = order.reduce((sum, o) => sum + o.price * o.quantity, 0)

    const handlePayment = async () => {
        const payment = parseInt(paymentAmount)
        if (!payment || payment < total) {
            setToast('Insufficient payment amount!')
            setTimeout(() => setToast(null), 2500)
            return
        }

        setLoading(true)
        try {
            const result = await createTransaction({
                items: order.map((o) => ({ menu_item_id: o.menu_item_id, quantity: o.quantity })),
                payment_amount: payment,
                payment_method: 'cash',
            })
            setReceipt(result)
            setOrder([])
            setShowPayment(false)
            setPaymentAmount('')
        } catch (err) {
            setToast('Failed to process payment')
            setTimeout(() => setToast(null), 2500)
        }
        setLoading(false)
    }

    const clearOrder = () => {
        setOrder([])
        setReceipt(null)
    }

    const handlePrintReceipt = () => {
        setIsPrinting(true)
        setTimeout(() => {
            window.print()
            // Clean up after print dialog closes
            setTimeout(() => setIsPrinting(false), 500)
        }, 250)
    }

    // Payment suggestions
    const suggestions = total > 0 ? [
        total,
        Math.ceil(total / 5000) * 5000,
        Math.ceil(total / 10000) * 10000,
        Math.ceil(total / 20000) * 20000,
        Math.ceil(total / 50000) * 50000,
        100000,
    ].filter((v, i, a) => a.indexOf(v) === i && v >= total).slice(0, 6) : []

    if (receipt) {
        return (
            <div>
                <div className="page-header">
                    <h2>🧾 Receipt</h2>
                    <p>Transaction completed successfully!</p>
                </div>
                <ReceiptView transaction={receipt} />
                <div className="receipt-actions">
                    <button className="btn btn-primary btn-lg" onClick={handlePrintReceipt}>
                        🖨️ Print Receipt
                    </button>
                    <button className="btn btn-secondary btn-lg" onClick={() => setReceipt(null)}>
                        ✨ New Order
                    </button>
                </div>

                {/* Portal for printing */}
                {isPrinting && createPortal(
                    <div className="print-area">
                        <ReceiptView transaction={receipt} />
                    </div>,
                    document.body
                )}
            </div>
        )
    }

    return (
        <div>
            <div className="page-header">
                <h2>💳 Cashier</h2>
                <p>Tap items to add to the order</p>
            </div>

            <div className="cashier-layout">
                {/* Menu Grid */}
                <div className="menu-grid">
                    {menuItems.filter(i => i.is_available).map((item) => (
                        <div key={item.id} className="menu-card" onClick={() => addToOrder(item)} id={`menu-item-${item.id}`}>
                            <span className="menu-emoji">{item.image_emoji}</span>
                            <div className="menu-name">{item.name}</div>
                            <div className="menu-price">{formatRupiah(item.price)}</div>
                        </div>
                    ))}
                </div>

                {/* Order Panel */}
                <div className="order-panel">
                    <div className="order-header">
                        <h3>🛒 Current Order {order.length > 0 && <span style={{ fontWeight: 400, fontSize: '0.8rem', color: 'var(--text-muted)' }}>({order.reduce((s, o) => s + o.quantity, 0)} items)</span>}</h3>
                    </div>

                    {order.length === 0 ? (
                        <div className="order-empty">
                            <span className="empty-icon">🍰</span>
                            <span>Tap an item to start</span>
                        </div>
                    ) : (
                        <div className="order-items">
                            {order.map((item) => (
                                <div key={item.menu_item_id} className="order-item">
                                    <span style={{ fontSize: '1.3rem' }}>{item.emoji}</span>
                                    <div className="item-info">
                                        <div className="item-name">{item.name}</div>
                                        <div className="item-price">{formatRupiah(item.price)}</div>
                                    </div>
                                    <div className="item-qty">
                                        <button className="qty-btn" onClick={() => updateQty(item.menu_item_id, -1)}>−</button>
                                        <span className="qty-value">{item.quantity}</span>
                                        <button className="qty-btn" onClick={() => updateQty(item.menu_item_id, 1)}>+</button>
                                    </div>
                                    <div className="item-subtotal">{formatRupiah(item.price * item.quantity)}</div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="order-footer">
                        <div className="order-total">
                            <span className="total-label">Total</span>
                            <span className="total-value">{formatRupiah(total)}</span>
                        </div>
                        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                            <button
                                className="btn btn-secondary btn-block"
                                onClick={clearOrder}
                                disabled={order.length === 0}
                            >
                                Clear
                            </button>
                            <button
                                className="btn btn-success btn-block btn-lg"
                                onClick={() => setShowPayment(true)}
                                disabled={order.length === 0}
                                id="pay-button"
                            >
                                💵 Pay
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Payment Modal */}
            {showPayment && (
                <div className="modal-overlay" onClick={() => setShowPayment(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h3>💵 Payment</h3>
                        <div style={{ textAlign: 'center', marginBottom: 'var(--space-lg)' }}>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Amount</div>
                            <div style={{
                                fontFamily: 'var(--font-heading)',
                                fontSize: '2rem',
                                fontWeight: 800,
                                color: 'var(--accent-coral)',
                            }}>{formatRupiah(total)}</div>
                        </div>
                        <div className="form-group">
                            <label>Payment Amount</label>
                            <input
                                type="number"
                                value={paymentAmount}
                                onChange={(e) => setPaymentAmount(e.target.value)}
                                placeholder="Enter payment amount..."
                                autoFocus
                                id="payment-input"
                            />
                        </div>
                        <div className="payment-suggestions">
                            {suggestions.map((s) => (
                                <button
                                    key={s}
                                    className="payment-suggestion-btn"
                                    onClick={() => setPaymentAmount(String(s))}
                                >
                                    {formatRupiah(s)}
                                </button>
                            ))}
                        </div>
                        {paymentAmount && parseInt(paymentAmount) >= total && (
                            <div style={{
                                textAlign: 'center',
                                marginTop: 'var(--space-md)',
                                padding: 'var(--space-sm)',
                                background: 'var(--bg-secondary)',
                                borderRadius: 'var(--radius-md)',
                            }}>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Change: </span>
                                <span style={{ fontWeight: 700, color: 'var(--accent-green)' }}>
                                    {formatRupiah(parseInt(paymentAmount) - total)}
                                </span>
                            </div>
                        )}
                        <div className="form-actions">
                            <button className="btn btn-secondary btn-block" onClick={() => setShowPayment(false)}>
                                Cancel
                            </button>
                            <button
                                className="btn btn-success btn-block btn-lg"
                                onClick={handlePayment}
                                disabled={loading || !paymentAmount || parseInt(paymentAmount) < total}
                                id="confirm-payment"
                            >
                                {loading ? '⏳ Processing...' : '✅ Confirm Payment'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {toast && <div className="toast">{toast}</div>}
        </div>
    )
}
