import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Lesson, LessonCompleteResponse } from '../types';
import { completeLesson } from '../lib/api';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  CheckCircle2,
  Sparkles,
  Video,
  Music,
  FileText,
  Clock,
  RotateCcw,
  Zap,
  ChevronLeft,
  ChevronRight,
  List,
  Layers,
} from 'lucide-react';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';

interface RichMediaViewerProps {
  lesson: Lesson;
  isCompleted?: boolean;
  onLessonCompleted?: (res: LessonCompleteResponse) => void;
}

interface ContentSection {
  id: string;
  title: string;
  content: string;
}

function parseMarkdownSections(markdown: string): ContentSection[] {
  if (!markdown) return [];
  const lines = markdown.split('\n');
  const sections: ContentSection[] = [];
  let currentTitle = '';
  let currentLines: string[] = [];

  for (const line of lines) {
    const headerMatch = line.match(/^#{1,2}\s+(.+)$/);
    if (headerMatch) {
      if (currentLines.length > 0 && currentLines.some((l) => l.trim().length > 0)) {
        sections.push({
          id: `sec-${sections.length}`,
          title: currentTitle ? currentTitle.replace(/^[\#\s\d\.\⚔️🚀📜🛠️💡🏆]+/g, '').trim() || currentTitle : 'Overview & Objectives',
          content: currentLines.join('\n').trim(),
        });
        currentLines = [];
      }
      currentTitle = headerMatch[1].trim();
    }
    currentLines.push(line);
  }

  if (currentLines.length > 0 && currentLines.some((l) => l.trim().length > 0)) {
    sections.push({
      id: `sec-${sections.length}`,
      title: currentTitle ? currentTitle.replace(/^[\#\s\d\.\⚔️🚀📜🛠️💡🏆]+/g, '').trim() || currentTitle : 'Overview & Objectives',
      content: currentLines.join('\n').trim(),
    });
  }

  if (sections.length <= 1) {
    return [{ id: 'sec-0', title: 'Full Lesson Content', content: markdown }];
  }

  return sections;
}

function getYouTubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  if (match && match[2] && match[2].length === 11) {
    return `https://www.youtube.com/embed/${match[2]}`;
  }
  if (url.includes('youtube.com/embed/')) {
    return url;
  }
  return null;
}

export function RichMediaViewer({ lesson, isCompleted = false, onLessonCompleted }: RichMediaViewerProps) {
  const [completed, setCompleted] = useState(isCompleted);
  const [completing, setCompleting] = useState(false);

  // Section state
  const [activeSectionIdx, setActiveSectionIdx] = useState(0);
  const [showAllSections, setShowAllSections] = useState(false);

  // Video State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoSpeed, setVideoSpeed] = useState(1.0);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoError, setVideoError] = useState(false);

  // Audio State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState(1.0);
  const [audioProgress, setAudioProgress] = useState(0);

  useEffect(() => {
    setCompleted(isCompleted);
  }, [isCompleted, lesson.id]);

  useEffect(() => {
    setActiveSectionIdx(0);
    setShowAllSections(false);
    setVideoError(false);
  }, [lesson.id, lesson.media_url]);

  const sections = parseMarkdownSections(lesson.content_markdown || '');
  const activeSection = sections[activeSectionIdx] || sections[0];
  const youTubeEmbedUrl = getYouTubeEmbedUrl(lesson.media_url || '');

  // Video Auto-Resume & LocalStorage Sync
  useEffect(() => {
    if (videoRef.current && lesson.media_url && lesson.content_type !== 'AUDIO' && !youTubeEmbedUrl) {
      const savedTime = localStorage.getItem(`video_progress_${lesson.id}`);
      if (savedTime) {
        videoRef.current.currentTime = parseFloat(savedTime);
      }
    }
  }, [lesson.id, youTubeEmbedUrl]);

  const handleVideoTimeUpdate = () => {
    if (videoRef.current) {
      localStorage.setItem(`video_progress_${lesson.id}`, videoRef.current.currentTime.toString());
    }
  };

  const handleVideoSpeedChange = (speed: number) => {
    setVideoSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const toggleAudioPlay = () => {
    if (!audioRef.current) return;
    if (audioPlaying) {
      audioRef.current.pause();
      setAudioPlaying(false);
    } else {
      audioRef.current.play();
      setAudioPlaying(true);
    }
  };

  const handleAudioSpeedChange = (speed: number) => {
    setAudioSpeed(speed);
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  };

  const handleAudioTimeUpdate = () => {
    if (audioRef.current) {
      const prog = (audioRef.current.currentTime / (audioRef.current.duration || 1)) * 100;
      setAudioProgress(prog);
    }
  };

  const handleMarkComplete = async () => {
    if (completed || completing) return;
    setCompleting(true);
    try {
      const res = await completeLesson(lesson.id);
      setCompleted(true);
      
      // Celebratory Confetti Burst
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#a855f7', '#ec4899', '#3b82f6', '#10b981'],
      });

      toast.success(`Lesson Completed! +${res.earned_xp} XP Earned 🎉`);
      if (res.unlocked_badges && res.unlocked_badges.length > 0) {
        res.unlocked_badges.forEach((b) => {
          toast.success(`🏆 Badge Unlocked: ${b.name}!`);
        });
      }
      if (onLessonCompleted) {
        onLessonCompleted(res);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to complete lesson');
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="space-y-6 min-w-0 max-w-full overflow-hidden">
      {/* Lesson Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/60">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="text-xs px-2.5 py-0.5 border-purple-500/40 text-purple-300 bg-purple-500/10">
              {lesson.content_type === 'VIDEO' && <Video className="w-3 h-3 mr-1" />}
              {lesson.content_type === 'AUDIO' && <Music className="w-3 h-3 mr-1" />}
              {lesson.content_type === 'HYBRID' && <Sparkles className="w-3 h-3 mr-1" />}
              {lesson.content_type === 'TEXT' && <FileText className="w-3 h-3 mr-1" />}
              {lesson.content_type} Lesson
            </Badge>
            <Badge variant="secondary" className="text-xs font-semibold px-2 py-0.5">
              <Clock className="w-3 h-3 mr-1 text-muted-foreground" /> {lesson.duration_minutes} mins
            </Badge>
            <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold text-xs px-2.5 py-0.5">
              <Zap className="w-3 h-3 mr-1 fill-slate-950" /> +{lesson.xp_reward} XP
            </Badge>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground break-words">{lesson.title}</h2>
        </div>

        <Button
          onClick={handleMarkComplete}
          disabled={completed || completing}
          className={`shrink-0 font-bold shadow-lg text-xs sm:text-sm px-5 py-2.5 rounded-xl transition-all ${
            completed
              ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-600/30'
              : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-600/20'
          }`}
        >
          {completed ? (
            <>
              <CheckCircle2 className="w-4 h-4 mr-1.5" /> Completed (+{lesson.xp_reward} XP)
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-1.5" /> {completing ? 'Saving...' : 'Finish Lesson'}
            </>
          )}
        </Button>
      </div>

      {/* Video Player */}
      {(lesson.content_type === 'VIDEO' || lesson.content_type === 'HYBRID') && lesson.media_url && (
        <Card className="overflow-hidden border border-purple-500/30 shadow-xl bg-slate-950 rounded-2xl">
          <CardContent className="p-0 relative group">
            {!videoError && youTubeEmbedUrl ? (
              <iframe
                src={youTubeEmbedUrl}
                title={lesson.title}
                className="w-full aspect-video rounded-t-2xl bg-black border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                onError={() => setVideoError(true)}
              />
            ) : !videoError ? (
              <video
                ref={videoRef}
                src={lesson.media_url}
                controls
                onTimeUpdate={handleVideoTimeUpdate}
                onPlay={() => setVideoPlaying(true)}
                onPause={() => setVideoPlaying(false)}
                onError={() => setVideoError(true)}
                className="w-full aspect-video object-cover rounded-t-2xl bg-black"
              />
            ) : (
              <div className="p-8 bg-slate-900 border-b border-slate-800 text-center space-y-3">
                <Video className="w-10 h-10 text-amber-400 mx-auto" />
                <h4 className="font-bold text-base text-foreground">Video Stream Unavailable (Server/Network Offline)</h4>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  Unable to connect to live stream server. You can view the video directly using the URL link below:
                </p>
                <div className="pt-2">
                  <a
                    href={lesson.media_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/20"
                  >
                    🔗 Open Video: {lesson.title} ({lesson.media_url})
                  </a>
                </div>
              </div>
            )}

            {/* Video Source Metadata Bar */}
            <div className="p-3 bg-slate-900/90 backdrop-blur-md flex items-center justify-between border-t border-slate-800 text-xs flex-wrap gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Video className="w-4 h-4 text-purple-400 shrink-0" />
                <span className="font-semibold text-slate-200 truncate">Video Title: {lesson.title}</span>
              </div>
              <a
                href={lesson.media_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-300 hover:text-purple-200 underline font-semibold text-[11px] truncate max-w-xs"
              >
                🔗 Embedded Direct Link ({lesson.media_url})
              </a>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Audio Player */}
      {(lesson.content_type === 'AUDIO' || lesson.content_type === 'HYBRID') && lesson.media_url && (
        <Card className="border border-indigo-500/30 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/40 p-5 rounded-2xl shadow-lg">
          <audio
            ref={audioRef}
            src={lesson.media_url}
            onTimeUpdate={handleAudioTimeUpdate}
            onEnded={() => setAudioPlaying(false)}
          />
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={toggleAudioPlay}
                  className="p-3.5 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-500/30 hover:scale-105 transition-transform"
                >
                  {audioPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-white" />}
                </button>
                <div>
                  <h4 className="font-bold text-sm text-foreground break-words">{lesson.title}</h4>
                  <p className="text-xs text-indigo-300">Audio Lesson Stream</p>
                </div>
              </div>

              {/* Waveform Animation */}
              <div className="flex items-center gap-1 h-6 px-2">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((bar) => (
                  <div
                    key={bar}
                    className={`w-1 rounded-full bg-indigo-500 transition-all ${
                      audioPlaying ? 'animate-pulse' : 'h-2 opacity-40'
                    }`}
                    style={{
                      height: audioPlaying ? `${Math.sin(bar + Date.now()) * 12 + 16}px` : '8px',
                      animationDelay: `${bar * 100}ms`,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Audio Progress Bar */}
            <div className="space-y-1">
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all"
                  style={{ width: `${audioProgress}%` }}
                />
              </div>
            </div>

            {/* Audio Controls Bar */}
            <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setAudioMuted(!audioMuted);
                    if (audioRef.current) audioRef.current.muted = !audioMuted;
                  }}
                  className="hover:text-foreground p-1"
                >
                  {audioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex items-center gap-1">
                {[1.0, 1.25, 1.5].map((sp) => (
                  <button
                    key={sp}
                    onClick={() => handleAudioSpeedChange(sp)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      audioSpeed === sp ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {sp}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Markdown Section-by-Section Lesson Content */}
      <Card className="border border-border/60 bg-card/70 backdrop-blur-md rounded-2xl p-6 sm:p-8 space-y-6 min-w-0 max-w-full overflow-hidden">
        {sections.length > 1 && (
          <div className="space-y-3 pb-4 border-b border-border/50">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-purple-500/20 text-purple-300">
                  <Layers className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-foreground">
                  Lesson Sections ({activeSectionIdx + 1} of {sections.length})
                </span>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="h-7 text-[11px] gap-1.5 border-border/60 text-muted-foreground hover:text-foreground"
                onClick={() => setShowAllSections(!showAllSections)}
              >
                <List className="w-3.5 h-3.5" />
                {showAllSections ? 'Section View' : 'Show All Sections'}
              </Button>
            </div>

            {/* Section Tab Chips */}
            {!showAllSections && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none max-w-full">
                {sections.map((sec, idx) => (
                  <button
                    key={sec.id}
                    onClick={() => setActiveSectionIdx(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 ${
                      activeSectionIdx === idx
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                        : 'bg-muted/40 border border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted/80'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-slate-900/60 text-[10px] flex items-center justify-center font-bold">
                      {idx + 1}
                    </span>
                    <span className="truncate max-w-[160px]">{sec.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Markdown Render Area with strict wrapping */}
        <div className="prose prose-invert max-w-none prose-purple min-w-0 max-w-full overflow-hidden break-words">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ node, ...props }) => <h1 className="text-xl sm:text-2xl font-extrabold mt-4 mb-3 text-foreground break-words" {...props} />,
              h2: ({ node, ...props }) => <h2 className="text-lg font-bold mt-5 mb-2 text-purple-300 border-b border-border/40 pb-1.5 break-words" {...props} />,
              h3: ({ node, ...props }) => <h3 className="text-base font-bold mt-4 mb-2 text-foreground break-words" {...props} />,
              p: ({ node, ...props }) => <p className="mb-3.5 leading-relaxed text-muted-foreground text-sm break-words" {...props} />,
              ul: ({ node, ...props }) => <ul className="list-disc list-inside mb-4 space-y-1 text-sm text-muted-foreground break-words" {...props} />,
              ol: ({ node, ...props }) => <ol className="list-decimal list-inside mb-4 space-y-1 text-sm text-muted-foreground break-words" {...props} />,
              table: ({ node, ...props }) => (
                <div className="overflow-x-auto max-w-full my-4 rounded-xl border border-border/60">
                  <table className="w-full text-xs text-left border-collapse" {...props} />
                </div>
              ),
              th: ({ node, ...props }) => <th className="bg-slate-900 p-2.5 font-bold text-foreground border-b border-border/60" {...props} />,
              td: ({ node, ...props }) => <td className="p-2.5 border-b border-border/40 text-muted-foreground" {...props} />,
              code: ({ node, className, children, ...props }) => (
                <code className="bg-purple-950/40 text-purple-300 px-1.5 py-0.5 rounded font-mono text-xs break-words" {...props}>
                  {children}
                </code>
              ),
              pre: ({ node, children, ...props }) => (
                <pre className="bg-slate-950 p-4 rounded-xl overflow-x-auto max-w-full text-xs font-mono text-slate-200 my-4 border border-purple-500/30 whitespace-pre-wrap break-words" {...props}>
                  {children}
                </pre>
              ),
              a: ({ node, href, children, ...props }) => {
                const ytUrl = href ? getYouTubeEmbedUrl(href) : null;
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
                  <a href={href} target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline font-semibold" {...props}>
                    {children}
                  </a>
                );
              },
              blockquote: ({ node, ...props }) => (
                <blockquote className="border-l-4 border-purple-500/60 bg-purple-500/5 px-4 py-2 italic text-muted-foreground my-4 rounded-r-xl break-words" {...props} />
              ),
            }}
          >
            {showAllSections || sections.length <= 1 ? lesson.content_markdown : activeSection.content}
          </ReactMarkdown>
        </div>

        {/* Section Navigation Footer Stepper */}
        {sections.length > 1 && !showAllSections && (
          <div className="flex items-center justify-between pt-4 border-t border-border/50 flex-wrap gap-3">
            <Button
              variant="outline"
              size="sm"
              disabled={activeSectionIdx === 0}
              onClick={() => setActiveSectionIdx((prev) => Math.max(0, prev - 1))}
              className="text-xs font-semibold gap-1.5 border-border/60 rounded-xl"
            >
              <ChevronLeft className="w-4 h-4" /> Previous Section
            </Button>

            <span className="text-xs text-muted-foreground font-semibold">
              Section {activeSectionIdx + 1} of {sections.length}
            </span>

            {activeSectionIdx < sections.length - 1 ? (
              <Button
                size="sm"
                onClick={() => setActiveSectionIdx((prev) => Math.min(sections.length - 1, prev + 1))}
                className="text-xs font-bold gap-1.5 bg-purple-600 text-white hover:bg-purple-500 rounded-xl"
              >
                Next Section <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={handleMarkComplete}
                disabled={completed || completing}
                className="text-xs font-bold gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl shadow-md"
              >
                {completed ? 'Lesson Completed 🎉' : 'Finish Lesson & Claim XP 🎉'}
              </Button>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
