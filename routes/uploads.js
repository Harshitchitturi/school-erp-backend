const express = require('express');
const path = require('path');
const fs = require('fs');
const db = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const router = express.Router();

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM pdf_uploads ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/upload', authenticate, authorize('admin', 'teacher'), async (req, res) => {
  const { teacher_name, subject, class: cls, file_name, file_content } = req.body;
  const safeName = Date.now() + '_' + file_name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = path.join(uploadDir, safeName);
  try {
    const buf = Buffer.from(file_content, 'base64');
    fs.writeFileSync(filePath, buf);
    const [result] = await db.query('INSERT INTO pdf_uploads (teacher_name, subject, class, file_name, file_path) VALUES (?, ?, ?, ?, ?)', [teacher_name, subject, cls, file_name, safeName]);
    res.status(201).json({ id: result.insertId, teacher_name, subject, class: cls, file_name });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const [rows] = await db.query('SELECT file_path FROM pdf_uploads WHERE id = ?', [req.params.id]);
    if (rows.length) {
      const fp = path.join(uploadDir, rows[0].file_path);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    }
    await db.query('DELETE FROM pdf_uploads WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
