const express = require('express');
const router = express.Router();
const { getOne, getAll } = require('../db');

// GET /api/reports/daily — daily summary
router.get('/daily', async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];

    const revenue = await getOne(`
            SELECT 
                COALESCE(SUM(total), 0) as total_revenue,
                COUNT(*) as total_transactions
            FROM transactions 
            WHERE created_at::date = $1
        `, [date]);

    const itemsSold = await getOne(`
            SELECT 
                COALESCE(SUM(ti.quantity), 0) as total_items_sold
            FROM transaction_items ti
            JOIN transactions t ON ti.transaction_id = t.id
            WHERE t.created_at::date = $1
        `, [date]);

    const topItems = await getAll(`
            SELECT 
                ti.menu_item_name,
                SUM(ti.quantity) as total_qty,
                SUM(ti.subtotal) as total_sales
            FROM transaction_items ti
            JOIN transactions t ON ti.transaction_id = t.id
            WHERE t.created_at::date = $1
            GROUP BY ti.menu_item_name
            ORDER BY total_qty DESC
            LIMIT 10
        `, [date]);

    const recentTransactions = await getAll(`
            SELECT * FROM transactions 
            WHERE created_at::date = $1
            ORDER BY created_at DESC
            LIMIT 10
        `, [date]);

    const result = [];
    for (const t of recentTransactions) {
      const items = await getAll('SELECT * FROM transaction_items WHERE transaction_id = $1', [t.id]);
      result.push({ ...t, items });
    }

    res.json({
      date,
      total_revenue: parseInt(revenue.total_revenue),
      total_transactions: parseInt(revenue.total_transactions),
      total_items_sold: parseInt(itemsSold.total_items_sold),
      top_items: topItems,
      recent_transactions: result,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
