import React from 'react';
import { Card, CardContent, CardFooter, CardHeader } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { BlogData, User } from '../types';
import { Calendar, User as UserIcon, Globe, Lock, Edit3, Trash2, ShieldCheck, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';

interface BlogCardProps {
  blog: BlogData;
  currentUser: User | null;
  onView: (blog: BlogData) => void;
  onEdit: (blog: BlogData) => void;
  onDelete: (blogId: string) => void;
}

export const BlogCard: React.FC<BlogCardProps> = ({ blog, currentUser, onView, onEdit, onDelete }) => {
  const isOwner = currentUser?.id === blog.author.id;
  const isAdmin = currentUser?.role === 'admin';
  const canModify = isOwner || isAdmin;

  const formattedDate = blog.created_at ? format(new Date(blog.created_at), 'MMM d, yyyy') : 'Recent';
  const excerpt = blog.content.length > 140 ? blog.content.substring(0, 140) + '...' : blog.content;

  return (
    <Card className="group flex flex-col justify-between border-border/60 hover:border-primary/40 bg-card/60 hover:bg-card/90 backdrop-blur-sm transition-all duration-300 shadow-md hover:shadow-xl rounded-2xl overflow-hidden">
      <CardHeader className="p-5 pb-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Badge
            variant={blog.is_public ? 'outline' : 'secondary'}
            className="text-[10px] gap-1 font-medium border-border/80"
          >
            {blog.is_public ? (
              <>
                <Globe className="w-3 h-3 text-emerald-400" /> Public
              </>
            ) : (
              <>
                <Lock className="w-3 h-3 text-amber-400" /> Private Draft
              </>
            )}
          </Badge>

          {canModify && (
            <div className="opacity-80 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-muted"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(blog);
                }}
                title={isAdmin && !isOwner ? 'Edit as Admin' : 'Edit Post'}
              >
                <Edit3 className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(blog.id);
                }}
                title={isAdmin && !isOwner ? 'Delete as Admin' : 'Delete Post'}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          )}
        </div>

        <h3
          className="text-lg font-bold tracking-tight text-foreground group-hover:text-primary transition-colors line-clamp-2 cursor-pointer"
          onClick={() => onView(blog)}
        >
          {blog.title}
        </h3>
      </CardHeader>

      <CardContent className="p-5 pt-0 space-y-3 flex-1">
        <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
          {excerpt}
        </p>

        {blog.tags && blog.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {blog.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[10px] px-2 py-0.5 bg-muted/60 text-muted-foreground font-normal">
                #{tag}
              </Badge>
            ))}
            {blog.tags.length > 3 && (
              <span className="text-[10px] text-muted-foreground font-medium self-center">+ {blog.tags.length - 3}</span>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="p-5 pt-3 border-t border-border/40 flex items-center justify-between bg-muted/20">
        <div className="flex items-center gap-2">
          <Avatar className="w-6 h-6 border border-border">
            <AvatarImage src={blog.author.avatar_url} />
            <AvatarFallback><UserIcon className="w-3 h-3" /></AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold text-foreground flex items-center gap-1">
              {blog.author.name}
              {blog.author.role === 'admin' && (
                <span title="Admin"><ShieldCheck className="w-3 h-3 text-emerald-400" /></span>
              )}
            </span>
            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Calendar className="w-2.5 h-2.5" /> {formattedDate}
            </span>
          </div>
        </div>

        <Button
          size="sm"
          variant="ghost"
          className="h-8 text-xs gap-1 hover:gap-1.5 transition-all text-primary font-medium"
          onClick={() => onView(blog)}
        >
          Read <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </CardFooter>
    </Card>
  );
};
