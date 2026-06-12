const express = require('express');
const db = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM answer_sheets ORDER BY submitted_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/submit', authenticate, authorize('student', 'teacher'), async (req, res) => {
  const { student_name, subject, answers } = req.body;
  const keywords = answers.toLowerCase().split(' ').filter(w => w.length > 3).length;
  const totalWords = answers.split(' ').filter(w => w.length > 0).length;
  const score = Math.min(100, Math.round((keywords / Math.max(totalWords, 1)) * 70 + 20 + Math.random() * 10));
  const feedback = score >= 80 ? 'Excellent work! Clear and thorough answers.' :
                   score >= 60 ? 'Good effort. Some areas need more detail.' :
                   score >= 40 ? 'Average. Try to explain concepts more thoroughly.' :
                   'Needs improvement. Review the topic and practice more.';
  try {
    const [result] = await db.query('INSERT INTO answer_sheets (student_name, subject, answers, score, feedback) VALUES (?, ?, ?, ?, ?)', [student_name, subject, answers, score, feedback]);
    res.status(201).json({ id: result.insertId, student_name, subject, score, feedback });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
