const { Pool } = require('pg');

// Use DATABASE_URL from environment (Neon connection string)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false,
});

// Helper: run a query
async function query(text, params) {
  const res = await pool.query(text, params);
  return res;
}

// Helper: get single row
async function getOne(text, params) {
  const res = await pool.query(text, params);
  return res.rows[0] || null;
}

// Helper: get multiple rows
async function getAll(text, params) {
  const res = await pool.query(text, params);
  return res.rows;
}

// Initialize database tables + seed
async function initDB() {
  await pool.query(`
        CREATE TABLE IF NOT EXISTS menu_items (
            id SERIAL PRIMARY KEY,
            name TEXT NOT NULL,
            price INTEGER NOT NULL,
            category TEXT DEFAULT 'Snack',
            image_emoji TEXT DEFAULT '🍽️',
            is_available INTEGER DEFAULT 1,
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS transactions (
            id TEXT PRIMARY KEY,
            total INTEGER NOT NULL,
            payment_amount INTEGER NOT NULL,
            change_amount INTEGER NOT NULL,
            payment_method TEXT DEFAULT 'cash',
            table_number TEXT,
            order_id TEXT,
            created_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS transaction_items (
            id SERIAL PRIMARY KEY,
            transaction_id TEXT NOT NULL REFERENCES transactions(id),
            menu_item_id INTEGER NOT NULL REFERENCES menu_items(id),
            menu_item_name TEXT NOT NULL,
            price INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            subtotal INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            table_number TEXT NOT NULL,
            customer_name TEXT DEFAULT 'Guest',
            status TEXT DEFAULT 'pending',
            total INTEGER NOT NULL DEFAULT 0,
            notes TEXT DEFAULT '',
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS order_items (
            id SERIAL PRIMARY KEY,
            order_id TEXT NOT NULL REFERENCES orders(id),
            menu_item_id INTEGER NOT NULL REFERENCES menu_items(id),
            menu_item_name TEXT NOT NULL,
            price INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            subtotal INTEGER NOT NULL,
            notes TEXT DEFAULT ''
        );
    `);

  // Seed menu items if table is empty
  const count = await getOne('SELECT COUNT(*) as count FROM menu_items');
  if (parseInt(count.count) === 0) {
    const seedItems = [
      ['Waffles', 25000, 'Snack', '🧇'],
      ['Taiyaki', 20000, 'Snack', '🐟'],
      ['Kue Coin', 15000, 'Snack', '🪙'],
      ['Potato Cheese Bread', 18000, 'Bread', '🧀'],
      ['Cilok Goreng', 12000, 'Snack', '🍡'],
    ];

    for (const [name, price, category, emoji] of seedItems) {
      await pool.query(
        'INSERT INTO menu_items (name, price, category, image_emoji) VALUES ($1, $2, $3, $4)',
        [name, price, category, emoji]
      );
    }
    console.log('✅ Database seeded with 5 menu items');
  }

  console.log('✅ Database tables ready');
}

module.exports = { query, getOne, getAll, pool, initDB };
