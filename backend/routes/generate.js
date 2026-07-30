import express from 'express';

const router = express.Router();

router.post('/', async (req, res) => {
  const { text } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Please provide study notes.' });
  }

  let flashcards = [];

  try {
    const prompt = `Extract 5 Q&A study flashcards from this text: "${text}". 
Output ONLY a raw JSON array of objects with keys "question" and "answer".`;

    const response = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: 'You reply strictly with a raw JSON array.' },
          { role: 'user', content: prompt },
        ],
        seed: Math.floor(Math.random() * 100000),
      }),
    });

    const rawText = await response.text();
    const jsonMatch = rawText.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      flashcards = JSON.parse(jsonMatch[0]);
    }
  } catch (err) {
    console.error('AI Error:', err.message);
  }

  if (!Array.isArray(flashcards) || flashcards.length === 0) {
  const sentences = text
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);

  flashcards = sentences.map((sentence, idx) => ({
    question: `Key Concept ${idx + 1}:`,
    answer: sentence,
  }));
}

  res.json({ flashcards });
});

export default router;