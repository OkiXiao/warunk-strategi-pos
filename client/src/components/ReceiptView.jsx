function formatRupiah(num) {
    return 'Rp ' + num.toLocaleString('id-ID')
}

export default function ReceiptView({ transaction }) {
    if (!transaction) return null

    const t = transaction
    const date = new Date(t.created_at)

    return (
        <div className="receipt-container">
            <div className="receipt">
                <div className="receipt-header">
                    <h2>WARUNK STRATEGI</h2>
                    <p>🎲 Boardgame Café</p>
                    <p style={{ marginTop: '4px' }}>
                        {date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                        {' '}
                        {date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p style={{ fontSize: '0.6rem', marginTop: '2px' }}>#{t.id.slice(0, 8).toUpperCase()}</p>
                </div>

                <hr className="receipt-divider" />

                <div className="receipt-items">
                    <table>
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th style={{ textAlign: 'center' }}>Qty</th>
                                <th style={{ textAlign: 'right' }}>Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            {t.items.map((item, i) => (
                                <tr key={i}>
                                    <td>
                                        {item.menu_item_name}
                                        <br />
                                        <span style={{ fontSize: '0.65rem', color: '#999' }}>
                                            @ {formatRupiah(item.price)}
                                        </span>
                                    </td>
                                    <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                                    <td style={{ textAlign: 'right' }}>{formatRupiah(item.subtotal)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <hr className="receipt-divider" />

                <div className="receipt-totals">
                    <div className="receipt-row total">
                        <span>TOTAL</span>
                        <span>{formatRupiah(t.total)}</span>
                    </div>
                    <div className="receipt-row" style={{ marginTop: '4px' }}>
                        <span>Cash</span>
                        <span>{formatRupiah(t.payment_amount)}</span>
                    </div>
                    <div className="receipt-row">
                        <span>Change</span>
                        <span>{formatRupiah(t.change_amount)}</span>
                    </div>
                </div>

                <hr className="receipt-divider" />

                <div className="receipt-footer">
                    <p>Thank you for visiting!</p>
                    <p>🎲 WARUNK STRATEGI — See you again! 🎲</p>
                </div>
            </div>
        </div>
    )
}
