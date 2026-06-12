const express = require('express');
const db = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM parent_notifications ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/absent', authenticate, authorize('admin', 'teacher'), async (req, res) => {
  const { student_name, date } = req.body;
  const message = `URGENT: Your child ${student_name} was marked ABSENT on ${date}. Please contact the school.`;
  try {
    const [result] = await db.query('INSERT INTO parent_notifications (type, student_name, message) VALUES (?, ?, ?)', ['absent', student_name, message]);
    await db.query('INSERT INTO notifications (message) VALUES (?)', [message]);
    res.status(201).json({ id: result.insertId, type: 'absent', student_name, message });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/holiday', authenticate, authorize('admin'), async (req, res) => {
  const { title, date } = req.body;
  const message = `HOLIDAY NOTICE: ${title} on ${date}. School will remain closed.`;
  try {
    const [result] = await db.query('INSERT INTO parent_notifications (type, student_name, message) VALUES (?, ?, ?)', ['holiday', 'All Students', message]);
    await db.query('INSERT INTO notifications (message) VALUES (?)', [message]);
    res.status(201).json({ id: result.insertId, type: 'holiday', message });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    await db.query('DELETE FROM parent_notifications WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
