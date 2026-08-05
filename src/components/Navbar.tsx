import React from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { User, UserBadge } from '../types';
import { StreakBadgeWidget } from './StreakBadgeWidget';
import {
  Search,
  LayoutGrid,
  List,
  Plus,
  LogIn,
  LogOut,
  Cpu,
  User as UserIcon,
  BookOpen,
  Activity,
  GraduationCap,
  FileText,
  History,
  HelpCircle,
} from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  activeTab: 'lms' | 'quiz' | 'blog' | 'history';
  onTabChange: (tab: 'lms' | 'quiz' | 'blog' | 'history') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  scope: 'all' | 'mine';
  onScopeChange: (scope: 'all' | 'mine') => void;
  userBadges?: UserBadge[];
  onOpenLogin: () => void;
  onOpenNewPost: () => void;
  onOpenNewCourse?: () => void;
  onOpenNewQuiz?: () => void;
  onOpenMCPToken: () => void;
  onOpenAuditLogs: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  viewMode,
  onViewModeChange,
  scope,
  onScopeChange,
  userBadges = [],
  onOpenLogin,
  onOpenNewPost,
  onOpenNewCourse,
  onOpenNewQuiz,
  onOpenMCPToken,
  onOpenAuditLogs,
  onLogout,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand logo & Main Section Tabs */}
        <div className="flex items-center gap-6 shrink-0">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => onTabChange('lms')}>
            <div className="p-2 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-emerald-500 text-white shadow-lg shadow-purple-500/20">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-foreground bg-gradient-to-r from-purple-300 via-white to-emerald-300 bg-clip-text text-transparent">
                AGY Platform
              </h1>
              <span className="text-[10px] text-purple-300/80 block -mt-1 font-medium">
                Gamified LMS & Engineering Blogs
              </span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="hidden md:flex items-center p-1 rounded-xl bg-muted/40 border border-border/50 text-xs">
            <button
              onClick={() => onTabChange('lms')}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                activeTab === 'lms'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" /> LMS Courses
            </button>

            <button
              onClick={() => onTabChange('quiz')}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                activeTab === 'quiz'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black shadow-md'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" /> Quiz Arena
            </button>

            <button
              onClick={() => onTabChange('blog')}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                activeTab === 'blog'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Blog Feed
            </button>

            {currentUser && (
              <button
                onClick={() => onTabChange('history')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                  activeTab === 'history'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <History className="w-3.5 h-3.5" /> My History & Badges
              </button>
            )}
          </div>
        </div>

        {/* Gamification Widget or Search */}
        <div className="flex-1 max-w-sm mx-2 flex justify-center">
          {currentUser ? (
            <StreakBadgeWidget
              user={currentUser}
              userBadges={userBadges}
              onOpenDashboard={() => onTabChange('history')}
            />
          ) : (
            <div className="w-full relative hidden sm:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="Search blogs or courses..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-9 h-9 text-xs bg-muted/40 border-border/50 rounded-xl"
              />
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {activeTab === 'blog' && (
            <div className="hidden sm:flex items-center p-1 rounded-xl bg-muted/50 border border-border/50">
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="icon"
                className="h-7 w-7 rounded-lg text-xs"
                onClick={() => onViewModeChange('grid')}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="icon"
                className="h-7 w-7 rounded-lg text-xs"
                onClick={() => onViewModeChange('list')}
              >
                <List className="w-3.5 h-3.5" />
              </Button>
            </div>
          )}

          {/* Authenticated Controls */}
          {currentUser ? (
            <>
              {/* Audit Logs Button (For Admin) */}
              {currentUser.role === 'admin' && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 text-xs gap-1.5 border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/15 text-emerald-300 font-medium rounded-xl"
                  onClick={onOpenAuditLogs}
                  title="View Audit Logs"
                >
                  <Activity className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden lg:inline">Audit Logs</span>
                </Button>
              )}

              {/* MCP Token Button */}
              <Button
                variant="outline"
                size="sm"
                className="h-9 text-xs gap-1.5 border-purple-500/30 bg-purple-500/5 hover:bg-purple-500/15 text-purple-300 font-medium rounded-xl"
                onClick={onOpenMCPToken}
                title="Manage Application Token for MCP"
              >
                <Cpu className="w-3.5 h-3.5 text-purple-400" />
                <span className="hidden md:inline">MCP Token</span>
              </Button>

              {/* Create Post / Course / Quiz Button */}
              {activeTab === 'lms' ? (
                <Button
                  size="sm"
                  className="h-9 text-xs font-semibold gap-1.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-500 text-white rounded-xl shadow-md hover:opacity-95"
                  onClick={onOpenNewCourse}
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">New Course</span>
                </Button>
              ) : activeTab === 'quiz' ? (
                <Button
                  size="sm"
                  className="h-9 text-xs font-bold gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 rounded-xl shadow-md hover:opacity-95"
                  onClick={onOpenNewQuiz}
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">New Quiz</span>
                </Button>
              ) : (
                <Button
                  size="sm"
                  className="h-9 text-xs font-semibold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-md"
                  onClick={onOpenNewPost}
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">New Post</span>
                </Button>
              )}

              {/* User Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="p-1 h-9 rounded-full hover:bg-muted">
                    <Avatar className="w-7 h-7 border border-border">
                      <AvatarImage src={currentUser.avatar_url} />
                      <AvatarFallback><UserIcon className="w-3.5 h-3.5" /></AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 border-border/50 bg-background/95 backdrop-blur-xl">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-semibold leading-none flex items-center gap-1.5">
                        {currentUser.name}
                        {currentUser.role === 'admin' && (
                          <Badge variant="default" className="bg-emerald-600 text-white text-[9px] px-1 py-0">
                            Admin
                          </Badge>
                        )}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground truncate">{currentUser.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onTabChange('lms')} className="cursor-pointer text-xs gap-2">
                    <GraduationCap className="w-4 h-4 text-purple-400" /> LMS Courses
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onTabChange('history')} className="cursor-pointer text-xs gap-2">
                    <History className="w-4 h-4 text-amber-400" /> Learning History
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onOpenMCPToken} className="cursor-pointer text-xs gap-2">
                    <Cpu className="w-4 h-4 text-blue-400" /> MCP App Token
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onLogout} className="cursor-pointer text-xs gap-2 text-destructive focus:text-destructive">
                    <LogOut className="w-4 h-4" /> Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Button
              size="sm"
              className="h-9 text-xs font-semibold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-md"
              onClick={onOpenLogin}
            >
              <LogIn className="w-4 h-4" /> Sign In
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};
