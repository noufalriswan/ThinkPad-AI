import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import generateRoutes from './routes/generate.js';
import deckRoutes from './routes/decks.js';

dotenv.config();

const app = express();

// -------------------- Middleware --------------------

app.use(express.json());

const allowedOrigins = [
  "http://localhost:5173",           // Local Vite frontend
  "https://thinkpad-ai.vercel.app",  // Production frontend
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (e.g., Postman)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

// -------------------- MongoDB Connection --------------------
const MONGO_URI = process.env.MONGO_URI;
const PORT = process.env.PORT || 5000;

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Atlas Connected");
  } catch (err) {
    console.error("❌ MongoDB Connection Failed");
    console.error(err); // Print the full error object
    process.exit(1);
  }
};

connectDB();

// -------------------- Routes --------------------
app.get('/', (req, res) => {
  res.send('Flashcards AI Backend Running');
});

app.use('/api/auth', authRoutes);
app.use('/api/generate', generateRoutes);
app.use('/api/decks', deckRoutes);

// -------------------- Start Server --------------------
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});