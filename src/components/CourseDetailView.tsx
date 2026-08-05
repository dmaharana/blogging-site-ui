import React, { useState, useEffect } from 'react';
import { Course, Lesson, Quiz, Enrollment, User, LessonCompleteResponse } from '../types';
import { fetchCourseDetail, enrollCourse, deleteQuiz } from '../lib/api';
import { RichMediaViewer } from './RichMediaViewer';
import { GamifiedQuiz } from './GamifiedQuiz';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { Progress } from './ui/progress';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Lock,
  PlayCircle,
  HelpCircle,
  Video,
  Music,
  FileText,
  Sparkles,
  Zap,
  User as UserIcon,
  Award,
  Edit3,
  Trash2,
  Plus,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { toast } from 'sonner';

interface CourseDetailViewProps {
  courseIdOrSlug: string;
  currentUser: User | null;
  onBack: () => void;
  onOpenLogin: () => void;
  onUserUpdate?: (user: User) => void;
  onOpenAddQuiz?: (courseId: string, moduleId: string) => void;
  onOpenEditQuiz?: (courseId: string, moduleId: string, quiz: Quiz) => void;
  onOpenEditCourse?: (course: Course) => void;
  onDeleteCourse?: (courseId: string) => void;
}

export function CourseDetailView({
  courseIdOrSlug,
  currentUser,
  onBack,
  onOpenLogin,
  onUserUpdate,
  onOpenAddQuiz,
  onOpenEditQuiz,
  onOpenEditCourse,
  onDeleteCourse,
}: CourseDetailViewProps) {
  const [course, setCourse] = useState<Course | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  // Active View State
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [collapsedModules, setCollapsedModules] = useState<Record<string, boolean>>({});

  const toggleModuleCollapse = (moduleId: string) => {
    setCollapsedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetchCourseDetail(courseIdOrSlug);
      setCourse(res.course);
      setEnrollment(res.enrollment);

      // Auto-select first lesson if available
      if (res.course.modules && res.course.modules.length > 0) {
        const firstMod = res.course.modules[0];
        if (firstMod.lessons && firstMod.lessons.length > 0) {
          setActiveLesson(firstMod.lessons[0]);
        }
      }
    } catch (err: any) {
      toast.error('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [courseIdOrSlug]);

  const handleEnroll = async () => {
    if (!currentUser) {
      onOpenLogin();
      return;
    }
    if (!course || enrolling) return;
    setEnrolling(true);
    try {
      const en = await enrollCourse(course.id);
      setEnrollment(en);
      toast.success('Successfully enrolled in course! Start learning now 🎉');
    } catch (err: any) {
      toast.error(err.message || 'Failed to enroll');
    } finally {
      setEnrolling(false);
    }
  };

  const isLessonCompleted = (lessonId: string) => {
    return enrollment?.completed_lessons?.includes(lessonId) || false;
  };

  const handleLessonCompleted = (res: LessonCompleteResponse) => {
    if (res.user && onUserUpdate) {
      onUserUpdate(res.user);
    }
    loadData();
  };

  const handleDeleteQuiz = async (quizId: string) => {
    if (!window.confirm('Are you sure you want to delete this quiz?')) return;
    try {
      await deleteQuiz(quizId);
      toast.success('Quiz deleted successfully');
      if (activeQuiz?.id === quizId) {
        setActiveQuiz(null);
      }
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete quiz');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 py-8">
        <div className="h-40 bg-muted/40 animate-pulse rounded-3xl" />
        <div className="h-96 bg-muted/40 animate-pulse rounded-3xl" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-16">
        <h3 className="text-xl font-bold">Course Not Found</h3>
        <Button onClick={onBack} variant="outline" className="mt-4">
          Back to Courses
        </Button>
      </div>
    );
  }

  const isEnrolled = !!enrollment;
  const progressPercent = enrollment ? enrollment.progress_percentage : 0;
  const canModify = currentUser && (currentUser.id === course.instructor_id || currentUser.role === 'admin');

  return (
    <div className="space-y-8">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Button onClick={onBack} variant="ghost" className="text-xs font-semibold gap-1.5 hover:bg-slate-800">
          <ArrowLeft className="w-4 h-4" /> Back to Course Catalog
        </Button>

        <div className="flex items-center gap-3">
          {canModify && (
            <div className="flex items-center gap-2 mr-2">
              {onOpenEditCourse && (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs gap-1.5 border-purple-500/40 hover:bg-purple-500/20 text-purple-300"
                  onClick={() => onOpenEditCourse(course)}
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit Course
                </Button>
              )}
              {onDeleteCourse && (
                <Button
                  size="sm"
                  variant="destructive"
                  className="h-8 text-xs gap-1.5"
                  onClick={() => onDeleteCourse(course.id)}
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Course
                </Button>
              )}
            </div>
          )}

          {isEnrolled && (
            <div className="flex items-center gap-3">
              <div className="text-right text-xs">
                <div className="font-bold text-purple-300">Course Progress</div>
                <div className="text-muted-foreground">{Math.round(progressPercent)}% Completed</div>
              </div>
              <div className="w-24">
                <Progress value={progressPercent} className="h-2 bg-slate-800" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Course Banner Header */}
      <div className="relative overflow-hidden rounded-3xl border border-purple-500/30 bg-gradient-to-r from-purple-950/60 via-slate-900 to-slate-950 p-6 sm:p-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <Badge className="bg-purple-600/30 text-purple-300 border border-purple-500/40 text-xs px-2.5 py-0.5">
                {course.category}
              </Badge>
              <Badge variant="outline" className="text-xs px-2.5 py-0.5 border-amber-500/40 text-amber-400">
                <Zap className="w-3 h-3 mr-1 fill-amber-400" /> High XP Course
              </Badge>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">{course.title}</h1>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{course.description}</p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
              <span className="flex items-center gap-1 font-semibold text-foreground">
                <UserIcon className="w-4 h-4 text-purple-400" /> {course.instructor_name}
              </span>
            </div>
          </div>

          <div className="shrink-0 space-y-3 w-full md:w-auto">
            {!isEnrolled ? (
              <Button
                onClick={handleEnroll}
                disabled={enrolling}
                className="w-full md:w-auto px-8 py-6 text-sm font-bold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-2xl shadow-xl shadow-purple-600/20"
              >
                <Sparkles className="w-5 h-5 mr-2" /> {enrolling ? 'Enrolling...' : 'Enroll in Course (Free)'}
              </Button>
            ) : (
              <Badge className="bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 p-3 rounded-2xl text-xs font-bold gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Enrolled & Learning Active
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Sidebar Syllabus vs Active Content Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Modules & Lessons Syllabus (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-purple-400" /> Course Syllabus
          </h3>

          <div className="space-y-4">
            {course.modules?.map((mod, modIdx) => {
              const isCollapsed = collapsedModules[mod.id] || false;
              const lessonCount = mod.lessons?.length || 0;
              const moduleXP = (mod.lessons?.reduce((sum, l) => sum + (l.xp_reward || 0), 0) || 0) + (mod.quiz?.xp_reward || 0);

              return (
                <Card key={mod.id} className="border border-border/60 bg-card/70 backdrop-blur-md rounded-2xl overflow-hidden">
                  <div
                    onClick={() => toggleModuleCollapse(mod.id)}
                    className="p-4 bg-muted/40 border-b border-border/40 space-y-1 cursor-pointer hover:bg-muted/70 transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider">
                          Module {mod.order}
                        </span>
                        <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-purple-500/30 text-purple-300">
                          {lessonCount} {lessonCount === 1 ? 'Lesson' : 'Lessons'}
                        </Badge>
                        {moduleXP > 0 && (
                          <Badge className="text-[9px] px-1.5 py-0 bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                            +{moduleXP} XP
                          </Badge>
                        )}
                      </div>
                      <h4 className="font-bold text-sm text-foreground truncate">{mod.title}</h4>
                    </div>

                    <div className="text-muted-foreground p-1 shrink-0">
                      {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                    </div>
                  </div>

                  {!isCollapsed && (
                    <CardContent className="p-2 space-y-1">
                      {/* Lessons List */}
                      {mod.lessons?.map((lesson) => {
                        const isActive = activeLesson?.id === lesson.id;
                        const completed = isLessonCompleted(lesson.id);
                        return (
                          <button
                            key={lesson.id}
                            onClick={() => {
                              setActiveQuiz(null);
                              setActiveLesson(lesson);
                            }}
                            className={`w-full p-3 rounded-xl text-left text-xs font-medium transition-all flex items-center justify-between ${
                              isActive
                                ? 'bg-purple-600/20 border border-purple-500/50 text-purple-200'
                                : 'hover:bg-slate-800/60 text-muted-foreground hover:text-foreground'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0 pr-2">
                              {completed ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                              ) : lesson.content_type === 'VIDEO' ? (
                                <Video className="w-4 h-4 text-purple-400 shrink-0" />
                              ) : lesson.content_type === 'AUDIO' ? (
                                <Music className="w-4 h-4 text-indigo-400 shrink-0" />
                              ) : (
                                <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                              )}
                              <span className="truncate font-semibold">{lesson.title}</span>
                            </div>

                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 shrink-0 border-amber-500/30 text-amber-300">
                              +{lesson.xp_reward} XP
                            </Badge>
                          </button>
                        );
                      })}

                      {/* Module Quiz */}
                      {mod.quiz ? (
                        <div className="flex items-center gap-1 mt-2">
                          <button
                            onClick={() => {
                              setActiveLesson(null);
                              setActiveQuiz(mod.quiz || null);
                            }}
                            className={`flex-1 p-3 rounded-xl text-left text-xs font-bold transition-all flex items-center justify-between ${
                              activeQuiz?.id === mod.quiz.id
                                ? 'bg-amber-500/20 border border-amber-500/50 text-amber-200'
                                : 'bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0 pr-2">
                              <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />
                              <span className="truncate">{mod.quiz.title}</span>
                            </div>
                            <Badge className="bg-amber-500 text-slate-950 text-[10px] font-black shrink-0">
                              Quiz (+{mod.quiz.xp_reward} XP)
                            </Badge>
                          </button>

                          {currentUser && (
                            <div className="flex items-center gap-1 shrink-0">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-amber-400 hover:bg-amber-500/20 rounded-lg"
                                title="Edit Quiz"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (course && mod.quiz) {
                                    onOpenEditQuiz?.(course.id, mod.id, mod.quiz);
                                  }
                                }}
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:bg-destructive/20 rounded-lg"
                                title="Delete Quiz"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (mod.quiz) {
                                    handleDeleteQuiz(mod.quiz.id);
                                  }
                                }}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          )}
                        </div>
                      ) : (
                        currentUser && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full h-8 text-xs font-semibold gap-1.5 border-dashed border-amber-500/40 text-amber-300 hover:bg-amber-500/10 rounded-xl mt-2"
                            onClick={() => course && onOpenAddQuiz?.(course.id, mod.id)}
                          >
                            <Plus className="w-3.5 h-3.5" /> Add Quiz to Module
                          </Button>
                        )
                      )}
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        </div>

        {/* Right Column: Viewer / Quiz Area (8 Cols) */}
        <div className="lg:col-span-8 space-y-6 min-w-0 max-w-full overflow-hidden">
          {activeLesson ? (
            <RichMediaViewer
              lesson={activeLesson}
              isCompleted={isLessonCompleted(activeLesson.id)}
              onLessonCompleted={handleLessonCompleted}
            />
          ) : activeQuiz ? (
            <GamifiedQuiz quiz={activeQuiz} onQuizCompleted={loadData} />
          ) : (
            <div className="text-center py-20 bg-card/40 rounded-3xl border border-dashed border-border/60">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-semibold">Select a lesson or quiz from the syllabus to start learning.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
