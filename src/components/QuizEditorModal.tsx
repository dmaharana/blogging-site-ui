import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Quiz } from '../types';
import { createQuiz, updateQuiz, fetchQuiz, CreateQuizPayload, QuizQuestionPayload, generateQuizWithAI } from '../lib/api';
import { HelpCircle, Plus, Trash2, Sparkles, CheckCircle2, AlertCircle, Loader2, Bot } from 'lucide-react';
import { toast } from 'sonner';

interface QuizEditorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseId: string;
  moduleId: string;
  quizToEdit?: Quiz | null;
  onSuccess: () => void;
}

interface DraftQuestion {
  prompt: string;
  question_type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'ORDERING';
  options: string[];
  correct_answer: string;
  explanation: string;
}

export const QuizEditorModal: React.FC<QuizEditorModalProps> = ({
  open,
  onOpenChange,
  courseId,
  moduleId,
  quizToEdit,
  onSuccess,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [passingScore, setPassingScore] = useState(70);
  const [xpReward, setXpReward] = useState(100);
  const [questions, setQuestions] = useState<DraftQuestion[]>([
    {
      prompt: 'What is the primary benefit of this module concept?',
      question_type: 'MULTIPLE_CHOICE',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correct_answer: 'Option A',
      explanation: 'Option A is correct because it directly addresses the concept.',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStyle, setAiStyle] = useState('gamified');

  const handleAIGenerateQuiz = async () => {
    if (!title.trim()) {
      toast.error('Please enter a quiz title for AI generation');
      return;
    }

    setAiLoading(true);
    try {
      const res = await generateQuizWithAI({
        title: title.trim(),
        description: description.trim() || undefined,
        style: aiStyle,
      });

      if (res.title) setTitle(res.title);
      if (res.description) setDescription(res.description);
      if (res.passing_score) setPassingScore(res.passing_score);
      if (res.xp_reward) setXpReward(res.xp_reward);

      if (res.questions && res.questions.length > 0) {
        const formattedQuestions: DraftQuestion[] = res.questions.map((q) => ({
          prompt: q.prompt || 'Question Prompt',
          question_type: q.question_type || 'MULTIPLE_CHOICE',
          options: q.options && q.options.length > 0 ? q.options : ['Option 1', 'Option 2'],
          correct_answer: q.correct_answer || (q.options ? q.options[0] : 'Option 1'),
          explanation: q.explanation || '',
        }));
        setQuestions(formattedQuestions);
      }

      toast.success(quizToEdit ? 'Quiz updated with AI!' : 'Quiz questions generated with AI!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to generate quiz with AI');
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    if (quizToEdit) {
      setTitle(quizToEdit.title || '');
      setDescription(quizToEdit.description || '');
      setPassingScore(quizToEdit.passing_score || 70);
      setXpReward(quizToEdit.xp_reward || 100);
      
      if (quizToEdit.questions && quizToEdit.questions.length > 0) {
        setQuestions(
          quizToEdit.questions.map((q) => ({
            prompt: q.prompt,
            question_type: q.question_type || 'MULTIPLE_CHOICE',
            options: q.options && q.options.length > 0 ? q.options : ['True', 'False'],
            correct_answer: '',
            explanation: q.explanation || '',
          }))
        );
      }
    } else {
      setTitle('');
      setDescription('');
      setPassingScore(70);
      setXpReward(100);
      setQuestions([
        {
          prompt: 'Which statement is true regarding this module?',
          question_type: 'MULTIPLE_CHOICE',
          options: ['Statement 1', 'Statement 2', 'Statement 3', 'Statement 4'],
          correct_answer: 'Statement 1',
          explanation: 'Statement 1 is the verified correct answer.',
        },
      ]);
    }
  }, [quizToEdit, open]);

  const handleAddQuestion = () => {
    setQuestions([
      ...questions,
      {
        prompt: `Question ${questions.length + 1}`,
        question_type: 'MULTIPLE_CHOICE',
        options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
        correct_answer: 'Option 1',
        explanation: '',
      },
    ]);
  };

  const handleRemoveQuestion = (index: number) => {
    if (questions.length === 1) {
      toast.error('A quiz must have at least one question.');
      return;
    }
    setQuestions(questions.filter((_, idx) => idx !== index));
  };

  const handleQuestionChange = (index: number, field: keyof DraftQuestion, value: any) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [field]: value };

    // Auto update default options if type switches to TRUE_FALSE
    if (field === 'question_type' && value === 'TRUE_FALSE') {
      updated[index].options = ['True', 'False'];
      updated[index].correct_answer = 'True';
    }

    setQuestions(updated);
  };

  const handleOptionChange = (qIndex: number, optIndex: number, val: string) => {
    const updated = [...questions];
    const newOpts = [...updated[qIndex].options];
    const oldVal = newOpts[optIndex];
    newOpts[optIndex] = val;
    updated[qIndex].options = newOpts;

    if (updated[qIndex].correct_answer === oldVal) {
      updated[qIndex].correct_answer = val;
    }

    setQuestions(updated);
  };

  const handleAddOption = (qIndex: number) => {
    const updated = [...questions];
    updated[qIndex].options.push(`Option ${updated[qIndex].options.length + 1}`);
    setQuestions(updated);
  };

  const handleRemoveOption = (qIndex: number, optIndex: number) => {
    const updated = [...questions];
    if (updated[qIndex].options.length <= 2) {
      toast.error('Multiple choice questions require at least 2 options.');
      return;
    }
    updated[qIndex].options = updated[qIndex].options.filter((_, idx) => idx !== optIndex);
    if (!updated[qIndex].options.includes(updated[qIndex].correct_answer)) {
      updated[qIndex].correct_answer = updated[qIndex].options[0] || '';
    }
    setQuestions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Quiz title is required');
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      if (!questions[i].prompt.trim()) {
        toast.error(`Question #${i + 1} prompt is required.`);
        return;
      }
      if (!questions[i].correct_answer.trim()) {
        toast.error(`Question #${i + 1} requires a correct answer.`);
        return;
      }
    }

    setLoading(true);
    try {
      const payload: CreateQuizPayload = {
        course_id: courseId,
        module_id: moduleId,
        title: title.trim(),
        description: description.trim(),
        passing_score: Number(passingScore) || 70,
        xp_reward: Number(xpReward) || 100,
        questions: questions.map((q, idx) => ({
          order: idx + 1,
          prompt: q.prompt.trim(),
          question_type: q.question_type,
          options: q.options,
          correct_answer: q.correct_answer.trim(),
          explanation: q.explanation.trim(),
        })),
      };

      if (quizToEdit) {
        await updateQuiz(quizToEdit.id, payload);
        toast.success('Quiz updated successfully! 🎯');
      } else {
        await createQuiz(payload);
        toast.success('Quiz created successfully! 🎯');
      }
      onSuccess();
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err.message || 'Failed to save quiz');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-background/95 backdrop-blur-2xl border border-amber-500/30 rounded-3xl p-6 sm:p-8">
        <DialogHeader>
          <DialogTitle className="text-xl sm:text-2xl font-black text-foreground flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-400">
              <HelpCircle className="w-6 h-6" />
            </div>
            {quizToEdit ? 'Edit Module Quiz' : 'Create Module Quiz'}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Design server-graded questions, pass mark percentage, and XP incentives for learners.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          {/* Quiz Settings */}
          <div className="space-y-4 p-5 rounded-2xl bg-amber-500/5 border border-amber-500/20">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" /> Quiz Settings
              </h3>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-muted-foreground font-medium">Style:</span>
                <select
                  value={aiStyle}
                  onChange={(e) => setAiStyle(e.target.value)}
                  className="h-8 px-2 text-[11px] font-semibold rounded-lg bg-card border border-amber-500/30 text-foreground focus:outline-none focus:ring-1 focus:ring-amber-500"
                >
                  <option value="gamified">🎮 Boss Battle & Lore</option>
                  <option value="professional">💼 Technical Evaluation</option>
                  <option value="tutorial">🛠️ Step-by-Step Practice</option>
                  <option value="concise">⚡ Rapid Check</option>
                </select>

                <Button
                  type="button"
                  size="sm"
                  onClick={handleAIGenerateQuiz}
                  disabled={aiLoading}
                  className="h-8 text-xs font-semibold gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-md shadow-amber-500/20"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Generating Quiz...</span>
                    </>
                  ) : (
                    <>
                      <Bot className="w-3.5 h-3.5" />
                      <span>Generate / Update Quiz with AI</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Provide Title and Description, then click <strong>Generate / Update Quiz with AI</strong> to automatically create questions, options, and explanations.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs font-semibold">Quiz Title *</Label>
                <Input
                  placeholder="e.g. Module 1 Knowledge Assessment"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-10 text-xs rounded-xl bg-card border-border/60"
                  required
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs font-semibold">Description</Label>
                <Textarea
                  placeholder="Instructions for students before attempting the quiz..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="text-xs rounded-xl bg-card border-border/60 resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Passing Score (%)</Label>
                <Input
                  type="number"
                  min={10}
                  max={100}
                  value={passingScore}
                  onChange={(e) => setPassingScore(Number(e.target.value))}
                  className="h-9 text-xs rounded-xl bg-card border-border/60"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Completion XP Reward</Label>
                <Input
                  type="number"
                  min={10}
                  value={xpReward}
                  onChange={(e) => setXpReward(Number(e.target.value))}
                  className="h-9 text-xs rounded-xl bg-card border-border/60"
                />
              </div>
            </div>
          </div>

          {/* Questions Builder */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-purple-400" /> Questions ({questions.length})
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddQuestion}
                className="h-8 text-xs font-semibold gap-1.5 border-amber-500/40 text-amber-300 hover:bg-amber-500/10 rounded-xl"
              >
                <Plus className="w-3.5 h-3.5" /> Add Question
              </Button>
            </div>

            {questions.map((q, qIdx) => (
              <div
                key={qIdx}
                className="p-5 rounded-2xl bg-card/60 border border-border/60 space-y-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3 border-b border-border/40 pb-3">
                  <div className="flex items-center gap-2 flex-1">
                    <Badge variant="outline" className="text-[10px] bg-amber-500/10 border-amber-500/30 text-amber-300">
                      Q{qIdx + 1}
                    </Badge>
                    <Input
                      placeholder="Question Prompt / Text"
                      value={q.prompt}
                      onChange={(e) => handleQuestionChange(qIdx, 'prompt', e.target.value)}
                      className="h-9 text-xs font-bold rounded-lg bg-background/50 border-border/60 flex-1"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveQuestion(qIdx)}
                    className="h-8 w-8 text-destructive hover:bg-destructive/10 rounded-lg shrink-0"
                    title="Delete Question"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <Label className="text-[10px] text-muted-foreground">Question Type</Label>
                    <select
                      value={q.question_type}
                      onChange={(e) => handleQuestionChange(qIdx, 'question_type', e.target.value)}
                      className="w-full h-9 px-2 text-xs rounded-lg bg-card border border-border/50 text-foreground"
                    >
                      <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                      <option value="TRUE_FALSE">True / False</option>
                      <option value="ORDERING">Ordering / Sequence</option>
                    </select>
                  </div>

                  <div>
                    <Label className="text-[10px] text-muted-foreground">Correct Answer *</Label>
                    {q.question_type === 'TRUE_FALSE' ? (
                      <select
                        value={q.correct_answer}
                        onChange={(e) => handleQuestionChange(qIdx, 'correct_answer', e.target.value)}
                        className="w-full h-9 px-2 text-xs rounded-lg bg-card border border-border/50 text-foreground font-semibold text-emerald-400"
                      >
                        <option value="True">True</option>
                        <option value="False">False</option>
                      </select>
                    ) : (
                      <Input
                        placeholder="Exact correct answer string or order"
                        value={q.correct_answer}
                        onChange={(e) => handleQuestionChange(qIdx, 'correct_answer', e.target.value)}
                        className="h-9 text-xs rounded-lg bg-card border-border/50 font-semibold text-emerald-400"
                      />
                    )}
                  </div>
                </div>

                {/* Options List */}
                {q.question_type !== 'TRUE_FALSE' && (
                  <div className="space-y-2 pt-2 border-t border-border/40">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                      <span>Choices / Options</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleAddOption(qIdx)}
                        className="h-6 text-[10px] gap-1 text-purple-400 hover:text-purple-300"
                      >
                        <Plus className="w-3 h-3" /> Add Option
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => (
                        <div key={optIdx} className="flex items-center gap-1.5">
                          <Input
                            value={opt}
                            onChange={(e) => handleOptionChange(qIdx, optIdx, e.target.value)}
                            className="h-8 text-xs rounded-lg bg-background/50 border-border/50"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveOption(qIdx, optIdx)}
                            className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <Label className="text-[10px] text-muted-foreground">Explanation (Shown after quiz attempt)</Label>
                  <Textarea
                    placeholder="Provide context explaining why the answer is correct..."
                    value={q.explanation}
                    onChange={(e) => handleQuestionChange(qIdx, 'explanation', e.target.value)}
                    rows={2}
                    className="text-xs rounded-lg bg-card border-border/50 resize-none"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/50">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-10 text-xs rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="h-10 text-xs font-bold gap-2 bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600 text-slate-950 rounded-xl shadow-lg shadow-amber-500/20 hover:opacity-95"
            >
              {loading ? (
                'Saving Quiz...'
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Save Quiz
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
