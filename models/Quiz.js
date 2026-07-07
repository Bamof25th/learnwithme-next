import mongoose from 'mongoose';

const QuestionSchema = new mongoose.Schema({
  question: String,
  options: [String],
  answerIndex: Number,
  explanation: String,
});

const QuizSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: String,
    sourceFileName: String,
    questions: [QuestionSchema],
  },
  { timestamps: true }
);

export default mongoose.models.Quiz || mongoose.model('Quiz', QuizSchema);
