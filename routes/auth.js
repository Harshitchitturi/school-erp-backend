const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const db = require('../db');
const router = express.Router();

router.post('/login', async (req, res) => {
  const { username, password, role } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE username = ? AND role = ?', [username, role]);
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, process.env.JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, role: user.role, name: user.name });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/register', async (req, res) => {
  const { username, password, role, name } = req.body;
  try {
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await db.query('INSERT INTO users (username, password, role, name) VALUES (?, ?, ?, ?)', [username, hashed, role, name]);
    res.status(201).json({ message: 'User created', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
