const express = require('express');
const router = express.Router();
const { getOne, getAll, query, pool } = require('../db');
const { v4: uuidv4 } = require('uuid');

// POST /api/transactions — create transaction
router.post('/', async (req, res) => {
    const client = await pool.connect();
    try {
        const { items, payment_amount, payment_method } = req.body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: 'Items array is required' });
        }

        // Calculate total
        let total = 0;
        const resolvedItems = [];
        for (const item of items) {
            const menuItem = await getOne('SELECT * FROM menu_items WHERE id = $1', [item.menu_item_id]);
            if (!menuItem) {
                return res.status(400).json({ error: `Menu item ${item.menu_item_id} not found` });
            }
            const subtotal = menuItem.price * item.quantity;
            total += subtotal;
            resolvedItems.push({
                menu_item_id: menuItem.id,
                menu_item_name: menuItem.name,
                price: menuItem.price,
                quantity: item.quantity,
                subtotal,
            });
        }

        if (!payment_amount || payment_amount < total) {
            return res.status(400).json({ error: 'Insufficient payment amount' });
        }

        const id = uuidv4();
        const change_amount = payment_amount - total;

        // Transaction block
        await client.query('BEGIN');

        await client.query(
            'INSERT INTO transactions (id, total, payment_amount, change_amount, payment_method) VALUES ($1, $2, $3, $4, $5)',
            [id, total, payment_amount, change_amount, payment_method || 'cash']
        );

        for (const item of resolvedItems) {
            await client.query(
                'INSERT INTO transaction_items (transaction_id, menu_item_id, menu_item_name, price, quantity, subtotal) VALUES ($1, $2, $3, $4, $5, $6)',
                [id, item.menu_item_id, item.menu_item_name, item.price, item.quantity, item.subtotal]
            );
        }

        await client.query('COMMIT');

        // Return full transaction
        const transaction = await getOne('SELECT * FROM transactions WHERE id = $1', [id]);
        const transactionItems = await getAll('SELECT * FROM transaction_items WHERE transaction_id = $1', [id]);

        res.status(201).json({ ...transaction, items: transactionItems });
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(500).json({ error: err.message });
    } finally {
        client.release();
    }
});

// GET /api/transactions — list recent transactions
router.get('/', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const transactions = await getAll(
            'SELECT * FROM transactions ORDER BY created_at DESC LIMIT $1',
            [limit]
        );

        const result = [];
        for (const t of transactions) {
            const items = await getAll('SELECT * FROM transaction_items WHERE transaction_id = $1', [t.id]);
            result.push({ ...t, items });
        }

        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/transactions/:id — get single transaction (receipt)
router.get('/:id', async (req, res) => {
    try {
        const transaction = await getOne('SELECT * FROM transactions WHERE id = $1', [req.params.id]);
        if (!transaction) return res.status(404).json({ error: 'Transaction not found' });

        const items = await getAll('SELECT * FROM transaction_items WHERE transaction_id = $1', [req.params.id]);
        res.json({ ...transaction, items });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
