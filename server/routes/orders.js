const express = require('express');
const router = express.Router();
const { getOne, getAll, query, pool } = require('../db');
const { v4: uuidv4 } = require('uuid');

// GET /api/orders/active/count — count pending orders (for badge)
// IMPORTANT: this must be BEFORE /:id route to avoid conflict
router.get('/active/count', async (req, res) => {
    try {
        const result = await getOne(
            "SELECT COUNT(*) as count FROM orders WHERE status IN ('pending', 'confirmed', 'preparing')"
        );
        res.json({ count: parseInt(result.count) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/orders — customer creates an order (from QR scan)
router.post('/', async (req, res) => {
    const client = await pool.connect();
    try {
        const { table_number, customer_name, items, notes } = req.body;

        if (!table_number) {
            return res.status(400).json({ error: 'Table number is required' });
        }
        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: 'Items array is required' });
        }

        // Resolve items and calculate total
        let total = 0;
        const resolvedItems = [];
        for (const item of items) {
            const menuItem = await getOne('SELECT * FROM menu_items WHERE id = $1 AND is_available = 1', [item.menu_item_id]);
            if (!menuItem) {
                return res.status(400).json({ error: `Menu item ${item.menu_item_id} not found or unavailable` });
            }
            const subtotal = menuItem.price * item.quantity;
            total += subtotal;
            resolvedItems.push({
                menu_item_id: menuItem.id,
                menu_item_name: menuItem.name,
                price: menuItem.price,
                quantity: item.quantity,
                subtotal,
                notes: item.notes || '',
            });
        }

        const id = uuidv4();

        await client.query('BEGIN');

        await client.query(
            'INSERT INTO orders (id, table_number, customer_name, total, notes) VALUES ($1, $2, $3, $4, $5)',
            [id, table_number, customer_name || 'Guest', total, notes || '']
        );

        for (const item of resolvedItems) {
            await client.query(
                'INSERT INTO order_items (order_id, menu_item_id, menu_item_name, price, quantity, subtotal, notes) VALUES ($1, $2, $3, $4, $5, $6, $7)',
                [id, item.menu_item_id, item.menu_item_name, item.price, item.quantity, item.subtotal, item.notes]
            );
        }

        await client.query('COMMIT');

        const order = await getOne('SELECT * FROM orders WHERE id = $1', [id]);
        const orderItems = await getAll('SELECT * FROM order_items WHERE order_id = $1', [id]);

        res.status(201).json({ ...order, items: orderItems });
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(500).json({ error: err.message });
    } finally {
        client.release();
    }
});

// GET /api/orders — list orders (for cashier)
router.get('/', async (req, res) => {
    try {
        const status = req.query.status;
        let queryText = 'SELECT * FROM orders';
        const params = [];

        if (status) {
            queryText += ' WHERE status = $1';
            params.push(status);
        }

        queryText += ' ORDER BY created_at DESC';

        const orders = await getAll(queryText, params);
        const result = [];
        for (const o of orders) {
            const items = await getAll('SELECT * FROM order_items WHERE order_id = $1', [o.id]);
            result.push({ ...o, items });
        }

        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/orders/:id — get single order
router.get('/:id', async (req, res) => {
    try {
        const order = await getOne('SELECT * FROM orders WHERE id = $1', [req.params.id]);
        if (!order) return res.status(404).json({ error: 'Order not found' });

        const items = await getAll('SELECT * FROM order_items WHERE order_id = $1', [req.params.id]);
        res.json({ ...order, items });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PATCH /api/orders/:id/status — update order status (cashier)
router.patch('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'confirmed', 'preparing', 'completed', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const order = await getOne('SELECT * FROM orders WHERE id = $1', [req.params.id]);
        if (!order) return res.status(404).json({ error: 'Order not found' });

        await query('UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2', [status, req.params.id]);

        const updated = await getOne('SELECT * FROM orders WHERE id = $1', [req.params.id]);
        const items = await getAll('SELECT * FROM order_items WHERE order_id = $1', [req.params.id]);
        res.json({ ...updated, items });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
