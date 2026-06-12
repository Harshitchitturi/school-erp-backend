const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM hourly_attendance ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  const { student_name, date, hour, status } = req.body;
  try {
    const [result] = await db.query('INSERT INTO hourly_attendance (student_name, date, hour, status) VALUES (?, ?, ?, ?)', [student_name, date, hour, status]);
    res.status(201).json({ id: result.insertId, student_name, date, hour, status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
