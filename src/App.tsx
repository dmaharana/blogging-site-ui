import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { BlogCard } from './components/BlogCard';
import { BlogListItem } from './components/BlogListItem';
import { LoginModal } from './components/LoginModal';
import { BlogEditorModal } from './components/BlogEditorModal';
import { BlogDetailModal } from './components/BlogDetailModal';
import { MCPTokenModal } from './components/MCPTokenModal';
import { AuditLogsModal } from './components/AuditLogsModal';
import { Toaster } from './components/ui/sonner';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { BlogData, User } from './types';
import { fetchCurrentUser, fetchBlogs, deleteBlog, logoutUser } from './lib/api';
import {
  Sparkles,
  BookOpen,
  Search,
  Plus,
  LogIn,
  Cpu,
  RefreshCw,
  Activity,
} from 'lucide-react';
import { toast } from 'sonner';

export function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [blogs, setBlogs] = useState<BlogData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [scope, setScope] = useState<'all' | 'mine'>('all');

  // Modals state
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [editorModalOpen, setEditorModalOpen] = useState(false);
  const [blogToEdit, setBlogToEdit] = useState<BlogData | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [blogToView, setBlogToView] = useState<BlogData | null>(null);
  const [mcpModalOpen, setMcpModalOpen] = useState(false);
  const [auditModalOpen, setAuditModalOpen] = useState(false);

  // Check auth state on mount
  useEffect(() => {
    const initAuth = async () => {
      const res = await fetchCurrentUser();
      if (res.authenticated && res.user) {
        setCurrentUser(res.user);
      }
    };
    initAuth();
  }, []);

  // Fetch blogs on search, scope, or user change
  const loadBlogs = async () => {
    setLoading(true);
    try {
      const data = await fetchBlogs(searchQuery, scope);
      setBlogs(data);
    } catch (err) {
      toast.error('Failed to load blog posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBlogs();
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery, scope, currentUser]);

  const handleLogout = async () => {
    await logoutUser();
    setCurrentUser(null);
    setScope('all');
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
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        scope={scope}
        onScopeChange={setScope}
        onOpenLogin={() => setLoginModalOpen(true)}
        onOpenNewPost={handleOpenNewPost}
        onOpenMCPToken={() => setMcpModalOpen(true)}
        onOpenAuditLogs={() => setAuditModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Hero / Information Banner */}
      <section className="relative overflow-hidden border-b border-border/40 bg-gradient-to-b from-purple-950/20 via-background to-background py-10 px-4 sm:px-6 lg:px-8">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="border-purple-500/40 text-purple-300 text-xs px-3 py-1 bg-purple-500/10">
                <Sparkles className="w-3.5 h-3.5 mr-1" /> Powered by Go, Bun ORM & SQLite
              </Badge>
              <Badge variant="outline" className="border-emerald-500/40 text-emerald-400 text-xs px-3 py-1 bg-emerald-500/10">
                <Cpu className="w-3.5 h-3.5 mr-1" /> Official Go MCP SDK (`mark3labs/mcp-go`)
              </Badge>
              <Badge variant="outline" className="border-blue-500/40 text-blue-300 text-xs px-3 py-1 bg-blue-500/10">
                <Activity className="w-3.5 h-3.5 mr-1" /> Audit Logging Active
              </Badge>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Discover & Share Developer Insights
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Read public engineering blogs with full Markdown support or sign in to publish articles, track audit logs, and let AI agents interact via MCP tools.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            {currentUser ? (
              <div className="p-4 rounded-2xl border border-border/60 bg-card/80 backdrop-blur-md space-y-1.5 min-w-[240px]">
                <div className="text-xs text-muted-foreground flex items-center justify-between">
                  <span>Logged in as</span>
                  {currentUser.role === 'admin' ? (
                    <Badge className="bg-emerald-600 text-white text-[10px]">Admin Access</Badge>
                  ) : (
                    <Badge variant="outline" className="capitalize text-[10px]">{currentUser.role}</Badge>
                  )}
                </div>
                <div className="font-bold text-sm text-foreground truncate">{currentUser.name}</div>
                <div className="text-[11px] text-purple-300 flex items-center gap-1 cursor-pointer hover:underline" onClick={() => setMcpModalOpen(true)}>
                  <Cpu className="w-3 h-3" /> MCP Token: {currentUser.app_token ? 'Configured' : 'Not Generated'}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl border border-border/60 bg-card/80 backdrop-blur-md space-y-3 min-w-[260px]">
                <div className="text-xs text-muted-foreground">
                  Reading as Guest (Public Blogs only)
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
        {/* Controls and Stats Header */}
        <div className="flex items-center justify-between gap-4 flex-wrap pb-2 border-b border-border/40">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            <h3 className="text-xl font-bold tracking-tight text-foreground">
              {scope === 'mine' ? 'My Blog Posts' : searchQuery ? `Search Results for "${searchQuery}"` : 'All Blog Posts'}
            </h3>
            <Badge variant="secondary" className="text-xs font-semibold px-2.5 py-0.5">
              {blogs.length} {blogs.length === 1 ? 'post' : 'posts'}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs gap-1.5 border-border/60"
              onClick={loadBlogs}
              disabled={loading}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-56 rounded-2xl bg-muted/40 animate-pulse border border-border/40" />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && blogs.length === 0 && (
          <div className="text-center py-16 px-4 rounded-3xl border border-dashed border-border/60 bg-muted/20 space-y-4 max-w-md mx-auto">
            <div className="p-4 rounded-full bg-muted/60 text-muted-foreground inline-block">
              <Search className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h4 className="text-lg font-bold text-foreground">No Blog Posts Found</h4>
              <p className="text-xs text-muted-foreground">
                {searchQuery
                  ? `No posts matching keyword "${searchQuery}". Try a different term.`
                  : scope === 'mine'
                  ? "You haven't created any blog posts yet."
                  : 'No public blog posts available at the moment.'}
              </p>
            </div>
            {currentUser && (
              <Button size="sm" className="text-xs font-semibold gap-1.5 mt-2" onClick={handleOpenNewPost}>
                <Plus className="w-4 h-4" /> Create First Blog Post
              </Button>
            )}
          </div>
        )}

        {/* Blog Feed Grid / List View */}
        {!loading && blogs.length > 0 && (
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
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 py-6 text-center text-xs text-muted-foreground bg-muted/10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Blogging Platform with Go, Bun ORM, SQLite & Official Go MCP SDK (`mark3labs/mcp-go`)</span>
          <span>Role-Based Access Control • Audit Logging Table • Google & GitHub SSO</span>
        </div>
      </footer>

      {/* Modals */}
      <LoginModal
        open={loginModalOpen}
        onOpenChange={setLoginModalOpen}
        onSuccess={(user) => {
          setCurrentUser(user);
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

      <AuditLogsModal
        open={auditModalOpen}
        onOpenChange={setAuditModalOpen}
      />
    </div>
  );
}

export default App;
