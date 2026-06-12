const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM outpass_requests ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  const { student_name, from_date, to_date, reason } = req.body;
  try {
    const [result] = await db.query("INSERT INTO outpass_requests (student_name, from_date, to_date, reason, status) VALUES (?, ?, ?, ?, 'Pending')", [student_name, from_date, to_date, reason]);
    res.status(201).json({ id: result.insertId, student_name, from_date, to_date, reason, status: 'Pending' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authenticate, async (req, res) => {
  const { status } = req.body;
  try {
    await db.query('UPDATE outpass_requests SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
