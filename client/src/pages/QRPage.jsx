import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'

export default function QRPage() {
    const [tableCount, setTableCount] = useState(10)
    const [baseUrl, setBaseUrl] = useState(window.location.origin)

    const tables = Array.from({ length: tableCount }, (_, i) => i + 1)

    const getOrderUrl = (tableNum) => `${baseUrl}/order?table=${tableNum}`

    const handlePrintAll = () => {
        window.print()
    }

    return (
        <div>
            <div className="page-header">
                <div className="menu-management-header">
                    <div>
                        <h2>📱 QR Code Pemesanan</h2>
                        <p>Cetak QR code untuk setiap meja agar pelanggan bisa memesan langsung</p>
                    </div>
                    <button className="btn btn-primary" onClick={handlePrintAll}>
                        🖨️ Print Semua
                    </button>
                </div>
            </div>

            {/* Settings */}
            <div className="card" style={{ marginBottom: 'var(--space-xl)' }}>
                <div style={{ display: 'flex', gap: 'var(--space-xl)', alignItems: 'flex-end' }}>
                    <div className="form-group" style={{ margin: 0, flex: 1 }}>
                        <label>Jumlah Meja</label>
                        <input
                            type="number"
                            value={tableCount}
                            onChange={(e) => setTableCount(Math.max(1, parseInt(e.target.value) || 1))}
                            min="1"
                            max="50"
                            style={{ maxWidth: 120 }}
                        />
                    </div>
                    <div className="form-group" style={{ margin: 0, flex: 3 }}>
                        <label>Base URL (ubah jika di-deploy)</label>
                        <input
                            type="text"
                            value={baseUrl}
                            onChange={(e) => setBaseUrl(e.target.value)}
                            placeholder="https://your-domain.com"
                        />
                    </div>
                </div>
            </div>

            {/* QR Grid */}
            <div className="qr-grid">
                {tables.map(num => (
                    <div key={num} className="qr-card">
                        <div className="qr-code-wrapper">
                            <QRCodeSVG
                                value={getOrderUrl(num)}
                                size={160}
                                bgColor="#FFFFFF"
                                fgColor="#2D1B0E"
                                level="M"
                                includeMargin={true}
                            />
                        </div>
                        <div className="qr-label">
                            <div className="qr-cafe-name">🎲 WARUNK STRATEGI</div>
                            <div className="qr-table-num">Meja #{num}</div>
                            <div className="qr-instruction">Scan untuk pesan</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
