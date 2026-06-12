const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM internal_marks ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  const { student_name, subject, marks, total_marks, exam_type } = req.body;
  try {
    const [result] = await db.query('INSERT INTO internal_marks (student_name, subject, marks, total_marks, exam_type) VALUES (?, ?, ?, ?, ?)', [student_name, subject, marks, total_marks || 50, exam_type || 'Internal']);
    res.status(201).json({ id: result.insertId, student_name, subject, marks });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
