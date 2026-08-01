import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { BlogCard } from './components/BlogCard';
import { BlogListItem } from './components/BlogListItem';
import { LoginModal } from './components/LoginModal';
import { BlogEditorModal } from './components/BlogEditorModal';
import { BlogDetailModal } from './components/BlogDetailModal';
import { MCPTokenModal } from './components/MCPTokenModal';
import { AuditLogsModal } from './components/AuditLogsModal';
import { CourseCatalog } from './components/CourseCatalog';
import { CourseDetailView } from './components/CourseDetailView';
import { LearningHistory } from './components/LearningHistory';
import { Toaster } from './components/ui/sonner';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { BlogData, User, Course, UserBadge } from './types';
import {
  fetchCurrentUser,
  fetchBlogs,
  deleteBlog,
  logoutUser,
  fetchCourses,
  fetchGamificationData,
} from './lib/api';
import {
  Sparkles,
  BookOpen,
  Search,
  Plus,
  LogIn,
  Cpu,
  RefreshCw,
  Activity,
  GraduationCap,
  Trophy,
  Flame,
  Award,
} from 'lucide-react';
import { toast } from 'sonner';

export function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userBadges, setUserBadges] = useState<UserBadge[]>([]);

  // Navigation State
  const [activeTab, setActiveTab] = useState<'lms' | 'blog' | 'history'>('lms');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // Blogging State
  const [blogs, setBlogs] = useState<BlogData[]>([]);
  const [loadingBlogs, setLoadingBlogs] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [scope, setScope] = useState<'all' | 'mine'>('all');

  // LMS Courses State
  const [courses, setCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  // Modals state
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [editorModalOpen, setEditorModalOpen] = useState(false);
  const [blogToEdit, setBlogToEdit] = useState<BlogData | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [blogToView, setBlogToView] = useState<BlogData | null>(null);
  const [mcpModalOpen, setMcpModalOpen] = useState(false);
  const [auditModalOpen, setAuditModalOpen] = useState(false);

  // Check auth & fetch gamification info
  const loadUserAndGamification = async () => {
    const res = await fetchCurrentUser();
    if (res.authenticated && res.user) {
      setCurrentUser(res.user);
      try {
        const gam = await fetchGamificationData();
        setUserBadges(gam.user_badges || []);
        if (gam.user) {
          setCurrentUser(gam.user);
        }
      } catch (e) {
        // quiet
      }
    }
  };

  useEffect(() => {
    loadUserAndGamification();
  }, []);

  // Load LMS Courses
  const loadCourses = async () => {
    setLoadingCourses(true);
    try {
      const data = await fetchCourses();
      setCourses(data);
    } catch (err) {
      toast.error('Failed to load courses');
    } finally {
      setLoadingCourses(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, [currentUser]);

  // Load blogs
  const loadBlogs = async () => {
    setLoadingBlogs(true);
    try {
      const data = await fetchBlogs(searchQuery, scope);
      setBlogs(data);
    } catch (err) {
      toast.error('Failed to load blog posts');
    } finally {
      setLoadingBlogs(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'blog') {
      const timer = setTimeout(() => {
        loadBlogs();
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [searchQuery, scope, currentUser, activeTab]);

  const handleLogout = async () => {
    await logoutUser();
    setCurrentUser(null);
    setUserBadges([]);
    setScope('all');
    setSelectedCourse(null);
    toast.info('Signed out successfully');
  };

  const handleOpenNewPost = () => {
    if (!currentUser) {
      setLoginModalOpen(true);
      return;
    }
    setBlogToEdit(null);
    setEditorModalOpen(true);
  };

  const handleOpenEditPost = (blog: BlogData) => {
    setBlogToEdit(blog);
    setEditorModalOpen(true);
  };

  const handleOpenViewPost = (blog: BlogData) => {
    setBlogToView(blog);
    setDetailModalOpen(true);
  };

  const handleDeletePost = async (blogId: string) => {
    if (!window.confirm('Are you sure you want to delete this blog post?')) return;
    try {
      await deleteBlog(blogId);
      toast.success('Blog post deleted');
      loadBlogs();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete blog post');
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-purple-500/30">
      <Toaster position="top-right" richColors />

      {/* Navigation Header */}
      <Navbar
        currentUser={currentUser}
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          if (tab !== 'lms') setSelectedCourse(null);
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        scope={scope}
        onScopeChange={setScope}
        userBadges={userBadges}
        onOpenLogin={() => setLoginModalOpen(true)}
        onOpenNewPost={handleOpenNewPost}
        onOpenMCPToken={() => setMcpModalOpen(true)}
        onOpenAuditLogs={() => setAuditModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-border/40 bg-gradient-to-b from-purple-950/30 via-background to-background py-8 px-4 sm:px-6 lg:px-8">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="border-purple-500/40 text-purple-300 text-xs px-3 py-1 bg-purple-500/10">
                <GraduationCap className="w-3.5 h-3.5 mr-1" /> Gamified Learning Management System
              </Badge>
              <Badge variant="outline" className="border-emerald-500/40 text-emerald-400 text-xs px-3 py-1 bg-emerald-500/10">
                <Cpu className="w-3.5 h-3.5 mr-1" /> Go Backend & Bun ORM
              </Badge>
              <Badge variant="outline" className="border-amber-500/40 text-amber-300 text-xs px-3 py-1 bg-amber-500/10">
                <Trophy className="w-3.5 h-3.5 mr-1" /> Real-time XP & Streak Multipliers
              </Badge>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              {activeTab === 'lms'
                ? 'Master Engineering & Earn Real-Time XP'
                : activeTab === 'blog'
                ? 'Developer Insights & Tech Blog'
                : 'Your Learning Dashboard & Badges'}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Interactive Video/Audio/Markdown lessons, server-evaluated quizzes, achievement badges, and engineering blogs.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            {currentUser ? (
              <div className="p-4 rounded-2xl border border-border/60 bg-card/80 backdrop-blur-md space-y-2 min-w-[260px]">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Signed in as</span>
                  <Badge variant="outline" className="capitalize text-[10px]">{currentUser.role}</Badge>
                </div>
                <div className="font-bold text-sm text-foreground truncate">{currentUser.name}</div>
                <div className="flex items-center justify-between text-xs font-bold pt-1 border-t border-border/40">
                  <span className="text-amber-400 flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5" /> Lvl {currentUser.level || 1} ({currentUser.xp || 0} XP)
                  </span>
                  <span className="text-orange-400 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 fill-orange-400" /> {currentUser.current_streak || 0}d Streak
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl border border-border/60 bg-card/80 backdrop-blur-md space-y-3 min-w-[260px]">
                <div className="text-xs text-muted-foreground">
                  Sign in to track course progress & unlock badges
                </div>
                <Button
                  size="sm"
                  className="w-full text-xs font-semibold gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md hover:from-purple-700 hover:to-indigo-700"
                  onClick={() => setLoginModalOpen(true)}
                >
                  <LogIn className="w-4 h-4" /> Sign In / Dev Login
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Tab 1: LMS Courses Catalog or Course Detail */}
        {activeTab === 'lms' && (
          selectedCourse ? (
            <CourseDetailView
              courseIdOrSlug={selectedCourse.id}
              currentUser={currentUser}
              onBack={() => setSelectedCourse(null)}
              onOpenLogin={() => setLoginModalOpen(true)}
              onUserUpdate={(updatedUser) => {
                setCurrentUser(updatedUser);
                loadUserAndGamification();
              }}
            />
          ) : (
            <CourseCatalog
              courses={courses}
              currentUser={currentUser}
              onSelectCourse={(course) => setSelectedCourse(course)}
              onOpenLogin={() => setLoginModalOpen(true)}
            />
          )
        )}

        {/* Tab 2: Blog Feed */}
        {activeTab === 'blog' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 flex-wrap pb-2 border-b border-border/40">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-400" />
                <h3 className="text-xl font-bold tracking-tight text-foreground">
                  {scope === 'mine' ? 'My Blog Posts' : searchQuery ? `Search Results for "${searchQuery}"` : 'All Blog Posts'}
                </h3>
                <Badge variant="secondary" className="text-xs font-semibold px-2.5 py-0.5">
                  {blogs.length} {blogs.length === 1 ? 'post' : 'posts'}
                </Badge>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs gap-1.5 border-border/60"
                onClick={loadBlogs}
                disabled={loadingBlogs}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingBlogs ? 'animate-spin' : ''}`} /> Refresh
              </Button>
            </div>

            {loadingBlogs && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-8">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-56 rounded-2xl bg-muted/40 animate-pulse border border-border/40" />
                ))}
              </div>
            )}

            {!loadingBlogs && blogs.length === 0 && (
              <div className="text-center py-16 px-4 rounded-3xl border border-dashed border-border/60 bg-muted/20 space-y-4 max-w-md mx-auto">
                <Search className="w-8 h-8 mx-auto text-muted-foreground" />
                <h4 className="text-lg font-bold text-foreground">No Blog Posts Found</h4>
                {currentUser && (
                  <Button size="sm" className="text-xs font-semibold gap-1.5 mt-2" onClick={handleOpenNewPost}>
                    <Plus className="w-4 h-4" /> Create First Blog Post
                  </Button>
                )}
              </div>
            )}

            {!loadingBlogs && blogs.length > 0 && (
              viewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {blogs.map((blog) => (
                    <BlogCard
                      key={blog.id}
                      blog={blog}
                      currentUser={currentUser}
                      onView={handleOpenViewPost}
                      onEdit={handleOpenEditPost}
                      onDelete={handleDeletePost}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {blogs.map((blog) => (
                    <BlogListItem
                      key={blog.id}
                      blog={blog}
                      currentUser={currentUser}
                      onView={handleOpenViewPost}
                      onEdit={handleOpenEditPost}
                      onDelete={handleDeletePost}
                    />
                  ))}
                </div>
              )
            )}
          </div>
        )}

        {/* Tab 3: Learning History & Gamification Dashboard */}
        {activeTab === 'history' && (
          currentUser ? (
            <LearningHistory />
          ) : (
            <div className="text-center py-16 space-y-4">
              <h3 className="text-xl font-bold">Please Sign In to View Your Learning History</h3>
              <Button onClick={() => setLoginModalOpen(true)} className="gap-2">
                <LogIn className="w-4 h-4" /> Sign In
              </Button>
            </div>
          )
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 py-6 text-center text-xs text-muted-foreground bg-muted/10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>AGY Gamified Learning & Blogging Platform • Go + Bun ORM + React</span>
          <span>Google & GitHub OAuth • Real-Time XP & Streaks • Official Go MCP SDK</span>
        </div>
      </footer>

      {/* Modals */}
      <LoginModal
        open={loginModalOpen}
        onOpenChange={setLoginModalOpen}
        onSuccess={(user) => {
          setCurrentUser(user);
          loadUserAndGamification();
          toast.success(`Welcome back, ${user.name}!`);
        }}
      />

      <BlogEditorModal
        open={editorModalOpen}
        onOpenChange={setEditorModalOpen}
        blogToEdit={blogToEdit}
        onSuccess={loadBlogs}
      />

      <BlogDetailModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        blog={blogToView}
        currentUser={currentUser}
        onEdit={handleOpenEditPost}
        onDelete={handleDeletePost}
      />

      <MCPTokenModal
        open={mcpModalOpen}
        onOpenChange={setMcpModalOpen}
        user={currentUser}
        onUserUpdate={setCurrentUser}
      />

      <AuditLogsModal open={auditModalOpen} onOpenChange={setAuditModalOpen} />
    </div>
  );
}

export default App;
