import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import generateRoutes from './routes/generate.js';
import deckRoutes from './routes/decks.js';

dotenv.config();

const app = express();

// --- CORS Configuration ---
const allowedOrigins = [
  'https://thinkpad-ai.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000'
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true
}));

app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/flashcards_db';
const PORT = process.env.PORT || 5000;

// --- Database Connection ---
mongoose
  .connect(MONGO_URI)
  .then(() => console.log('⚡ MongoDB Connected Successfully'))
  .catch((err) => console.log('⚠️ MongoDB Error:', err.message));

// --- API Route Mounts ---
app.use('/api/auth', authRoutes);
app.use('/api/generate', generateRoutes);
app.use('/api/decks', deckRoutes);

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`✅ Flashcard AI Backend running on port ${PORT}`);
});