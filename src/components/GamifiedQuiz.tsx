import React, { useState, useEffect } from 'react';
import { Quiz, PublicQuestion, QuizSubmissionResponse } from '../types';
import { submitQuiz, fetchQuiz } from '../lib/api';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import {
  Heart,
  Flame,
  CheckCircle2,
  XCircle,
  Sparkles,
  Trophy,
  Award,
  ArrowRight,
  RotateCcw,
  HelpCircle,
  MoveUp,
  MoveDown,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';

interface GamifiedQuizProps {
  quiz: Quiz;
  onQuizCompleted?: (result: QuizSubmissionResponse) => void;
}

export function GamifiedQuiz({ quiz, onQuizCompleted }: GamifiedQuizProps) {
  const [activeQuiz, setActiveQuiz] = useState<Quiz>(quiz);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [lives, setLives] = useState(3);
  const [consecutiveStreak, setConsecutiveStreak] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizSubmissionResponse | null>(null);

  // Ordering question temporary drag/reorder state
  const [orderState, setOrderState] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (!quiz.questions || quiz.questions.length === 0 || !quiz.questions[0]?.options) {
      setLoadingQuiz(true);
      fetchQuiz(quiz.id)
        .then((fetched) => {
          if (fetched) {
            setActiveQuiz(fetched);
          }
        })
        .catch(() => {
          toast.error('Failed to load quiz details');
        })
        .finally(() => setLoadingQuiz(false));
    } else {
      setActiveQuiz(quiz);
    }
  }, [quiz]);

  const questions = activeQuiz.questions || [];
  const currentQuestion: PublicQuestion | undefined = questions[currentStep];

  const handleSelectAnswer = (questionId: string, answer: string) => {
    setUserAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleMoveOrder = (questionId: string, options: string[], fromIndex: number, direction: 'up' | 'down') => {
    const currentOptions = orderState[questionId] || [...options];
    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= currentOptions.length) return;

    const newOptions = [...currentOptions];
    const [moved] = newOptions.splice(fromIndex, 1);
    newOptions.splice(toIndex, 0, moved);

    setOrderState((prev) => ({ ...prev, [questionId]: newOptions }));
    setUserAnswers((prev) => ({ ...prev, [questionId]: newOptions.join(',') }));
  };

  const handleNextQuestion = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrevQuestion = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await submitQuiz(quiz.id, userAnswers);
      setResult(res);

      if (res.passed) {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.5 },
          colors: ['#a855f7', '#ec4899', '#3b82f6', '#10b981', '#f59e0b'],
        });
        toast.success(`Passed Quiz! Earned +${res.earned_xp} XP! 🎉`);
      } else {
        toast.error(`Score: ${res.score}% (Passing: ${res.passing_score}%). Try again!`);
      }

      if (onQuizCompleted) {
        onQuizCompleted(res);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setResult(null);
    setCurrentStep(0);
    setUserAnswers({});
    setLives(3);
    setConsecutiveStreak(0);
    setOrderState({});
  };

  // If Quiz Completed, show Summary Screen
  if (result) {
    return (
      <Card className="border border-purple-500/30 bg-card/90 backdrop-blur-xl shadow-2xl p-6 sm:p-8 rounded-3xl text-center space-y-6">
        <div className="inline-flex p-4 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-400 mb-2">
          {result.passed ? <Trophy className="w-12 h-12 text-yellow-400 animate-bounce" /> : <XCircle className="w-12 h-12 text-rose-500" />}
        </div>

        <div className="space-y-2">
          <h3 className="text-2xl sm:text-3xl font-extrabold text-foreground">
            {result.passed ? 'Quiz Passed! Congratulations!' : 'Keep Learning & Try Again!'}
          </h3>
          <p className="text-sm text-muted-foreground">
            {result.passed
              ? `You scored ${result.score}% and met the passing criteria of ${result.passing_score}%.`
              : `You scored ${result.score}%, but need ${result.passing_score}% to pass.`}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-lg mx-auto">
          <div className="p-4 rounded-2xl bg-muted/40 border border-border/60">
            <div className="text-xs text-muted-foreground font-medium">Score</div>
            <div className="text-2xl font-black text-purple-400">{result.score}%</div>
          </div>
          <div className="p-4 rounded-2xl bg-muted/40 border border-border/60">
            <div className="text-xs text-muted-foreground font-medium">XP Earned</div>
            <div className="text-2xl font-black text-amber-400">+{result.earned_xp} XP</div>
          </div>
          <div className="p-4 rounded-2xl bg-muted/40 border border-border/60 col-span-2 sm:col-span-1">
            <div className="text-xs text-muted-foreground font-medium">User Level</div>
            <div className="text-2xl font-black text-emerald-400">Lvl {result.level}</div>
          </div>
        </div>

        {/* Newly Unlocked Badges */}
        {result.unlocked_badges && result.unlocked_badges.length > 0 && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-indigo-500/10 border border-amber-500/30 space-y-2">
            <div className="text-xs font-bold text-amber-400 flex items-center justify-center gap-1">
              <Award className="w-4 h-4" /> Newly Unlocked Badges!
            </div>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              {result.unlocked_badges.map((b) => (
                <div key={b.id} className="flex items-center gap-2 bg-card/90 px-3 py-1.5 rounded-xl border border-amber-500/40">
                  <span className="text-xl">{b.icon_url}</span>
                  <div className="text-left text-xs">
                    <div className="font-bold text-amber-400">{b.name}</div>
                    <div className="text-[10px] text-muted-foreground">{b.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Detailed Question Feedback Breakdown */}
        <div className="text-left space-y-4 pt-4 border-t border-border/40">
          <h4 className="text-sm font-bold text-foreground">Question Feedback</h4>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {questions.map((q, idx) => {
              const fb = result.question_feedback[q.id];
              return (
                <div
                  key={q.id}
                  className={`p-3.5 rounded-2xl border text-xs space-y-1 ${
                    fb?.is_correct
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-foreground'
                      : 'bg-rose-500/10 border-rose-500/30 text-foreground'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>
                      Q{idx + 1}: {q.prompt}
                    </span>
                    {fb?.is_correct ? (
                      <Badge className="bg-emerald-600 text-white text-[10px]">Correct</Badge>
                    ) : (
                      <Badge variant="destructive" className="text-[10px]">Incorrect</Badge>
                    )}
                  </div>
                  {!fb?.is_correct && (
                    <div className="text-[11px] text-muted-foreground mt-1">
                      <span className="font-semibold text-emerald-400">Correct Answer: </span>
                      {fb?.correct_answer}
                    </div>
                  )}
                  {fb?.explanation && (
                    <div className="text-[11px] text-muted-foreground italic mt-0.5">
                      💡 {fb.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <Button onClick={handleRetry} variant="outline" className="text-xs font-semibold gap-1.5">
            <RotateCcw className="w-4 h-4" /> Retry Quiz
          </Button>
        </div>
      </Card>
    );
  }

  if (loadingQuiz) {
    return (
      <Card className="border border-purple-500/30 bg-card/90 backdrop-blur-xl shadow-2xl p-12 rounded-3xl text-center">
        <p className="text-sm font-semibold text-muted-foreground animate-pulse">Loading quiz questions...</p>
      </Card>
    );
  }

  if (!currentQuestion || questions.length === 0) {
    return (
      <Card className="border border-purple-500/30 bg-card/90 backdrop-blur-xl shadow-2xl p-12 rounded-3xl text-center space-y-3">
        <HelpCircle className="w-10 h-10 text-muted-foreground mx-auto" />
        <h4 className="text-base font-bold text-foreground">No Questions Found</h4>
        <p className="text-xs text-muted-foreground">This quiz does not have any active questions yet.</p>
      </Card>
    );
  }

  const currentOptions =
    (currentQuestion.question_type === 'ORDERING'
      ? orderState[currentQuestion.id] || currentQuestion.options
      : currentQuestion.options) || [];

  const isAnswered = !!userAnswers[currentQuestion.id];
  const progressPercent = Math.round(((currentStep + 1) / questions.length) * 100);

  return (
    <Card className="border border-purple-500/30 bg-card/90 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden">
      {/* Header Gamification Bar */}
      <CardHeader className="bg-muted/40 border-b border-border/40 p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-purple-500/40 text-purple-400 font-bold text-xs px-2.5 py-0.5">
              Question {currentStep + 1} of {questions.length}
            </Badge>
            <Badge className="bg-amber-500/20 text-amber-400 font-bold border border-amber-500/30 text-xs px-2.5 py-0.5">
              +{quiz.xp_reward} XP Reward
            </Badge>
          </div>
          <CardTitle className="text-lg font-bold text-foreground mt-1">{quiz.title}</CardTitle>
        </div>

        {/* Lives & Streak Multipliers */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            {[1, 2, 3].map((heart) => (
              <Heart
                key={heart}
                className={`w-4 h-4 ${
                  heart <= lives ? 'text-rose-500 fill-rose-500 animate-pulse' : 'text-muted-foreground/30'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1 text-xs font-bold text-orange-400 bg-orange-500/10 px-2.5 py-1 rounded-xl border border-orange-500/30">
            <Flame className="w-4 h-4 fill-orange-400" />
            <span>Streak Multiplier</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6 sm:p-8 space-y-6">
        {/* Quiz Progress Bar */}
        <Progress value={progressPercent} className="h-2 bg-muted/60" />

        {/* Question Prompt */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <div className="text-lg sm:text-xl font-bold text-foreground leading-relaxed">
              {currentQuestion.prompt}
            </div>

            {/* Answer Controls: Multiple Choice & True/False */}
            {(currentQuestion.question_type === 'MULTIPLE_CHOICE' ||
              currentQuestion.question_type === 'TRUE_FALSE') && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {currentOptions.map((opt, i) => {
                  const isSelected = userAnswers[currentQuestion.id] === opt;
                  return (
                    <button
                      key={i}
                      onClick={() => handleSelectAnswer(currentQuestion.id, opt)}
                      className={`p-4 rounded-2xl border text-left font-semibold text-xs sm:text-sm transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-purple-600/20 border-purple-500 text-purple-300 ring-2 ring-purple-500/40 shadow-lg shadow-purple-500/10 font-bold'
                          : 'bg-muted/30 border-border/70 text-foreground hover:bg-purple-500/10 hover:border-purple-500/40'
                      }`}
                    >
                      <span>{opt}</span>
                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold ${
                          isSelected ? 'bg-purple-600 border-purple-400 text-white' : 'border-border/80 bg-card text-muted-foreground'
                        }`}
                      >
                        {isSelected ? '✓' : String.fromCharCode(65 + i)}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Answer Controls: Ordering */}
            {currentQuestion.question_type === 'ORDERING' && (
              <div className="space-y-2 pt-2">
                <p className="text-xs text-muted-foreground italic mb-2">
                  Rearrange items into correct sequence using ↑ and ↓ buttons:
                </p>
                {currentOptions.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-muted/40 border border-purple-500/30 text-xs sm:text-sm font-semibold text-foreground"
                  >
                    <span className="flex items-center gap-2">
                      <Badge variant="outline" className="w-6 h-6 rounded-full p-0 flex items-center justify-center text-[10px] border-purple-500/40 text-purple-400">
                        {idx + 1}
                      </Badge>
                      {item}
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        disabled={idx === 0}
                        onClick={() => handleMoveOrder(currentQuestion.id, currentOptions, idx, 'up')}
                      >
                        <MoveUp className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        disabled={idx === currentOptions.length - 1}
                        onClick={() => handleMoveOrder(currentQuestion.id, currentOptions, idx, 'down')}
                      >
                        <MoveDown className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-border/40">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrevQuestion}
            disabled={currentStep === 0}
            className="text-xs font-semibold"
          >
            Previous
          </Button>

          {currentStep < questions.length - 1 ? (
            <Button
              size="sm"
              onClick={handleNextQuestion}
              disabled={!isAnswered}
              className="text-xs font-bold gap-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white"
            >
              Next Question <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={!isAnswered || submitting}
              className="text-xs font-bold gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/20"
            >
              <Sparkles className="w-4 h-4" /> {submitting ? 'Evaluating...' : 'Submit Quiz'}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
