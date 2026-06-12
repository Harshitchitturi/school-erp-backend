const express = require('express');
const db = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  const { q } = req.query;
  try {
    if (q) {
      const [rows] = await db.query("SELECT * FROM books WHERE title LIKE ? OR author LIKE ? OR isbn LIKE ?", [`%${q}%`, `%${q}%`, `%${q}%`]);
      res.json(rows);
    } else {
      const [rows] = await db.query('SELECT * FROM books ORDER BY title');
      res.json(rows);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, authorize('admin'), async (req, res) => {
  const { title, author, isbn, quantity } = req.body;
  try {
    const [result] = await db.query('INSERT INTO books (title, author, isbn, quantity) VALUES (?, ?, ?, ?)', [title, author, isbn, quantity || 1]);
    res.status(201).json({ id: result.insertId, title, author, isbn });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    await db.query('DELETE FROM books WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
