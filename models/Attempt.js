import mongoose from 'mongoose';

const AttemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
    quizTitle: String,
    score: Number,
    total: Number,
    items: [
      {
        question: String,
        options: [String],
        answerIndex: Number,
        chosenIndex: Number,
        correct: Boolean,
        explanation: String,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.Attempt || mongoose.model('Attempt', AttemptSchema);
