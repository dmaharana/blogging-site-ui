import React, { useState, useEffect } from 'react';
import { GamificationData, LearningHistoryLog, QuizAttempt, UserBadge } from '../types';
import { fetchGamificationData, fetchLearningHistory } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import {
  Trophy,
  Flame,
  CheckCircle2,
  Sparkles,
  Award,
  Clock,
  Zap,
  Activity,
  BookOpen,
  HelpCircle,
} from 'lucide-react';
import { toast } from 'sonner';

export function LearningHistory() {
  const [data, setData] = useState<GamificationData | null>(null);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistoryData = async () => {
    setLoading(true);
    try {
      const gamRes = await fetchGamificationData();
      setData(gamRes);
      const histRes = await fetchLearningHistory();
      setQuizAttempts(histRes.quiz_attempts || []);
    } catch (err: any) {
      toast.error('Failed to load learning history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistoryData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4 py-8">
        <div className="h-32 bg-muted/40 animate-pulse rounded-3xl" />
        <div className="h-64 bg-muted/40 animate-pulse rounded-3xl" />
      </div>
    );
  }

  if (!data) return null;

  const user = data.user;
  const level = data.level;
  const nextLevelXP = data.next_level_xp;
  const prevLevelXP = Math.floor(100 * Math.pow(level - 1, 1.5));
  const levelTarget = nextLevelXP - prevLevelXP;
  const currentLevelProgress = Math.max(0, (user.xp || 0) - prevLevelXP);
  const xpPercent = Math.min(100, Math.round((currentLevelProgress / (levelTarget || 100)) * 100));

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Overview Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="border border-purple-500/30 bg-gradient-to-br from-purple-950/40 to-slate-900/60 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Total XP</span>
            <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 mt-1">{user.xp || 0} XP</div>
          <p className="text-[10px] text-muted-foreground mt-1">Level {level} Progress: {xpPercent}%</p>
        </Card>

        <Card className="border border-orange-500/30 bg-gradient-to-br from-orange-950/40 to-slate-900/60 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Active Streak</span>
            <Flame className="w-4 h-4 text-orange-400 fill-orange-400" />
          </div>
          <div className="text-2xl font-black text-orange-400 mt-1">{user.current_streak || 0} Days</div>
          <p className="text-[10px] text-muted-foreground mt-1">Last active: {user.last_active_date || 'Today'}</p>
        </Card>

        <Card className="border border-emerald-500/30 bg-gradient-to-br from-emerald-950/40 to-slate-900/60 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Badges Unlocked</span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-1">
            {(data.user_badges || []).length} / {(data.all_badges || []).length}
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">Achievements earned</p>
        </Card>

        <Card className="border border-blue-500/30 bg-gradient-to-br from-blue-950/40 to-slate-900/60 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Quiz Attempts</span>
            <HelpCircle className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-blue-400 mt-1">{(quizAttempts || []).length}</div>
          <p className="text-[10px] text-muted-foreground mt-1">Completed evaluations</p>
        </Card>
      </div>

      {/* Badges Showcase Grid */}
      <Card className="border border-border/60 bg-card/70 backdrop-blur-md rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" /> Earned Badges & Achievements
            </h3>
            <p className="text-xs text-muted-foreground">Unlock rewards by completing courses, maintaining streaks, and scoring 100% on quizzes.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(data.all_badges || []).map((b) => {
            const userBadge = (data.user_badges || []).find((ub) => ub.badge_id === b.id);
            const isUnlocked = !!userBadge;
            return (
              <div
                key={b.id}
                className={`p-4 rounded-2xl border flex items-start gap-3.5 transition-all ${
                  isUnlocked
                    ? 'bg-purple-950/30 border-purple-500/40 shadow-lg shadow-purple-500/5'
                    : 'bg-muted/20 border-border/40 opacity-50 grayscale'
                }`}
              >
                <div className="text-3xl p-2 rounded-xl bg-slate-900/80 border border-slate-800 shrink-0">
                  {b.icon_url}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-xs sm:text-sm text-foreground">{b.name}</h4>
                    {isUnlocked && <Badge className="bg-emerald-600 text-white text-[9px] px-1.5 py-0">Unlocked</Badge>}
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-tight">{b.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Timeline of Learning History Activity */}
      <Card className="border border-border/60 bg-card/70 backdrop-blur-md rounded-3xl p-6 sm:p-8 space-y-6">
        <div>
          <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Activity className="w-5 h-5 text-purple-400" /> Activity Log & Learning Timeline
          </h3>
          <p className="text-xs text-muted-foreground">Detailed record of completed lessons, quiz submissions, and XP rewards.</p>
        </div>

        {(!data.learning_history || data.learning_history.length === 0) ? (
          <div className="text-center py-10 text-xs text-muted-foreground">
            No activity logged yet. Complete a lesson or quiz to see your timeline!
          </div>
        ) : (
          <div className="relative border-l-2 border-purple-500/30 ml-4 space-y-6">
            {(data.learning_history || []).map((log) => (
              <div key={log.id} className="relative pl-6 space-y-1">
                <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-slate-950 border-2 border-purple-400 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-foreground">{log.description}</span>
                  {log.xp_earned > 0 && (
                    <Badge className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px]">
                      +{log.xp_earned} XP
                    </Badge>
                  )}
                </div>
                <div className="text-[11px] text-muted-foreground flex items-center gap-2">
                  <Clock className="w-3 h-3 text-slate-500" />
                  {new Date(log.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
