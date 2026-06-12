const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');
const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM lms_materials ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    await db.query('DELETE FROM lms_materials WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  const { subject, title, description, content, file_url } = req.body;
  try {
    const [result] = await db.query('INSERT INTO lms_materials (subject, title, description, content, file_url) VALUES (?, ?, ?, ?, ?)', [subject, title, description, content, file_url]);
    res.status(201).json({ id: result.insertId, subject, title });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
