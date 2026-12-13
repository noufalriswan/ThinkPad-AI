import express from 'express';
import InterviewSession from '../models/InterviewSession.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

const averageOf = (questions) => {
  const scores = questions
    .map((q) => q?.evaluation?.score)
    .filter((s) => typeof s === 'number');
  if (scores.length === 0) return null;
  return Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
};

const pickFields = (body) => {
  const questions = Array.isArray(body.questions) ? body.questions.slice(0, 20) : [];
  return {
    title: String(body.title || '').trim().slice(0, 120) || `${body.role || 'Interview'} practice`,
    role: String(body.role || '').trim().slice(0, 120),
    level: String(body.level || 'Mid-level').slice(0, 40),
    type: String(body.type || 'Mixed').slice(0, 40),
    jobDescription: String(body.jobDescription || '').slice(0, 6000),
    questions,
    averageScore: averageOf(questions),
    updatedAt: new Date(),
  };
};

// Create session
router.post('/', authenticateToken, async (req, res) => {
  try {
    const fields = pickFields(req.body);
    if (!fields.role || fields.questions.length === 0) {
      return res.status(400).json({ error: 'Nothing to save yet.' });
    }
    const session = await InterviewSession.create({ ...fields, userId: req.user.userId });
    res.json({ success: true, session });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save session.' });
  }
});

// List the user's sessions
router.get('/', authenticateToken, async (req, res) => {
  try {
    const sessions = await InterviewSession.find({ userId: req.user.userId }).sort({ updatedAt: -1 });
    res.json({ sessions });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch sessions.' });
  }
});

// Update an existing session (answers / feedback added later)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const fields = pickFields(req.body);
    const session = await InterviewSession.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      fields,
      { new: true }
    );
    if (!session) return res.status(404).json({ error: 'Session not found.' });
    res.json({ success: true, session });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update session.' });
  }
});

// Delete session
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    await InterviewSession.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete session.' });
  }
});

export default router;
