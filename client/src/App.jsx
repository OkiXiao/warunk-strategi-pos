import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import CashierPage from './pages/CashierPage'
import MenuPage from './pages/MenuPage'
import DashboardPage from './pages/DashboardPage'
import OrdersPage from './pages/OrdersPage'
import QRPage from './pages/QRPage'
import CustomerOrderPage from './pages/CustomerOrderPage'
import InstallPrompt from './components/InstallPrompt'
import { getActiveOrderCount } from './api'

function SidebarLayout() {
    const [orderCount, setOrderCount] = useState(0)
    const location = useLocation()

    useEffect(() => {
        const load = () => {
            getActiveOrderCount().then(r => setOrderCount(r.count)).catch(() => { })
        }
        load()
        const interval = setInterval(load, 5000)
        return () => clearInterval(interval)
    }, [])

    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <h1>🎲 WARUNK STRATEGI</h1>
                    <p>Boardgame Café</p>
                </div>
                <nav className="sidebar-nav">
                    <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
                        <span className="nav-icon">💳</span>
                        Cashier
                    </NavLink>
                    <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                        <span className="nav-icon">📬</span>
                        Orders
                        {orderCount > 0 && <span className="badge">{orderCount}</span>}
                    </NavLink>
                    <NavLink to="/menu" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                        <span className="nav-icon">📋</span>
                        Menu
                    </NavLink>
                    <NavLink to="/qr" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                        <span className="nav-icon">📱</span>
                        QR Codes
                    </NavLink>
                    <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                        <span className="nav-icon">📊</span>
                        Dashboard
                    </NavLink>
                </nav>
                <div style={{ padding: '0 var(--space-lg)', marginTop: 'auto' }}>
                    <div style={{
                        padding: 'var(--space-md)',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-secondary)',
                        textAlign: 'center',
                        fontSize: '0.7rem',
                        color: 'var(--text-muted)',
                    }}>
                        WARUNK STRATEGI POS v2.0
                    </div>
                </div>
            </aside>
            <main className="main-content">
                <Routes>
                    <Route path="/" element={<CashierPage />} />
                    <Route path="/orders" element={<OrdersPage />} />
                    <Route path="/menu" element={<MenuPage />} />
                    <Route path="/qr" element={<QRPage />} />
                    <Route path="/dashboard" element={<DashboardPage />} />
                </Routes>
            </main>
        </div>
    )
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Customer order page — no sidebar, separate layout */}
                <Route path="/order" element={<CustomerOrderPage />} />
                {/* Admin/Cashier layout with sidebar */}
                <Route path="/*" element={<SidebarLayout />} />
            </Routes>
            <InstallPrompt />
        </BrowserRouter>
    )
}

export default App
