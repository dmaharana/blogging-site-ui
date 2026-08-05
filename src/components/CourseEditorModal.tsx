import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Course } from '../types';
import { createCourse, updateCourse, CreateCoursePayload, generateCourseWithAI } from '../lib/api';
import { GraduationCap, Plus, Trash2, Sparkles, BookOpen, Video, FileText, Music, Image as ImageIcon, Loader2, Bot } from 'lucide-react';
import { toast } from 'sonner';

interface CourseEditorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseToEdit?: Course | null;
  onSuccess: () => void;
}

interface DraftLesson {
  title: string;
  content_type: 'TEXT' | 'VIDEO' | 'AUDIO' | 'HYBRID';
  media_url: string;
  content_markdown: string;
  xp_reward: number;
  duration_minutes: number;
}

interface DraftModule {
  title: string;
  description: string;
  lessons: DraftLesson[];
}

const DEFAULT_CATEGORIES = ['Frontend', 'Backend', 'AI & ML', 'Cloud & DevOps', 'Security', 'General'];

export const CourseEditorModal: React.FC<CourseEditorModalProps> = ({
  open,
  onOpenChange,
  courseToEdit,
  onSuccess,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Frontend');
  const [customCategory, setCustomCategory] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [description, setDescription] = useState('');
  const [modules, setModules] = useState<DraftModule[]>([
    {
      title: 'Module 1: Introduction',
      description: 'Foundational concepts and overview',
      lessons: [
        {
          title: 'Welcome & Overview',
          content_type: 'TEXT',
          media_url: '',
          content_markdown: '# Welcome to the course!\n\nIn this lesson, you will learn the core concepts.',
          xp_reward: 50,
          duration_minutes: 10,
        },
      ],
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStyle, setAiStyle] = useState('gamified');

  React.useEffect(() => {
    if (courseToEdit) {
      setTitle(courseToEdit.title || '');
      setDescription(courseToEdit.description || '');
      setThumbnailUrl(courseToEdit.thumbnail_url || '');

      if (courseToEdit.category && DEFAULT_CATEGORIES.includes(courseToEdit.category)) {
        setCategory(courseToEdit.category);
        setCustomCategory('');
      } else if (courseToEdit.category) {
        setCategory('Other');
        setCustomCategory(courseToEdit.category);
      }

      if (courseToEdit.modules && courseToEdit.modules.length > 0) {
        setModules(
          courseToEdit.modules.map((m) => ({
            title: m.title || '',
            description: m.description || '',
            lessons: (m.lessons || []).map((l) => ({
              title: l.title || '',
              content_type: l.content_type || 'TEXT',
              media_url: l.media_url || '',
              content_markdown: l.content_markdown || '',
              xp_reward: l.xp_reward || 50,
              duration_minutes: l.duration_minutes || 10,
            })),
          }))
        );
      }
    } else {
      setTitle('');
      setCategory('Frontend');
      setCustomCategory('');
      setThumbnailUrl('');
      setDescription('');
      setModules([
        {
          title: 'Module 1: Introduction',
          description: 'Foundational concepts and overview',
          lessons: [
            {
              title: 'Welcome & Overview',
              content_type: 'TEXT',
              media_url: '',
              content_markdown: '# Welcome to the course!\n\nIn this lesson, you will learn the core concepts.',
              xp_reward: 50,
              duration_minutes: 10,
            },
          ],
        },
      ]);
    }
  }, [courseToEdit, open]);

  const handleAIGenerateCourse = async () => {
    const activeCategory = category === 'Other' ? customCategory : category;
    if (!title.trim()) {
      toast.error('Please enter a course title for AI generation');
      return;
    }

    setAiLoading(true);
    try {
      const res = await generateCourseWithAI({
        title: title.trim(),
        category: activeCategory || undefined,
        description: description.trim() || undefined,
        style: aiStyle,
      });

      if (res.title) setTitle(res.title);
      if (res.description) setDescription(res.description);
      if (res.thumbnail_url) setThumbnailUrl(res.thumbnail_url);

      if (res.modules && res.modules.length > 0) {
        const formattedModules: DraftModule[] = res.modules.map((m) => ({
          title: m.title || 'Untitled Module',
          description: m.description || '',
          lessons: (m.lessons || []).map((l) => ({
            title: l.title || 'Untitled Lesson',
            content_type: (l.content_type as any) || 'TEXT',
            media_url: l.media_url || '',
            content_markdown: l.content_markdown || '# Lesson',
            xp_reward: l.xp_reward || 50,
            duration_minutes: l.duration_minutes || 10,
          })),
        }));
        setModules(formattedModules);
      }

      toast.success('Course modules & lessons generated with AI!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to generate course with AI');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddModule = () => {
    setModules([
      ...modules,
      {
        title: `Module ${modules.length + 1}`,
        description: '',
        lessons: [
          {
            title: 'New Lesson',
            content_type: 'TEXT',
            media_url: '',
            content_markdown: '',
            xp_reward: 50,
            duration_minutes: 10,
          },
        ],
      },
    ]);
  };

  const handleRemoveModule = (modIdx: number) => {
    if (modules.length === 1) {
      toast.error('A course must have at least one module.');
      return;
    }
    setModules(modules.filter((_, idx) => idx !== modIdx));
  };

  const handleAddLesson = (modIdx: number) => {
    const updated = [...modules];
    updated[modIdx].lessons.push({
      title: `Lesson ${updated[modIdx].lessons.length + 1}`,
      content_type: 'TEXT',
      media_url: '',
      content_markdown: '',
      xp_reward: 50,
      duration_minutes: 10,
    });
    setModules(updated);
  };

  const handleRemoveLesson = (modIdx: number, lesIdx: number) => {
    const updated = [...modules];
    if (updated[modIdx].lessons.length === 1) {
      toast.error('Each module must have at least one lesson.');
      return;
    }
    updated[modIdx].lessons = updated[modIdx].lessons.filter((_, idx) => idx !== lesIdx);
    setModules(updated);
  };

  const handleLessonChange = (
    modIdx: number,
    lesIdx: number,
    field: keyof DraftLesson,
    value: any
  ) => {
    const updated = [...modules];
    updated[modIdx].lessons[lesIdx] = {
      ...updated[modIdx].lessons[lesIdx],
      [field]: value,
    };
    setModules(updated);
  };

  const handleModuleChange = (modIdx: number, field: 'title' | 'description', value: string) => {
    const updated = [...modules];
    updated[modIdx][field] = value;
    setModules(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Course title is required');
      return;
    }
    if (!description.trim()) {
      toast.error('Course description is required');
      return;
    }

    const selectedCat = category === 'Other' ? (customCategory.trim() || 'General') : category;

    setLoading(true);
    try {
      const payload: CreateCoursePayload = {
        title: title.trim(),
        description: description.trim(),
        category: selectedCat,
        thumbnail_url: thumbnailUrl.trim() || undefined,
        modules: modules.map((m) => ({
          title: m.title.trim() || 'Untitled Module',
          description: m.description.trim(),
          lessons: m.lessons.map((l) => ({
            title: l.title.trim() || 'Untitled Lesson',
            content_type: l.content_type,
            media_url: l.media_url.trim() || undefined,
            content_markdown: l.content_markdown.trim() || undefined,
            xp_reward: Number(l.xp_reward) || 50,
            duration_minutes: Number(l.duration_minutes) || 10,
          })),
        })),
      };

      if (courseToEdit) {
        await updateCourse(courseToEdit.id, payload);
        toast.success('Course updated successfully! 🎉');
      } else {
        await createCourse(payload);
        toast.success('Course created successfully! 🎉');
      }
      onSuccess();
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err.message || 'Failed to save course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-background/95 backdrop-blur-2xl border border-purple-500/20 rounded-3xl p-6 sm:p-8">
        <DialogHeader>
          <DialogTitle className="text-xl sm:text-2xl font-black text-foreground flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-400">
              <GraduationCap className="w-6 h-6" />
            </div>
            {courseToEdit ? 'Edit Training Course' : 'Create New Training Course'}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Build interactive, gamified training material with structured modules, rich markdown, video/audio content, and XP rewards.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          {/* Main Course Info */}
          <div className="space-y-4 p-5 rounded-2xl bg-muted/30 border border-border/50">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-purple-400" /> Course Details
              </h3>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-muted-foreground font-medium">Style:</span>
                <select
                  value={aiStyle}
                  onChange={(e) => setAiStyle(e.target.value)}
                  className="h-8 px-2 text-[11px] font-semibold rounded-lg bg-card border border-purple-500/30 text-foreground focus:outline-none focus:ring-1 focus:ring-purple-500"
                >
                  <option value="gamified">🎮 Gamified & Narrative</option>
                  <option value="professional">💼 Professional & Technical</option>
                  <option value="tutorial">🛠️ Hands-on Tutorial</option>
                  <option value="concise">⚡ Rapid Mastery</option>
                </select>

                <Button
                  type="button"
                  size="sm"
                  onClick={handleAIGenerateCourse}
                  disabled={aiLoading}
                  className="h-8 text-xs font-semibold gap-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md shadow-purple-500/20"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Generating Course...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Generate / Update Course with AI</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Fill in Title, Category, and Description, then click <strong>Generate / Update Course with AI</strong> to automatically generate structured modules and lessons.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="course-title" className="text-xs font-semibold">Course Title *</Label>
                <Input
                  id="course-title"
                  placeholder="e.g. Master Golang & Microservices"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-10 text-xs rounded-xl bg-card border-border/60"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Category</Label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-xl bg-card border border-border/60 text-foreground focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                >
                  {DEFAULT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value="Other">Custom Category...</option>
                </select>
              </div>

              {category === 'Other' ? (
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Custom Category Name</Label>
                  <Input
                    placeholder="Enter category"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    className="h-10 text-xs rounded-xl bg-card border-border/60"
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-muted-foreground" /> Thumbnail Image URL (Optional)
                  </Label>
                  <Input
                    placeholder="https://images.unsplash.com/..."
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    className="h-10 text-xs rounded-xl bg-card border-border/60"
                  />
                </div>
              )}

              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs font-semibold">Description *</Label>
                <Textarea
                  placeholder="Summarize what learners will master in this training material..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="text-xs rounded-xl bg-card border-border/60 resize-none"
                  required
                />
              </div>
            </div>
          </div>

          {/* Course Modules & Lessons */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" /> Modules & Lessons ({modules.length})
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddModule}
                className="h-8 text-xs font-semibold gap-1.5 border-purple-500/40 text-purple-300 hover:bg-purple-500/10 rounded-xl"
              >
                <Plus className="w-3.5 h-3.5" /> Add Module
              </Button>
            </div>

            {modules.map((module, mIdx) => (
              <div
                key={mIdx}
                className="p-5 rounded-2xl bg-card/60 border border-border/60 space-y-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3 border-b border-border/40 pb-3">
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input
                      placeholder="Module Title"
                      value={module.title}
                      onChange={(e) => handleModuleChange(mIdx, 'title', e.target.value)}
                      className="h-9 text-xs font-bold rounded-lg bg-background/50 border-border/60"
                    />
                    <Input
                      placeholder="Module Description (optional)"
                      value={module.description}
                      onChange={(e) => handleModuleChange(mIdx, 'description', e.target.value)}
                      className="h-9 text-xs rounded-lg bg-background/50 border-border/60"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveModule(mIdx)}
                    className="h-8 w-8 text-destructive hover:bg-destructive/10 rounded-lg shrink-0"
                    title="Delete Module"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                {/* Lessons in this module */}
                <div className="space-y-3 pl-2 sm:pl-4 border-l-2 border-purple-500/30">
                  <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                    <span>Lessons ({module.lessons.length})</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleAddLesson(mIdx)}
                      className="h-7 text-[11px] gap-1 text-purple-400 hover:text-purple-300 hover:bg-purple-500/10"
                    >
                      <Plus className="w-3 h-3" /> Add Lesson
                    </Button>
                  </div>

                  {module.lessons.map((lesson, lIdx) => (
                    <div
                      key={lIdx}
                      className="p-3.5 rounded-xl bg-background/40 border border-border/40 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-1">
                          <Badge variant="outline" className="text-[10px] bg-purple-500/10 border-purple-500/30 text-purple-300">
                            #{lIdx + 1}
                          </Badge>
                          <Input
                            placeholder="Lesson Title"
                            value={lesson.title}
                            onChange={(e) => handleLessonChange(mIdx, lIdx, 'title', e.target.value)}
                            className="h-8 text-xs rounded-lg bg-card/60 border-border/50 flex-1"
                          />
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveLesson(mIdx, lIdx)}
                          className="h-7 w-7 text-destructive hover:bg-destructive/10 rounded-lg shrink-0"
                          title="Delete Lesson"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                        <div>
                          <Label className="text-[10px] text-muted-foreground">Type</Label>
                          <select
                            value={lesson.content_type}
                            onChange={(e) => handleLessonChange(mIdx, lIdx, 'content_type', e.target.value)}
                            className="w-full h-8 px-2 text-xs rounded-lg bg-card border border-border/50 text-foreground"
                          >
                            <option value="TEXT">Text / Markdown</option>
                            <option value="VIDEO">Video</option>
                            <option value="AUDIO">Audio</option>
                          </select>
                        </div>

                        <div>
                          <Label className="text-[10px] text-muted-foreground">XP Reward</Label>
                          <Input
                            type="number"
                            value={lesson.xp_reward}
                            onChange={(e) => handleLessonChange(mIdx, lIdx, 'xp_reward', Number(e.target.value))}
                            className="h-8 text-xs rounded-lg bg-card border-border/50"
                          />
                        </div>

                        <div>
                          <Label className="text-[10px] text-muted-foreground">Est. Minutes</Label>
                          <Input
                            type="number"
                            value={lesson.duration_minutes}
                            onChange={(e) => handleLessonChange(mIdx, lIdx, 'duration_minutes', Number(e.target.value))}
                            className="h-8 text-xs rounded-lg bg-card border-border/50"
                          />
                        </div>
                      </div>

                      {(lesson.content_type === 'VIDEO' || lesson.content_type === 'AUDIO') && (
                        <div>
                          <Label className="text-[10px] text-muted-foreground">Media URL (MP4 / MP3 / Direct Link)</Label>
                          <Input
                            placeholder="https://..."
                            value={lesson.media_url}
                            onChange={(e) => handleLessonChange(mIdx, lIdx, 'media_url', e.target.value)}
                            className="h-8 text-xs rounded-lg bg-card border-border/50"
                          />
                        </div>
                      )}

                      <div>
                        <Label className="text-[10px] text-muted-foreground">Lesson Content (Markdown)</Label>
                        <Textarea
                          placeholder="Write lesson notes, code snippets, instructions..."
                          value={lesson.content_markdown}
                          onChange={(e) => handleLessonChange(mIdx, lIdx, 'content_markdown', e.target.value)}
                          rows={2}
                          className="text-xs rounded-lg bg-card border-border/50 resize-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/50">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-10 text-xs rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="h-10 text-xs font-bold gap-2 bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-500 text-white rounded-xl shadow-lg shadow-purple-500/20 hover:opacity-95"
            >
              {loading ? (
                'Publishing Course...'
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> Publish Training Material
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
