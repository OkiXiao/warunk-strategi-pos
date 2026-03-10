import { useState, useEffect } from 'react'
import { fetchMenu, addMenuItem, updateMenuItem, deleteMenuItem } from '../api'

function formatRupiah(num) {
    return 'Rp ' + num.toLocaleString('id-ID')
}

export default function MenuPage() {
    const [items, setItems] = useState([])
    const [showModal, setShowModal] = useState(false)
    const [editItem, setEditItem] = useState(null)
    const [form, setForm] = useState({ name: '', price: '', category: 'Snack', image_emoji: '🍽️' })
    const [toast, setToast] = useState(null)

    const loadItems = () => {
        fetchMenu().then(setItems).catch(console.error)
    }

    useEffect(() => { loadItems() }, [])

    const showToast = (msg) => {
        setToast(msg)
        setTimeout(() => setToast(null), 2500)
    }

    const openAdd = () => {
        setEditItem(null)
        setForm({ name: '', price: '', category: 'Snack', image_emoji: '🍽️' })
        setShowModal(true)
    }

    const openEdit = (item) => {
        setEditItem(item)
        setForm({
            name: item.name,
            price: String(item.price),
            category: item.category,
            image_emoji: item.image_emoji,
        })
        setShowModal(true)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            if (editItem) {
                await updateMenuItem(editItem.id, { ...form, price: parseInt(form.price) })
                showToast('✅ Item updated!')
            } else {
                await addMenuItem({ ...form, price: parseInt(form.price) })
                showToast('✅ Item added!')
            }
            setShowModal(false)
            loadItems()
        } catch (err) {
            showToast('❌ Failed to save item')
        }
    }

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete "${name}"?`)) return
        try {
            await deleteMenuItem(id)
            showToast('🗑️ Item deleted')
            loadItems()
        } catch (err) {
            showToast('❌ Failed to delete')
        }
    }

    const emojiOptions = ['🍽️', '🧇', '🐟', '🪙', '🧀', '🍡', '🍞', '🥐', '🍩', '🧁', '☕', '🍵', '🥤', '🍰', '🎂', '🍪']

    return (
        <div>
            <div className="page-header">
                <div className="menu-management-header">
                    <div>
                        <h2>📋 Menu Management</h2>
                        <p>Add, edit, or remove menu items</p>
                    </div>
                    <button className="btn btn-primary" onClick={openAdd} id="add-item-btn">
                        ➕ Add Item
                    </button>
                </div>
            </div>

            <div className="card">
                <table className="menu-table">
                    <thead>
                        <tr>
                            <th style={{ width: '50px' }}></th>
                            <th>Name</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Status</th>
                            <th style={{ width: '140px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item) => (
                            <tr key={item.id}>
                                <td style={{ fontSize: '1.5rem' }}>{item.image_emoji}</td>
                                <td style={{ fontWeight: 600 }}>{item.name}</td>
                                <td>
                                    <span style={{
                                        padding: '2px 10px',
                                        borderRadius: 'var(--radius-full)',
                                        background: 'var(--accent-blush)',
                                        fontSize: '0.75rem',
                                        fontWeight: 600,
                                        color: 'var(--accent-brown)',
                                    }}>
                                        {item.category}
                                    </span>
                                </td>
                                <td style={{ fontWeight: 600, color: 'var(--accent-coral)' }}>{formatRupiah(item.price)}</td>
                                <td>
                                    <span style={{
                                        padding: '2px 10px',
                                        borderRadius: 'var(--radius-full)',
                                        background: item.is_available ? 'rgba(107, 170, 117, 0.15)' : 'rgba(217, 83, 79, 0.15)',
                                        fontSize: '0.75rem',
                                        fontWeight: 600,
                                        color: item.is_available ? 'var(--accent-green)' : 'var(--accent-red)',
                                    }}>
                                        {item.is_available ? 'Available' : 'Unavailable'}
                                    </span>
                                </td>
                                <td>
                                    <div className="actions">
                                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(item)}>✏️ Edit</button>
                                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id, item.name)}>🗑️</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {items.length === 0 && (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: 'var(--space-2xl)', color: 'var(--text-muted)' }}>
                                    No menu items yet. Click "Add Item" to get started!
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h3>{editItem ? '✏️ Edit Item' : '➕ Add New Item'}</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Item Name</label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    placeholder="e.g. Matcha Latte"
                                    required
                                    id="item-name-input"
                                />
                            </div>
                            <div className="form-group">
                                <label>Price (IDR)</label>
                                <input
                                    type="number"
                                    value={form.price}
                                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                                    placeholder="e.g. 25000"
                                    required
                                    id="item-price-input"
                                />
                            </div>
                            <div className="form-group">
                                <label>Category</label>
                                <select
                                    value={form.category}
                                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                                    id="item-category-select"
                                >
                                    <option value="Snack">Snack</option>
                                    <option value="Bread">Bread</option>
                                    <option value="Drink">Drink</option>
                                    <option value="Dessert">Dessert</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Icon</label>
                                <div style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 'var(--space-sm)',
                                    marginTop: 'var(--space-xs)',
                                }}>
                                    {emojiOptions.map((emoji) => (
                                        <button
                                            key={emoji}
                                            type="button"
                                            onClick={() => setForm({ ...form, image_emoji: emoji })}
                                            style={{
                                                fontSize: '1.5rem',
                                                padding: 'var(--space-xs)',
                                                borderRadius: 'var(--radius-sm)',
                                                border: form.image_emoji === emoji ? '2px solid var(--accent-coral)' : '2px solid transparent',
                                                background: form.image_emoji === emoji ? 'var(--accent-blush)' : 'transparent',
                                                cursor: 'pointer',
                                                transition: 'all var(--transition-fast)',
                                            }}
                                        >
                                            {emoji}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="form-actions">
                                <button type="button" className="btn btn-secondary btn-block" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary btn-block" id="save-item-btn">
                                    {editItem ? '💾 Save Changes' : '➕ Add Item'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {toast && <div className="toast">{toast}</div>}
        </div>
    )
}
