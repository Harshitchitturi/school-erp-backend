const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM achievements ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authenticate, async (req, res) => {
  const { status } = req.body;
  try {
    await db.query('UPDATE achievements SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  const { student_name, title, description, achievement_type } = req.body;
  try {
    const [result] = await db.query("INSERT INTO achievements (student_name, title, description, achievement_type, status) VALUES (?, ?, ?, ?, 'Pending')", [student_name, title, description, achievement_type || 'Academic']);
    res.status(201).json({ id: result.insertId, student_name, title, status: 'Pending' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
