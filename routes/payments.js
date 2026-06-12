const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM payments ORDER BY payment_date DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  const { student_name, amount, payment_mode, transaction_id } = req.body;
  try {
    const [result] = await db.query("INSERT INTO payments (student_name, amount, payment_mode, transaction_id, status) VALUES (?, ?, ?, ?, 'Completed')", [student_name, amount, payment_mode || 'Online', transaction_id || 'TXN' + Date.now()]);
    res.status(201).json({ id: result.insertId, student_name, amount, status: 'Completed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
