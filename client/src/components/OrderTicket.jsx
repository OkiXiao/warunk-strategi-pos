function formatRupiah(num) {
    return 'Rp ' + num.toLocaleString('id-ID')
}

export default function OrderTicket({ order, type = 'kitchen' }) {
    if (!order) return null

    const date = new Date(order.created_at)
    const isKitchen = type === 'kitchen'

    return (
        <div className="ticket-container">
            <div className="ticket" id={`ticket-${order.id}`}>
                <div className="ticket-header">
                    {isKitchen ? (
                        <>
                            <h2>🍳 ORDER DAPUR</h2>
                            <p>WARUNK STRATEGI</p>
                        </>
                    ) : (
                        <>
                            <h2>WARUNK STRATEGI</h2>
                            <p>🎲 Boardgame Café</p>
                        </>
                    )}
                </div>

                <hr className="ticket-divider" />

                <div className="ticket-info">
                    <div className="ticket-row">
                        <span>Meja</span>
                        <span className="ticket-value-bold">#{order.table_number}</span>
                    </div>
                    <div className="ticket-row">
                        <span>Nama</span>
                        <span>{order.customer_name || 'Guest'}</span>
                    </div>
                    <div className="ticket-row">
                        <span>Waktu</span>
                        <span>
                            {date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}
                            {' '}
                            {date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>
                    <div className="ticket-row">
                        <span>Order</span>
                        <span>#{order.id.slice(0, 8).toUpperCase()}</span>
                    </div>
                </div>

                <hr className="ticket-divider" />

                <div className="ticket-items">
                    <table>
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th style={{ textAlign: 'center' }}>Qty</th>
                                {!isKitchen && <th style={{ textAlign: 'right' }}>Subtotal</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {order.items.map((item, i) => (
                                <tr key={i}>
                                    <td>
                                        {isKitchen ? (
                                            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{item.menu_item_name}</span>
                                        ) : (
                                            <>
                                                {item.menu_item_name}
                                                <br />
                                                <span style={{ fontSize: '0.65rem', color: '#999' }}>
                                                    @ {formatRupiah(item.price)}
                                                </span>
                                            </>
                                        )}
                                    </td>
                                    <td style={{ textAlign: 'center', fontWeight: 700, fontSize: isKitchen ? '1.1rem' : '0.8rem' }}>
                                        {isKitchen ? `x${item.quantity}` : item.quantity}
                                    </td>
                                    {!isKitchen && <td style={{ textAlign: 'right' }}>{formatRupiah(item.subtotal)}</td>}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {order.notes && (
                    <>
                        <hr className="ticket-divider" />
                        <div className="ticket-notes">
                            <strong>📝 Catatan:</strong>
                            <p>{order.notes}</p>
                        </div>
                    </>
                )}

                {!isKitchen && (
                    <>
                        <hr className="ticket-divider" />
                        <div className="ticket-totals">
                            <div className="ticket-row ticket-total-row">
                                <span>TOTAL</span>
                                <span>{formatRupiah(order.total)}</span>
                            </div>
                        </div>
                    </>
                )}

                <hr className="ticket-divider" />

                <div className="ticket-footer">
                    {isKitchen ? (
                        <p>⏰ Segera siapkan pesanan ini!</p>
                    ) : (
                        <>
                            <p>Terima kasih sudah berkunjung!</p>
                            <p>🎲 WARUNK STRATEGI 🎲</p>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
