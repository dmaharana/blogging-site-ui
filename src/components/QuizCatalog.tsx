import React, { useState } from 'react';
import { User } from '../types';
import { QuizSummary } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { HelpCircle, Zap, Search, Plus, CheckCircle2, Trophy, Edit3, Trash2, PlayCircle, Sparkles } from 'lucide-react';
import { Input } from './ui/input';

interface QuizCatalogProps {
  quizzes: QuizSummary[];
  currentUser: User | null;
  onSelectQuiz: (quiz: QuizSummary) => void;
  onOpenLogin: () => void;
  onOpenNewQuiz: () => void;
  onOpenEditQuiz: (quiz: QuizSummary) => void;
  onDeleteQuiz: (quizId: string) => void;
}

export function QuizCatalog({
  quizzes,
  currentUser,
  onSelectQuiz,
  onOpenLogin,
  onOpenNewQuiz,
  onOpenEditQuiz,
  onDeleteQuiz,
}: QuizCatalogProps) {
  const [search, setSearch] = useState('');

  const filteredQuizzes = quizzes.filter((q) => {
    return (
      q.title.toLowerCase().includes(search.toLowerCase()) ||
      (q.description && q.description.toLowerCase().includes(search.toLowerCase()))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-400">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Interactive Quiz Arena</h2>
            <p className="text-xs text-muted-foreground">
              Test your engineering skills with standalone and module-level quizzes.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1 sm:flex-none">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search quizzes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-xs rounded-xl bg-card border-border/60"
            />
          </div>

          <Button
            onClick={currentUser ? onOpenNewQuiz : onOpenLogin}
            size="sm"
            className="h-9 text-xs font-semibold gap-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600 text-slate-950 font-bold rounded-xl shadow-md hover:opacity-95 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create Quiz</span>
          </Button>
        </div>
      </div>

      {/* Quizzes Grid */}
      {filteredQuizzes.length === 0 ? (
        <div className="text-center py-16 p-6 rounded-3xl border border-dashed border-border/60 bg-muted/20 space-y-3">
          <HelpCircle className="w-10 h-10 text-muted-foreground mx-auto" />
          <p className="text-sm font-semibold text-muted-foreground">No quizzes found.</p>
          <Button
            size="sm"
            onClick={currentUser ? onOpenNewQuiz : onOpenLogin}
            className="text-xs rounded-xl gap-1.5 bg-amber-500 text-slate-950 font-bold"
          >
            <Plus className="w-4 h-4" /> Create First Quiz
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredQuizzes.map((quiz) => (
            <Card
              key={quiz.id}
              className="group overflow-hidden border border-border/60 bg-card/80 backdrop-blur-md rounded-3xl hover:border-amber-500/50 hover:shadow-2xl hover:shadow-amber-500/10 transition-all flex flex-col justify-between"
            >
              <div>
                <CardHeader className="p-5 pb-3">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <Badge variant="outline" className="text-[10px] border-purple-500/30 text-purple-300 bg-purple-500/10">
                      {quiz.course_id ? 'Course Quiz' : 'Standalone Quiz'}
                    </Badge>
                    {quiz.has_passed && (
                      <Badge className="bg-emerald-600 text-white font-bold text-[10px] gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Passed ({quiz.highest_score}%)
                      </Badge>
                    )}
                  </div>

                  <CardTitle className="text-lg font-bold text-foreground line-clamp-1 group-hover:text-amber-300 transition-colors">
                    {quiz.title}
                  </CardTitle>
                  <CardDescription className="text-xs text-muted-foreground line-clamp-2 mt-1">
                    {quiz.description || 'Test your understanding and earn XP points.'}
                  </CardDescription>
                </CardHeader>
              </div>

              <CardContent className="p-5 pt-0 space-y-4">
                {/* Meta stats */}
                <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/40">
                  <span className="flex items-center gap-1 font-semibold text-foreground">
                    <HelpCircle className="w-3.5 h-3.5 text-purple-400" /> {quiz.question_count || 0} Questions
                  </span>
                  <span className="flex items-center gap-1 font-bold text-amber-400">
                    <Zap className="w-3.5 h-3.5 fill-amber-400" /> +{quiz.xp_reward || 100} XP
                  </span>
                  <span className="flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5 text-slate-400" /> Pass: {quiz.passing_score}%
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => onSelectQuiz(quiz)}
                    className="flex-1 text-xs font-bold gap-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600 text-slate-950 rounded-xl shadow-md hover:opacity-95"
                  >
                    <PlayCircle className="w-4 h-4" /> Start Quiz
                  </Button>

                  {currentUser && (
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-amber-400 hover:bg-amber-500/20 rounded-xl"
                        title="Edit Quiz"
                        onClick={() => onOpenEditQuiz(quiz)}
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-destructive hover:bg-destructive/20 rounded-xl"
                        title="Delete Quiz"
                        onClick={() => onDeleteQuiz(quiz.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
