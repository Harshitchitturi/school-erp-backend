const express = require('express');
const db = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const router = express.Router();

function calculateGrade(total) {
  if (total >= 270) return 'A+';
  if (total >= 240) return 'A';
  if (total >= 210) return 'B+';
  if (total >= 180) return 'B';
  if (total >= 150) return 'C';
  return 'D';
}

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM exams ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, authorize('admin', 'teacher'), async (req, res) => {
  const { student_name, maths, science, english } = req.body;
  const total = (parseFloat(maths) || 0) + (parseFloat(science) || 0) + (parseFloat(english) || 0);
  const grade = calculateGrade(total);
  try {
    const [result] = await db.query('INSERT INTO exams (student_name, maths, science, english, grade) VALUES (?, ?, ?, ?, ?)', [student_name, maths, science, english, grade]);
    res.status(201).json({ id: result.insertId, student_name, maths, science, english, total, grade });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    await db.query('DELETE FROM exams WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
