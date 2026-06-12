const express = require('express');
const db = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM teacher_meetings ORDER BY meeting_date DESC, meeting_time DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, authorize('admin'), async (req, res) => {
  const { title, meeting_date, meeting_time, agenda } = req.body;
  if (!title || !meeting_date) return res.status(400).json({ error: 'Title and date are required.' });
  try {
    const [result] = await db.query('INSERT INTO teacher_meetings (title, meeting_date, meeting_time, agenda) VALUES (?, ?, ?, ?)', [title, meeting_date, meeting_time || null, agenda || null]);
    res.status(201).json({ id: result.insertId, title, meeting_date, meeting_time, agenda });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    await db.query('DELETE FROM teacher_meetings WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
