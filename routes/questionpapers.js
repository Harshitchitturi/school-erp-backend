const express = require('express');
const db = require('../db');
const { authenticate, authorize } = require('../middleware/auth');
const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM question_papers ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/generate', authenticate, authorize('admin', 'teacher'), async (req, res) => {
  const { subject, class: cls } = req.body;
  const templates = {
    Mathematics: [
      'Solve the quadratic equation: 2x^2 + 5x - 3 = 0',
      'Find the area of a circle with radius 7 cm.',
      'If sin A = 3/5, find cos A and tan A.',
      'Differentiate f(x) = 3x^3 - 2x^2 + 5x - 7',
      'A bag has 4 red and 6 blue balls. Find probability of drawing a red ball.'
    ],
    Science: [
      'Explain the process of photosynthesis.',
      'State Newton\'s three laws of motion with examples.',
      'What is the chemical formula of water? Draw its structure.',
      'Describe the human digestive system.',
      'What is the difference between acids and bases?'
    ],
    English: [
      'Write an essay on "The Importance of Education".',
      'Identify the parts of speech in: "She quickly ran to the store."',
      'Change the voice: "The teacher praised the student."',
      'Write a letter to your principal requesting a holiday.',
      'Explain the theme of the poem "The Road Not Taken".'
    ],
    Default: [
      'Define the key concepts of ' + (req.body.subject || 'the subject') + '.',
      'Explain the importance of ' + (req.body.subject || 'the subject') + ' in daily life.',
      'Write short notes on any two topics covered in class.',
      'Give real-world applications of the concepts learned.',
      'Long answer: Describe the main principles of ' + (req.body.subject || 'the subject') + '.'
    ]
  };
  const questions = templates[subject] || templates.Default;
  const questionsText = questions.map((q, i) => (i + 1) + '. ' + q).join('\n');
  try {
    const [result] = await db.query('INSERT INTO question_papers (subject, class, questions, generated_by) VALUES (?, ?, ?, ?)', [subject, cls, questionsText, req.user.username]);
    res.status(201).json({ id: result.insertId, subject, class: cls, questions: questionsText });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    await db.query('DELETE FROM question_papers WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
