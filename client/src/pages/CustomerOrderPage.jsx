import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { fetchMenu, createOrder } from '../api'

function formatRupiah(num) {
    return 'Rp ' + num.toLocaleString('id-ID')
}

export default function CustomerOrderPage() {
    const [searchParams] = useSearchParams()
    const table = searchParams.get('table') || '1'
    const [menuItems, setMenuItems] = useState([])
    const [cart, setCart] = useState([])
    const [customerName, setCustomerName] = useState('')
    const [notes, setNotes] = useState('')
    const [submitted, setSubmitted] = useState(false)
    const [orderResult, setOrderResult] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    useEffect(() => {
        fetchMenu()
            .then(items => setMenuItems(items.filter(i => i.is_available)))
            .catch(err => setError('Gagal memuat menu'))
    }, [])

    const addToCart = (item) => {
        setCart(prev => {
            const existing = prev.find(c => c.menu_item_id === item.id)
            if (existing) {
                return prev.map(c =>
                    c.menu_item_id === item.id ? { ...c, quantity: c.quantity + 1 } : c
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
        setCart(prev =>
            prev
                .map(c => c.menu_item_id === menuItemId ? { ...c, quantity: c.quantity + delta } : c)
                .filter(c => c.quantity > 0)
        )
    }

    const total = cart.reduce((sum, c) => sum + c.price * c.quantity, 0)

    const handleSubmit = async () => {
        if (cart.length === 0) return
        setLoading(true)
        try {
            const result = await createOrder({
                table_number: table,
                customer_name: customerName || 'Guest',
                items: cart.map(c => ({ menu_item_id: c.menu_item_id, quantity: c.quantity })),
                notes,
            })
            setOrderResult(result)
            setSubmitted(true)
        } catch (err) {
            setError('Gagal mengirim pesanan. Silakan coba lagi.')
        }
        setLoading(false)
    }

    // ===== SUCCESS STATE =====
    if (submitted && orderResult) {
        return (
            <div className="customer-page">
                <div className="customer-container">
                    <div className="customer-success">
                        <div className="success-icon">🎉</div>
                        <h2>Pesanan Terkirim!</h2>
                        <p className="success-subtitle">Pesanan kamu sedang diproses</p>

                        <div className="success-details">
                            <div className="success-row">
                                <span>Meja</span>
                                <span className="success-value">#{table}</span>
                            </div>
                            <div className="success-row">
                                <span>Nama</span>
                                <span className="success-value">{orderResult.customer_name}</span>
                            </div>
                            <div className="success-row">
                                <span>Total</span>
                                <span className="success-value highlight">{formatRupiah(orderResult.total)}</span>
                            </div>
                            <div className="success-row">
                                <span>Order ID</span>
                                <span className="success-value">#{orderResult.id.slice(0, 8).toUpperCase()}</span>
                            </div>
                        </div>

                        <div className="success-items">
                            <h4>Item Pesanan:</h4>
                            {orderResult.items.map((item, i) => (
                                <div key={i} className="success-item">
                                    <span>{item.menu_item_name} x{item.quantity}</span>
                                    <span>{formatRupiah(item.subtotal)}</span>
                                </div>
                            ))}
                        </div>

                        <button className="btn btn-primary btn-lg btn-block" onClick={() => {
                            setSubmitted(false);
                            setOrderResult(null);
                            setCart([]);
                            setNotes('');
                        }}>
                            🔄 Pesan Lagi
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    // ===== ORDER STATE =====
    return (
        <div className="customer-page">
            <div className="customer-container">
                {/* Header */}
                <div className="customer-header">
                    <h1>🎲 WARUNK STRATEGI</h1>
                    <p>Boardgame Café</p>
                    <div className="table-badge">Meja #{table}</div>
                </div>

                {error && (
                    <div style={{
                        background: 'rgba(217, 83, 79, 0.1)',
                        color: 'var(--accent-red)',
                        padding: 'var(--space-md)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: 'var(--space-md)',
                        textAlign: 'center',
                        fontSize: '0.85rem',
                    }}>{error}</div>
                )}

                {/* Menu */}
                <h3 className="customer-section-title">📋 Menu</h3>
                <div className="customer-menu-grid">
                    {menuItems.map(item => {
                        const inCart = cart.find(c => c.menu_item_id === item.id)
                        return (
                            <div
                                key={item.id}
                                className={`customer-menu-card ${inCart ? 'in-cart' : ''}`}
                                onClick={() => addToCart(item)}
                            >
                                <span className="customer-menu-emoji">{item.image_emoji}</span>
                                <div className="customer-menu-name">{item.name}</div>
                                <div className="customer-menu-price">{formatRupiah(item.price)}</div>
                                {inCart && <div className="customer-menu-qty">{inCart.quantity}</div>}
                            </div>
                        )
                    })}
                </div>

                {/* Cart */}
                {cart.length > 0 && (
                    <div className="customer-cart">
                        <h3 className="customer-section-title">🛒 Pesanan Kamu</h3>

                        {cart.map(item => (
                            <div key={item.menu_item_id} className="customer-cart-item">
                                <span style={{ fontSize: '1.2rem' }}>{item.emoji}</span>
                                <div className="customer-cart-info">
                                    <div className="customer-cart-name">{item.name}</div>
                                    <div className="customer-cart-price">{formatRupiah(item.price)}</div>
                                </div>
                                <div className="item-qty">
                                    <button className="qty-btn" onClick={(e) => { e.stopPropagation(); updateQty(item.menu_item_id, -1) }}>−</button>
                                    <span className="qty-value">{item.quantity}</span>
                                    <button className="qty-btn" onClick={(e) => { e.stopPropagation(); updateQty(item.menu_item_id, 1) }}>+</button>
                                </div>
                                <div style={{ fontWeight: 700, color: 'var(--accent-coral)', minWidth: 80, textAlign: 'right', fontSize: '0.85rem' }}>
                                    {formatRupiah(item.price * item.quantity)}
                                </div>
                            </div>
                        ))}

                        <div className="form-group" style={{ marginTop: 'var(--space-md)' }}>
                            <label>Nama (opsional)</label>
                            <input
                                type="text"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                placeholder="Siapa namamu?"
                            />
                        </div>

                        <div className="form-group">
                            <label>Catatan (opsional)</label>
                            <input
                                type="text"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Contoh: tidak pedas, extra keju..."
                            />
                        </div>

                        <div className="customer-cart-total">
                            <span>Total</span>
                            <span className="customer-total-value">{formatRupiah(total)}</span>
                        </div>

                        <button
                            className="btn btn-success btn-lg btn-block"
                            onClick={handleSubmit}
                            disabled={loading}
                            id="submit-order"
                        >
                            {loading ? '⏳ Mengirim...' : '📤 Kirim Pesanan'}
                        </button>
                    </div>
                )}

                <div className="customer-footer">
                    <p>Pembayaran dilakukan di kasir setelah selesai bermain 🎲</p>
                </div>
            </div>
        </div>
    )
}
