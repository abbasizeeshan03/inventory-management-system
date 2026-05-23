const express = require('express');
const path = require('path');
const db = require('./db'); // Imports the database connection you just made

const app = express();
const PORT = 3000;

// Middleware to parse JSON and serve your front-end files
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- API ENDPOINTS (CRUD OPERATIONS) ---

// 1. READ: Get all inventory items
app.get('/api/items', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM items ORDER BY id DESC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error while fetching items.' });
    }
});

// 2. CREATE: Add a new item with basic server-side validation
app.post('/api/items', async (req, res) => {
    const { name, sku, quantity, price } = req.body;

    // Server-side validation
    if (!name || !sku || quantity === undefined || price === undefined) {
        return res.status(400).json({ error: 'All fields are required.' });
    }
    if (quantity < 0 || price < 0) {
        return res.status(400).json({ error: 'Quantity and Price cannot be negative.' });
    }

    try {
        const result = await db.query(
            'INSERT INTO items (name, sku, quantity, price) VALUES ($1, $2, $3, $4) RETURNING *',
            [name, sku, quantity, price]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        if (err.code === '23505') { // Unique violation error code in Postgres
            return res.status(400).json({ error: 'An item with this SKU already exists.' });
        }
        res.status(500).json({ error: 'Server error while saving the item.' });
    }
});

// 3. UPDATE: Update an existing item's details
app.put('/api/items/:id', async (req, res) => {
    const { id } = req.params;
    const { name, sku, quantity, price } = req.body;

    if (quantity < 0 || price < 0) {
        return res.status(400).json({ error: 'Quantity and Price cannot be negative.' });
    }

    try {
        const result = await db.query(
            'UPDATE items SET name = $1, sku = $2, quantity = $3, price = $4 WHERE id = $5 RETURNING *',
            [name, sku, quantity, price, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Item not found.' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error while updating the item.' });
    }
});

// 4. DELETE: Remove an item from inventory
app.delete('/api/items/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await db.query('DELETE FROM items WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Item not found.' });
        }
        res.json({ message: 'Item deleted successfully.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error while deleting the item.' });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running locally at http://localhost:${PORT}`);
});