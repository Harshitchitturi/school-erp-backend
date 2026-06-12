const express = require("express")
const router = express.Router()
const { authenticate, authorize } = require("../middleware/auth")

// POST /api/ai/correct - AI-powered answer correction
router.post("/correct", authenticate, async (req, res) => {
  try {
    const { answer_text, subject, max_marks = 100 } = req.body
    if (!answer_text) return res.status(400).json({ error: "Answer text is required" })

    const words = answer_text.split(/\s+/).filter((w) => w.length > 0)
    const totalWords = words.length

    // Keyword extraction: unique words > 3 chars
    const keywords = [...new Set(words.filter((w) => w.length > 3).map((w) => w.toLowerCase()))]

    // Scoring algorithm
    const keywordRatio = totalWords > 0 ? keywords.length / totalWords : 0
    const baseScore = 20
    const contentScore = keywordRatio * 60
    const randomFactor = Math.random() * 10
    const rawScore = Math.min(100, Math.round(baseScore + contentScore + randomFactor))

    // Generate feedback
    let feedback = ""
    if (rawScore >= 80) {
      feedback = "Excellent! Your answer demonstrates strong understanding and comprehensive coverage of the topic."
    } else if (rawScore >= 60) {
      feedback = "Good work! Your answer covers the main points. Consider adding more specific details and examples."
    } else if (rawScore >= 40) {
      feedback = "Average. Your answer has some relevant points but needs more depth and clarity. Try structuring your response better."
    } else {
      feedback = "Needs improvement. Please review the topic again and focus on key concepts and terminology."
    }

    // Subject-specific feedback
    if (subject) {
      feedback += ` For ${subject}, ensure you cover definitions, key concepts, and practical applications.`
    }

    res.json({
      score: rawScore,
      total_words: totalWords,
      unique_keywords: keywords.length,
      feedback,
      subject,
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/ai/ask - AI Study Assistant (simple Q&A mock)
router.post("/ask", authenticate, async (req, res) => {
  try {
    const { question } = req.body
    if (!question) return res.status(400).json({ error: "Question is required" })

    const q = question.toLowerCase()
    let answer = ""

    if (q.includes("photosynthesis")) {
      answer = "Photosynthesis is the process by which green plants convert sunlight, carbon dioxide, and water into glucose and oxygen. It occurs in the chloroplasts using chlorophyll. The overall equation is: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂."
    } else if (q.includes("gravity") || q.includes("gravitation")) {
      answer = "Gravity is the force of attraction between two objects with mass. Newton's Law of Universal Gravitation states that every particle attracts every other particle with a force proportional to the product of their masses and inversely proportional to the square of the distance between them (F = G × m₁m₂ / r²)."
    } else if (q.includes("newton") || q.includes("motion")) {
      answer = "Newton's Three Laws of Motion:\n1. An object at rest stays at rest unless acted upon by an external force (Inertia).\n2. Force = Mass × Acceleration (F = ma).\n3. For every action, there is an equal and opposite reaction."
    } else if (q.includes("pythagoras") || q.includes("pythagorean")) {
      answer = "The Pythagorean Theorem states that in a right-angled triangle, the square of the hypotenuse equals the sum of squares of the other two sides: a² + b² = c², where c is the hypotenuse."
    } else if (q.includes("algebra") || q.includes("equation")) {
      answer = "An algebraic equation is a mathematical statement that shows the equality of two expressions. For example, a linear equation in one variable: ax + b = 0. To solve, isolate the variable by performing the same operation on both sides."
    } else if (q.includes("periodic") || q.includes("element")) {
      answer = "The Periodic Table organizes elements by increasing atomic number. Elements in the same group (column) have similar chemical properties. There are 118 confirmed elements. Key groups include alkali metals, halogens, and noble gases."
    } else if (q.includes("dna") || q.includes("genetic")) {
      answer = "DNA (Deoxyribonucleic Acid) is the hereditary material in humans and almost all organisms. It has a double helix structure composed of nucleotides: adenine (A), thymine (T), cytosine (C), and guanine (G). A pairs with T, and C pairs with G."
    } else if (q.includes("fraction") || q.includes("decimal")) {
      answer = "A fraction represents a part of a whole, written as numerator/denominator. To convert a fraction to a decimal, divide the numerator by the denominator. To convert a decimal to a fraction, write it over the appropriate power of 10 and simplify."
    } else if (q.includes("verb") || q.includes("tense") || q.includes("grammar")) {
      answer = "Tenses in English grammar indicate time: Past (actions already done), Present (actions happening now), and Future (actions yet to happen). Each has four aspects: Simple, Continuous, Perfect, and Perfect Continuous."
    } else if (q.includes("computer") || q.includes("algorithm")) {
      answer = "An algorithm is a step-by-step procedure to solve a problem. It must have clear inputs, outputs, and steps. Common algorithm types include: sorting, searching, recursion, and dynamic programming."
    } else {
      answer = `"${question}" is an interesting topic! Please refer to your textbook and class notes for detailed understanding. You can also ask me about: Photosynthesis, Newton's Laws, Gravity, Periodic Table, DNA, Algebra, Fractions, Grammar, or Algorithms.`
    }

    res.json({ question, answer })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
