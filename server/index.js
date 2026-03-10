const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDB } = require('./db');
const menuRoutes = require('./routes/menu');
const transactionRoutes = require('./routes/transactions');
const reportRoutes = require('./routes/reports');
const orderRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/menu', menuRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/orders', orderRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', name: 'WARUNK STRATEGI POS API' });
});

// Serve built React frontend in production
const clientDist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));

// All non-API routes → React app (SPA fallback)
app.get('*', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
});

// Initialize DB then start server
initDB().then(() => {
    app.listen(PORT, '0.0.0.0', () => {
        console.log('');
        console.log('🎲 ═══════════════════════════════════════════');
        console.log('   WARUNK STRATEGI POS is running!');
        console.log('═══════════════════════════════════════════════');
        console.log('');
        console.log(`   💻 App:  http://localhost:${PORT}`);
        console.log('');
        console.log('═══════════════════════════════════════════════');
        console.log('');
    });
}).catch(err => {
    console.error('❌ Failed to initialize database:', err.message);
    process.exit(1);
});
