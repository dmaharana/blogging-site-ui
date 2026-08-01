import React from 'react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { BlogData, User } from '../types';
import { Calendar, User as UserIcon, Globe, Lock, Edit3, Trash2, ShieldCheck, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';

interface BlogListItemProps {
  blog: BlogData;
  currentUser: User | null;
  onView: (blog: BlogData) => void;
  onEdit: (blog: BlogData) => void;
  onDelete: (blogId: string) => void;
}

export const BlogListItem: React.FC<BlogListItemProps> = ({ blog, currentUser, onView, onEdit, onDelete }) => {
  const isOwner = currentUser?.id === blog.author.id;
  const isAdmin = currentUser?.role === 'admin';
  const canModify = isOwner || isAdmin;

  const formattedDate = blog.created_at ? format(new Date(blog.created_at), 'MMM d, yyyy') : 'Recent';

  return (
    <div
      onClick={() => onView(blog)}
      className="group flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-4 rounded-xl border border-border/50 hover:border-primary/40 bg-card/60 hover:bg-card/90 backdrop-blur-sm transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md"
    >
      <div className="flex-1 space-y-1.5 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge
            variant={blog.is_public ? 'outline' : 'secondary'}
            className="text-[10px] gap-1 px-2 py-0 border-border/80"
          >
            {blog.is_public ? (
              <>
                <Globe className="w-2.5 h-2.5 text-emerald-400" /> Public
              </>
            ) : (
              <>
                <Lock className="w-2.5 h-2.5 text-amber-400" /> Draft
              </>
            )}
          </Badge>

          <h4 className="text-base font-bold text-foreground group-hover:text-primary transition-colors truncate">
            {blog.title}
          </h4>
        </div>

        <p className="text-xs text-muted-foreground line-clamp-1">
          {blog.content}
        </p>

        <div className="flex items-center gap-3 text-[11px] text-muted-foreground pt-0.5 flex-wrap">
          <div className="flex items-center gap-1.5">
            <Avatar className="w-5 h-5 border border-border">
              <AvatarImage src={blog.author.avatar_url} />
              <AvatarFallback><UserIcon className="w-2.5 h-2.5" /></AvatarFallback>
            </Avatar>
            <span className="font-semibold text-foreground flex items-center gap-1">
              {blog.author.name}
              {blog.author.role === 'admin' && (
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
              )}
            </span>
          </div>

          <span>•</span>

          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3 text-muted-foreground" />
            <span>{formattedDate}</span>
          </div>

          {blog.tags && blog.tags.length > 0 && (
            <>
              <span>•</span>
              <div className="flex gap-1">
                {blog.tags.slice(0, 3).map((tag) => (
                  <span key={tag} className="text-muted-foreground">
                    #{tag}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 self-end md:self-center shrink-0">
        {canModify && (
          <div className="flex items-center gap-1">
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(blog);
              }}
              title="Edit Post"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(blog.id);
              }}
              title="Delete Post"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        )}

        <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground group-hover:text-primary">
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};
