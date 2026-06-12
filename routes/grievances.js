const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM grievances ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authenticate, async (req, res) => {
  const { status } = req.body;
  try {
    await db.query('UPDATE grievances SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  const { student_name, category, description } = req.body;
  try {
    const [result] = await db.query("INSERT INTO grievances (student_name, category, description, status) VALUES (?, ?, ?, 'Open')", [student_name, category, description]);
    res.status(201).json({ id: result.insertId, student_name, category, description, status: 'Open' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
