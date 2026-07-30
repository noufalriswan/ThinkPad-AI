import express from 'express';
import Deck from '../models/Deck.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Save Deck
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, cards } = req.body;
    if (!cards || cards.length === 0) {
      return res.status(400).json({ error: 'No cards to save.' });
    }

    const newDeck = await Deck.create({
      userId: req.user.userId,
      title: title || 'Untitled Deck',
      cards,
    });

    res.json({ success: true, deck: newDeck });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save deck.' });
  }
});

// Get User's Decks Only
router.get('/', authenticateToken, async (req, res) => {
  try {
    const decks = await Deck.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json({ decks });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch decks.' });
  }
});

// Delete Deck
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    await Deck.findOneAndDelete({ _id: id, userId: req.user.userId });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete deck.' });
  }
});

export default router;