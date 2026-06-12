const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM feedback ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  const { student_name, category, rating, comments } = req.body;
  try {
    const [result] = await db.query('INSERT INTO feedback (student_name, category, rating, comments) VALUES (?, ?, ?, ?)', [student_name, category, rating || 5, comments]);
    res.status(201).json({ id: result.insertId, student_name, category, rating });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
