import { useState, useEffect } from 'react'
import { getDailyReport } from '../api'

function formatRupiah(num) {
    return 'Rp ' + num.toLocaleString('id-ID')
}

export default function DashboardPage() {
    const [report, setReport] = useState(null)
    const [date, setDate] = useState(new Date().toISOString().split('T')[0])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        setLoading(true)
        getDailyReport(date)
            .then(setReport)
            .catch(console.error)
            .finally(() => setLoading(false))
    }, [date])

    if (loading) {
        return (
            <div>
                <div className="page-header">
                    <h2>📊 Dashboard</h2>
                    <p>Loading report...</p>
                </div>
            </div>
        )
    }

    if (!report) {
        return (
            <div>
                <div className="page-header">
                    <h2>📊 Dashboard</h2>
                    <p>Failed to load report</p>
                </div>
            </div>
        )
    }

    return (
        <div>
            <div className="page-header">
                <div className="menu-management-header">
                    <div>
                        <h2>📊 Dashboard</h2>
                        <p>Daily sales summary for {new Date(date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="btn btn-secondary"
                        style={{ padding: 'var(--space-sm) var(--space-md)', fontFamily: 'var(--font-body)' }}
                        id="date-picker"
                    />
                </div>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">💰</div>
                    <div className="stat-value">{formatRupiah(report.total_revenue)}</div>
                    <div className="stat-label">Total Revenue</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">🧾</div>
                    <div className="stat-value">{report.total_transactions}</div>
                    <div className="stat-label">Transactions</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">📦</div>
                    <div className="stat-value">{report.total_items_sold}</div>
                    <div className="stat-label">Items Sold</div>
                </div>
            </div>

            {/* Dashboard Grid */}
            <div className="dashboard-grid">
                {/* Top Selling Items */}
                <div className="card">
                    <h3 style={{ marginBottom: 'var(--space-md)', fontSize: '1rem' }}>🏆 Top Selling Items</h3>
                    {report.top_items.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 'var(--space-xl)' }}>
                            No sales today yet
                        </p>
                    ) : (
                        <ul className="top-items-list">
                            {report.top_items.map((item, i) => (
                                <li key={item.menu_item_name}>
                                    <span className="top-item-rank">{i + 1}</span>
                                    <div className="top-item-info">
                                        <div className="top-item-name">{item.menu_item_name}</div>
                                        <div className="top-item-qty">{item.total_qty} sold</div>
                                    </div>
                                    <span className="top-item-revenue">{formatRupiah(item.total_sales)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Recent Transactions */}
                <div className="card">
                    <h3 style={{ marginBottom: 'var(--space-md)', fontSize: '1rem' }}>🕐 Recent Transactions</h3>
                    {report.recent_transactions.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 'var(--space-xl)' }}>
                            No transactions today
                        </p>
                    ) : (
                        <ul className="recent-tx-list">
                            {report.recent_transactions.map((tx) => (
                                <li key={tx.id}>
                                    <div>
                                        <div className="tx-time">
                                            {new Date(tx.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                        <div className="tx-items-count">
                                            {tx.items ? tx.items.reduce((s, i) => s + i.quantity, 0) : '?'} items
                                        </div>
                                    </div>
                                    <span className="tx-total">{formatRupiah(tx.total)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    )
}
