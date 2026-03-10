const API_BASE = '/api';

export async function fetchMenu() {
    const res = await fetch(`${API_BASE}/menu`);
    if (!res.ok) throw new Error('Failed to fetch menu');
    return res.json();
}

export async function addMenuItem(item) {
    const res = await fetch(`${API_BASE}/menu`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
    });
    if (!res.ok) throw new Error('Failed to add item');
    return res.json();
}

export async function updateMenuItem(id, item) {
    const res = await fetch(`${API_BASE}/menu/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
    });
    if (!res.ok) throw new Error('Failed to update item');
    return res.json();
}

export async function deleteMenuItem(id) {
    const res = await fetch(`${API_BASE}/menu/${id}`, {
        method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete item');
    return res.json();
}

export async function createTransaction(data) {
    const res = await fetch(`${API_BASE}/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create transaction');
    return res.json();
}

export async function getTransaction(id) {
    const res = await fetch(`${API_BASE}/transactions/${id}`);
    if (!res.ok) throw new Error('Failed to fetch transaction');
    return res.json();
}

export async function getDailyReport(date) {
    const params = date ? `?date=${date}` : '';
    const res = await fetch(`${API_BASE}/reports/daily${params}`);
    if (!res.ok) throw new Error('Failed to fetch report');
    return res.json();
}

// ===== Orders (QR Code) =====

export async function createOrder(data) {
    const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create order');
    return res.json();
}

export async function fetchOrders(status) {
    const params = status ? `?status=${status}` : '';
    const res = await fetch(`${API_BASE}/orders${params}`);
    if (!res.ok) throw new Error('Failed to fetch orders');
    return res.json();
}

export async function getOrder(id) {
    const res = await fetch(`${API_BASE}/orders/${id}`);
    if (!res.ok) throw new Error('Failed to fetch order');
    return res.json();
}

export async function updateOrderStatus(id, status) {
    const res = await fetch(`${API_BASE}/orders/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Failed to update order status');
    return res.json();
}

export async function getActiveOrderCount() {
    const res = await fetch(`${API_BASE}/orders/active/count`);
    if (!res.ok) throw new Error('Failed to fetch active order count');
    return res.json();
}
