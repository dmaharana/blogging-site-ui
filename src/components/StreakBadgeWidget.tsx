import React from 'react';
import { User, UserBadge, Badge as BadgeType } from '../types';
import { Flame, Trophy, Award, Zap, Star } from 'lucide-react';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

interface StreakBadgeWidgetProps {
  user: User | null;
  nextLevelXP?: number;
  userBadges?: UserBadge[];
  onOpenDashboard?: () => void;
}

export function StreakBadgeWidget({ user, nextLevelXP = 100, userBadges = [], onOpenDashboard }: StreakBadgeWidgetProps) {
  if (!user) return null;

  const currentXP = user.xp || 0;
  const level = user.level || 1;
  const streak = user.current_streak || 0;

  // Calculate percentage to next level
  const prevLevelXP = Math.floor(100 * Math.pow(level - 1, 1.5));
  const levelTarget = nextLevelXP - prevLevelXP;
  const currentLevelProgress = Math.max(0, currentXP - prevLevelXP);
  const xpPercent = Math.min(100, Math.round((currentLevelProgress / (levelTarget || 100)) * 100));

  return (
    <TooltipProvider>
      <div className="flex items-center gap-3 bg-gradient-to-r from-purple-950/60 to-slate-900/80 border border-purple-500/30 rounded-2xl p-2.5 px-3.5 shadow-lg backdrop-blur-md">
        {/* Level Badge */}
        <div 
          onClick={onOpenDashboard}
          className="flex items-center gap-1.5 cursor-pointer hover:opacity-90 transition-opacity"
        >
          <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 ring-2 ring-amber-400/40">
            {level}
            <Star className="w-2.5 h-2.5 absolute -top-1 -right-1 text-yellow-300 fill-yellow-300 animate-pulse" />
          </div>
          <div className="flex flex-col min-w-[90px]">
            <div className="flex justify-between items-center text-[10px] font-bold text-slate-300 mb-0.5">
              <span className="text-amber-400">Lvl {level}</span>
              <span className="text-muted-foreground">{currentXP} XP</span>
            </div>
            <Progress value={xpPercent} className="h-1.5 bg-slate-800" />
          </div>
        </div>

        <div className="h-6 w-px bg-border/60" />

        {/* Streak Tracker */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center gap-1 cursor-pointer bg-orange-500/10 border border-orange-500/30 px-2.5 py-1 rounded-xl">
              <Flame className={`w-4 h-4 ${streak > 0 ? 'text-orange-400 fill-orange-400 animate-bounce' : 'text-slate-500'}`} />
              <span className="text-xs font-black text-orange-300">{streak}d</span>
            </div>
          </TooltipTrigger>
          <TooltipContent className="bg-slate-900 border-slate-700 text-xs">
            <p className="font-semibold text-orange-400">Daily Learning Streak</p>
            <p className="text-slate-300 text-[11px]">Complete a lesson or quiz daily to grow your streak!</p>
          </TooltipContent>
        </Tooltip>

        {/* Badges Overview */}
        {userBadges.length > 0 && (
          <div className="hidden sm:flex items-center gap-1 pl-1">
            {userBadges.slice(0, 3).map((ub) => (
              <Tooltip key={ub.id}>
                <TooltipTrigger asChild>
                  <span className="text-base leading-none cursor-pointer hover:scale-125 transition-transform p-1 bg-slate-800/80 rounded-lg border border-slate-700">
                    {ub.badge?.icon_url || '🏆'}
                  </span>
                </TooltipTrigger>
                <TooltipContent className="bg-slate-900 border-slate-700 text-xs">
                  <p className="font-bold text-purple-300">{ub.badge?.name}</p>
                  <p className="text-slate-300 text-[11px]">{ub.badge?.description}</p>
                </TooltipContent>
              </Tooltip>
            ))}
            {userBadges.length > 3 && (
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5 font-bold cursor-pointer" onClick={onOpenDashboard}>
                +{userBadges.length - 3}
              </Badge>
            )}
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
