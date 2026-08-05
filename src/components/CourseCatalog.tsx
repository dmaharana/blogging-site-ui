import React, { useState } from 'react';
import { Course, User } from '../types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { BookOpen, Zap, Clock, User as UserIcon, PlayCircle, Sparkles, CheckCircle2, Search, Plus, Edit3, Trash2 } from 'lucide-react';
import { Input } from './ui/input';

interface CourseCatalogProps {
  courses: Course[];
  currentUser: User | null;
  onSelectCourse: (course: Course) => void;
  onOpenLogin: () => void;
  onOpenNewCourse?: () => void;
  onOpenEditCourse?: (course: Course) => void;
  onDeleteCourse?: (courseId: string) => void;
}

export function CourseCatalog({
  courses,
  currentUser,
  onSelectCourse,
  onOpenLogin,
  onOpenNewCourse,
  onOpenEditCourse,
  onDeleteCourse,
}: CourseCatalogProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(courses.map((c) => c.category)))];

  const filteredCourses = courses.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || c.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Category Chips and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                  : 'bg-card border border-border/60 text-muted-foreground hover:text-foreground'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1 sm:flex-none">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search LMS courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-xs rounded-xl bg-card border-border/60"
            />
          </div>

          <Button
            onClick={currentUser ? onOpenNewCourse : onOpenLogin}
            size="sm"
            className="h-9 text-xs font-semibold gap-1.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-500 text-white rounded-xl shadow-md hover:opacity-95 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Course</span>
          </Button>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map((course) => {
          const canModify = currentUser && (currentUser.id === course.instructor_id || currentUser.role === 'admin');

          return (
            <Card
              key={course.id}
              className="group overflow-hidden border border-border/60 bg-card/80 backdrop-blur-md rounded-3xl hover:border-purple-500/50 hover:shadow-2xl hover:shadow-purple-500/10 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Thumbnail Image */}
                <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                  <img
                    src={course.thumbnail_url}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <Badge className="bg-slate-950/80 backdrop-blur-md border border-purple-500/30 text-purple-300 text-[10px]">
                      {course.category}
                    </Badge>
                  </div>
                  {course.is_enrolled && (
                    <div className="absolute top-3 right-3">
                      <Badge className="bg-emerald-600 text-white font-bold text-[10px] gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Enrolled
                      </Badge>
                    </div>
                  )}
                </div>

                {/* Course Info */}
                <CardHeader className="p-5 pb-3">
                  <CardTitle className="text-lg font-bold text-foreground line-clamp-1 group-hover:text-purple-300 transition-colors">
                    {course.title}
                  </CardTitle>
                  <CardDescription className="text-xs text-muted-foreground line-clamp-2 mt-1">
                    {course.description}
                  </CardDescription>
                </CardHeader>
              </div>

              <CardContent className="p-5 pt-0 space-y-4">
                {/* Meta stats */}
                <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/40">
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-purple-400" /> {course.total_lessons || 0} Lessons
                  </span>
                  <span className="flex items-center gap-1 font-bold text-amber-400">
                    <Zap className="w-3.5 h-3.5 fill-amber-400" /> +{course.total_xp || 0} XP
                  </span>
                  <span className="flex items-center gap-1">
                    <UserIcon className="w-3.5 h-3.5 text-slate-400" /> {course.instructor_name || 'Instructor'}
                  </span>
                </div>

                {/* Progress bar if enrolled */}
                {course.is_enrolled && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-300">
                      <span>Progress</span>
                      <span>{Math.round(course.progress || 0)}%</span>
                    </div>
                    <Progress value={course.progress || 0} className="h-1.5 bg-slate-800" />
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => onSelectCourse(course)}
                    className="flex-1 text-xs font-bold gap-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl shadow-md hover:from-purple-500 hover:to-indigo-500"
                  >
                    {course.is_enrolled ? (
                      <>
                        <PlayCircle className="w-4 h-4" /> Continue ({Math.round(course.progress || 0)}%)
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" /> View & Enroll
                      </>
                    )}
                  </Button>

                  {canModify && (
                    <div className="flex items-center gap-1 shrink-0">
                      {onOpenEditCourse && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 text-purple-300 hover:bg-purple-500/20 rounded-xl"
                          title="Edit Course"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenEditCourse(course);
                          }}
                        >
                          <Edit3 className="w-4 h-4" />
                        </Button>
                      )}
                      {onDeleteCourse && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 text-destructive hover:bg-destructive/20 rounded-xl"
                          title="Delete Course"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteCourse(course.id);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
