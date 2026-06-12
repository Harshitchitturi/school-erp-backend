const express = require('express');
const db = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM subjects ORDER BY name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/my/:name', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT s.* FROM subjects s JOIN student_subjects ss ON s.id = ss.subject_id JOIN students st ON ss.student_id = st.id WHERE st.name = ?", [req.params.name]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, authorize('admin'), async (req, res) => {
  const { name, code, description } = req.body;
  try {
    const [result] = await db.query('INSERT INTO subjects (name, code, description) VALUES (?, ?, ?)', [name, code, description]);
    res.status(201).json({ id: result.insertId, name, code, description });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    await db.query('DELETE FROM subjects WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
