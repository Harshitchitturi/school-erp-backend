const express = require('express');
const db = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM attendance ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, authorize('admin', 'teacher'), async (req, res) => {
  const { student_name, date, status } = req.body;
  try {
    const [result] = await db.query('INSERT INTO attendance (student_name, date, status) VALUES (?, ?, ?)', [student_name, date, status]);
    if (status === 'Absent') {
      const msg = `URGENT: Your child ${student_name} was marked ABSENT on ${date}. Please contact the school.`;
      await db.query('INSERT INTO parent_notifications (type, student_name, message) VALUES (?, ?, ?)', ['absent', student_name, msg]);
      await db.query('INSERT INTO notifications (message) VALUES (?)', [msg]);
    }
    res.status(201).json({ id: result.insertId, student_name, date, status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    await db.query('DELETE FROM attendance WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
