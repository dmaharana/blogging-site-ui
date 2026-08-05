import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { BlogData, User } from '../types';
import { Calendar, User as UserIcon, Globe, Lock, Edit3, Trash2, ShieldCheck, Tag, Video } from 'lucide-react';
import { format } from 'date-fns';

interface BlogDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  blog: BlogData | null;
  currentUser: User | null;
  onEdit: (blog: BlogData) => void;
  onDelete: (blogId: string) => void;
}

export const BlogDetailModal: React.FC<BlogDetailModalProps> = ({
  open,
  onOpenChange,
  blog,
  currentUser,
  onEdit,
  onDelete,
}) => {
  if (!blog) return null;

  const isOwner = currentUser?.id === blog.author.id;
  const isAdmin = currentUser?.role === 'admin';
  const canModify = isOwner || isAdmin;

  const formattedDate = blog.created_at ? format(new Date(blog.created_at), 'PPP') : 'Recently';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl border-border/40 bg-background/95 backdrop-blur-xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-3 pb-3 border-b border-border/50 pr-10">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Badge variant={blog.is_public ? 'outline' : 'secondary'} className="text-[11px] gap-1 px-2.5 py-0.5">
                {blog.is_public ? <Globe className="w-3 h-3 text-emerald-400" /> : <Lock className="w-3 h-3 text-amber-400" />}
                {blog.is_public ? 'Public Article' : 'Private Draft'}
              </Badge>
              {canModify && (
                <Badge variant="default" className="bg-primary/20 text-primary border border-primary/30 text-[10px]">
                  {isAdmin ? 'Admin Edit Access' : 'Owner'}
                </Badge>
              )}
            </div>

            {canModify && (
              <div className="flex items-center gap-2.5 mr-4">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs gap-1.5 border-border/70 hover:bg-muted"
                  onClick={() => {
                    onOpenChange(false);
                    onEdit(blog);
                  }}
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="h-8 text-xs gap-1.5"
                  onClick={() => {
                    onOpenChange(false);
                    onDelete(blog.id);
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </Button>
              </div>
            )}
          </div>

          <DialogTitle className="text-2xl font-bold tracking-tight text-foreground leading-snug">
            {blog.title}
          </DialogTitle>

          {/* Author metadata bar */}
          <div className="flex items-center gap-3 pt-1 text-xs text-muted-foreground flex-wrap">
            <div className="flex items-center gap-2">
              <Avatar className="w-7 h-7 border border-border">
                <AvatarImage src={blog.author.avatar_url} />
                <AvatarFallback><UserIcon className="w-3.5 h-3.5" /></AvatarFallback>
              </Avatar>
              <div className="flex items-center gap-1.5 font-medium text-foreground">
                <span>{blog.author.name}</span>
                {blog.author.role === 'admin' ? (
                  <Badge variant="default" className="bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] px-1.5 py-0">
                    <ShieldCheck className="w-2.5 h-2.5 mr-0.5 inline" /> Admin
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-[9px] px-1.5 py-0 capitalize">
                    {blog.author.role}
                  </Badge>
                )}
              </div>
            </div>

            <span className="text-border">•</span>

            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
              <span>{formattedDate}</span>
            </div>
          </div>
        </DialogHeader>

        {/* Tags */}
        {blog.tags && blog.tags.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap pt-2">
            <Tag className="w-3.5 h-3.5 text-muted-foreground" />
            {blog.tags.map((t) => (
              <Badge key={t} variant="secondary" className="text-xs bg-muted/60 text-muted-foreground font-normal">
                #{t}
              </Badge>
            ))}
          </div>
        )}

        {/* Formatted Markdown Body Content */}
        <div className="py-4 text-sm text-foreground leading-relaxed border-t border-border/40 mt-2">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ node, ...props }) => <h1 className="text-2xl font-bold mt-4 mb-2 text-foreground" {...props} />,
              h2: ({ node, ...props }) => <h2 className="text-xl font-bold mt-4 mb-2 text-foreground" {...props} />,
              h3: ({ node, ...props }) => <h3 className="text-lg font-bold mt-3 mb-1.5 text-foreground" {...props} />,
              p: ({ node, ...props }) => <p className="mb-3 leading-relaxed text-muted-foreground" {...props} />,
              ul: ({ node, ...props }) => <ul className="list-disc list-inside mb-3 space-y-1 text-muted-foreground" {...props} />,
              ol: ({ node, ...props }) => <ol className="list-decimal list-inside mb-3 space-y-1 text-muted-foreground" {...props} />,
              code: ({ node, className, children, ...props }) => (
                <code className="bg-muted px-1.5 py-0.5 rounded font-mono text-xs text-primary" {...props}>
                  {children}
                </code>
              ),
              pre: ({ node, children, ...props }) => (
                <pre className="bg-slate-950 p-4 rounded-xl overflow-x-auto text-xs font-mono text-slate-200 my-3 border border-border/60" {...props}>
                  {children}
                </pre>
              ),
              a: ({ node, href, children, ...props }) => {
                const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
                const match = href ? href.match(regExp) : null;
                const ytUrl = (match && match[2] && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : (href?.includes('youtube.com/embed/') ? href : null);

                if (ytUrl) {
                  return (
                    <div className="my-4 p-4 rounded-2xl border border-purple-500/30 bg-slate-950 space-y-3 max-w-full overflow-hidden">
                      <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                        <span className="font-bold text-purple-300 flex items-center gap-1.5">
                          <Video className="w-4 h-4 text-purple-400" /> Embedded YouTube Video: {children || 'Watch Video'}
                        </span>
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-purple-300 hover:underline font-semibold text-[11px]"
                        >
                          🔗 Direct Link: {href}
                        </a>
                      </div>
                      <iframe
                        src={ytUrl}
                        title={typeof children === 'string' ? children : 'YouTube Video'}
                        className="w-full aspect-video rounded-xl bg-black border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  );
                }
                return (
                  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-semibold" {...props}>
                    {children}
                  </a>
                );
              },
              blockquote: ({ node, ...props }) => (
                <blockquote className="border-l-4 border-primary/60 pl-4 py-1 italic text-muted-foreground my-3" {...props} />
              ),
            }}
          >
            {blog.content}
          </ReactMarkdown>
        </div>
      </DialogContent>
    </Dialog>
  );
};
