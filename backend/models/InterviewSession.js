import mongoose from 'mongoose';

const QuestionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    category: { type: String, default: 'General' },
    userAnswer: { type: String, default: '' },
    evaluation: {
      score: Number,
      feedback: String,
      strengths: [String],
      improvements: [String],
      modelAnswer: String,
    },
  },
  { _id: false }
);

const InterviewSessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, default: 'Untitled Session' },
  role: { type: String, required: true },
  level: { type: String, default: 'Mid-level' },
  type: { type: String, default: 'Mixed' },
  jobDescription: { type: String, default: '' },
  questions: [QuestionSchema],
  averageScore: { type: Number, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model('InterviewSession', InterviewSessionSchema);
