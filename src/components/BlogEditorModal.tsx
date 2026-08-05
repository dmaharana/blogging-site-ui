import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Badge } from './ui/badge';
import { BlogData } from '../types';
import { createBlog, updateBlog, generateBlogWithAI } from '../lib/api';
import { PenSquare, Eye, Sparkles, X, Globe, Lock, Loader2, Bot } from 'lucide-react';
import { toast } from 'sonner';

interface BlogEditorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  blogToEdit?: BlogData | null;
  onSuccess: () => void;
}

export const BlogEditorModal: React.FC<BlogEditorModalProps> = ({
  open,
  onOpenChange,
  blogToEdit,
  onSuccess,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [seedText, setSeedText] = useState('');
  const [aiStyle, setAiStyle] = useState('professional');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [isPublic, setIsPublic] = useState(true);
  const [previewMode, setPreviewMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (blogToEdit) {
      setTitle(blogToEdit.title);
      setContent(blogToEdit.content);
      setTags(blogToEdit.tags || []);
      setIsPublic(blogToEdit.is_public);
      setSeedText('');
    } else {
      setTitle('');
      setContent('');
      setSeedText('');
      setTags(['Tech', 'Guide']);
      setIsPublic(true);
    }
  }, [blogToEdit, open]);

  const handleAIGenerate = async () => {
    const promptSeed = seedText.trim() || title.trim();
    if (!promptSeed) {
      toast.error('Please enter a seed idea or post title for AI generation');
      return;
    }

    setAiLoading(true);
    try {
      const res = await generateBlogWithAI({
        seed_text: promptSeed,
        title: title.trim() || undefined,
        current_content: content.trim() || undefined,
        style: aiStyle,
      });
      if (res.title) setTitle(res.title);
      if (res.content) setContent(res.content);
      if (res.tags && res.tags.length > 0) setTags(res.tags);
      toast.success(blogToEdit ? 'Blog post updated with AI!' : 'Blog post generated with AI!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to generate content with AI');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Blog title is required');
      return;
    }

    setLoading(true);
    try {
      if (blogToEdit) {
        await updateBlog(blogToEdit.id, {
          title,
          content,
          tags,
          is_public: isPublic,
        });
        toast.success('Blog post updated successfully!');
      } else {
        await createBlog({
          title,
          content,
          tags,
          is_public: isPublic,
        });
        toast.success('Blog post created successfully!');
      }
      onSuccess();
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err.message || 'Failed to save blog post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl border-border/40 bg-background/95 backdrop-blur-xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="pr-8">
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
              <PenSquare className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold">
                {blogToEdit ? 'Edit Blog Post' : 'Create New Blog Post'}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                {blogToEdit ? 'Update your article content and visibility settings' : 'Share your knowledge with readers and contributors'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* AI Content Generator Box */}
          <div className="p-3.5 rounded-xl border border-primary/20 bg-primary/5 space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                <Bot className="w-4 h-4" />
                <span>Generative AI Assistant</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-muted-foreground font-medium">Style:</span>
                <select
                  value={aiStyle}
                  onChange={(e) => setAiStyle(e.target.value)}
                  className="h-7 px-2 text-[11px] font-semibold rounded-lg bg-background border border-primary/30 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="professional">💼 Professional & Technical</option>
                  <option value="gamified">🎮 Gamified & Narrative</option>
                  <option value="tutorial">🛠️ Hands-on Tutorial</option>
                  <option value="concise">⚡ Concise Cheat-Sheet</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Enter seed text / topic prompt (e.g., 'Go concurrency patterns')..."
                value={seedText}
                onChange={(e) => setSeedText(e.target.value)}
                className="text-xs bg-background/80 h-9"
              />
              <Button
                type="button"
                size="sm"
                onClick={handleAIGenerate}
                disabled={aiLoading}
                className="h-9 text-xs font-semibold shrink-0 gap-1.5 bg-gradient-to-r from-primary to-primary/80"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>{blogToEdit ? 'Update with AI' : 'Generate with AI'}</span>
                  </>
                )}
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground">
              Provide a seed idea or topic. Generative AI will generate or update your post title, markdown body, and tags automatically.
            </p>
          </div>

          {/* Title input */}
          <div>
            <Label className="text-xs font-semibold">Post Title</Label>
            <Input
              placeholder="e.g. Master Go, SQLite & MCP Server Architecture"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 font-semibold text-sm"
              required
            />
          </div>

          {/* Visibility and Preview Toggle bar */}
          <div className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-muted/30">
            <div className="flex items-center gap-3">
              {isPublic ? (
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <Globe className="w-4 h-4" />
                </div>
              ) : (
                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                  <Lock className="w-4 h-4" />
                </div>
              )}
              <div>
                <div className="text-xs font-semibold flex items-center gap-2">
                  <span>{isPublic ? 'Public Post' : 'Private Draft'}</span>
                  <Switch checked={isPublic} onCheckedChange={setIsPublic} />
                </div>
                <div className="text-[10px] text-muted-foreground">
                  {isPublic ? 'Visible to everyone (readers & contributors)' : 'Visible only to you and administrators'}
                </div>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs gap-1.5"
              onClick={() => setPreviewMode(!previewMode)}
            >
              <Eye className="w-3.5 h-3.5" />
              {previewMode ? 'Edit Raw Text' : 'Preview Format'}
            </Button>
          </div>

          {/* Content input or preview */}
          <div>
            <Label className="text-xs font-semibold mb-1 block">Article Body (Markdown Supported)</Label>
            {previewMode ? (
              <div className="p-4 rounded-xl border border-border bg-card text-foreground text-sm min-h-[220px] whitespace-pre-wrap leading-relaxed">
                {content || <span className="text-muted-foreground italic">No content written yet...</span>}
              </div>
            ) : (
              <Textarea
                placeholder="# Introduction&#10;&#10;Write your post using Markdown formatting..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[220px] font-mono text-xs leading-relaxed"
                rows={10}
              />
            )}
          </div>

          {/* Tags management */}
          <div>
            <Label className="text-xs font-semibold mb-1 block">Tags & Categories</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Add tag (press Enter)"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                className="h-9 text-xs"
              />
              <Button type="button" variant="secondary" size="sm" onClick={handleAddTag} className="h-9 text-xs shrink-0">
                Add Tag
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs gap-1 py-1 px-2.5 bg-primary/10 text-primary border border-primary/20">
                  {tag}
                  <button type="button" onClick={() => handleRemoveTag(tag)} className="hover:text-destructive">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          {/* Footer Submit */}
          <div className="flex justify-end gap-2 pt-2 border-t border-border/50">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)} className="text-xs">
              Cancel
            </Button>
            <Button type="submit" size="sm" className="text-xs font-semibold gap-1.5" disabled={loading}>
              <Sparkles className="w-3.5 h-3.5" />
              {loading ? 'Saving...' : blogToEdit ? 'Update Post' : 'Publish Post'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
