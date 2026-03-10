const express = require('express');
const router = express.Router();
const { getOne, getAll, query } = require('../db');

// GET /api/menu — list all menu items
router.get('/', async (req, res) => {
    try {
        const items = await getAll('SELECT * FROM menu_items ORDER BY id ASC');
        res.json(items);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/menu/:id — get a single item
router.get('/:id', async (req, res) => {
    try {
        const item = await getOne('SELECT * FROM menu_items WHERE id = $1', [req.params.id]);
        if (!item) return res.status(404).json({ error: 'Item not found' });
        res.json(item);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/menu — add new item
router.post('/', async (req, res) => {
    try {
        const { name, price, category, image_emoji } = req.body;
        if (!name || !price) {
            return res.status(400).json({ error: 'Name and price are required' });
        }
        const result = await query(
            'INSERT INTO menu_items (name, price, category, image_emoji) VALUES ($1, $2, $3, $4) RETURNING *',
            [name, price, category || 'Snack', image_emoji || '🍽️']
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/menu/:id — edit item
router.put('/:id', async (req, res) => {
    try {
        const { name, price, category, image_emoji, is_available } = req.body;
        const existing = await getOne('SELECT * FROM menu_items WHERE id = $1', [req.params.id]);
        if (!existing) return res.status(404).json({ error: 'Item not found' });

        await query(
            `UPDATE menu_items 
             SET name = $1, price = $2, category = $3, image_emoji = $4, is_available = $5, updated_at = NOW()
             WHERE id = $6`,
            [
                name || existing.name,
                price ?? existing.price,
                category || existing.category,
                image_emoji || existing.image_emoji,
                is_available ?? existing.is_available,
                req.params.id,
            ]
        );

        const updated = await getOne('SELECT * FROM menu_items WHERE id = $1', [req.params.id]);
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/menu/:id — delete item
router.delete('/:id', async (req, res) => {
    try {
        const existing = await getOne('SELECT * FROM menu_items WHERE id = $1', [req.params.id]);
        if (!existing) return res.status(404).json({ error: 'Item not found' });
        await query('DELETE FROM menu_items WHERE id = $1', [req.params.id]);
        res.json({ message: 'Item deleted', id: req.params.id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
