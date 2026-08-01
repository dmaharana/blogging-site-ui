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
} from 'lucide-react';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';

interface RichMediaViewerProps {
  lesson: Lesson;
  isCompleted?: boolean;
  onLessonCompleted?: (res: LessonCompleteResponse) => void;
}

export function RichMediaViewer({ lesson, isCompleted = false, onLessonCompleted }: RichMediaViewerProps) {
  const [completed, setCompleted] = useState(isCompleted);
  const [completing, setCompleting] = useState(false);

  // Video State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoSpeed, setVideoSpeed] = useState(1.0);
  const [videoPlaying, setVideoPlaying] = useState(false);

  // Audio State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState(1.0);
  const [audioProgress, setAudioProgress] = useState(0);

  useEffect(() => {
    setCompleted(isCompleted);
  }, [isCompleted, lesson.id]);

  // Video Auto-Resume & LocalStorage Sync
  useEffect(() => {
    if (videoRef.current && lesson.media_url && lesson.content_type !== 'AUDIO') {
      const savedTime = localStorage.getItem(`video_progress_${lesson.id}`);
      if (savedTime) {
        videoRef.current.currentTime = parseFloat(savedTime);
      }
    }
  }, [lesson.id]);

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
    <div className="space-y-6">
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
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">{lesson.title}</h2>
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
            <video
              ref={videoRef}
              src={lesson.media_url}
              controls
              onTimeUpdate={handleVideoTimeUpdate}
              onPlay={() => setVideoPlaying(true)}
              onPause={() => setVideoPlaying(false)}
              className="w-full aspect-video object-cover rounded-t-2xl bg-black"
            />
            {/* Speed Control Overlay */}
            <div className="p-3 bg-slate-900/90 backdrop-blur-md flex items-center justify-between border-t border-slate-800 text-xs">
              <span className="text-slate-400 font-medium">Video Playback Rate</span>
              <div className="flex items-center gap-1.5">
                {[0.75, 1.0, 1.25, 1.5, 2.0].map((s) => (
                  <button
                    key={s}
                    onClick={() => handleVideoSpeedChange(s)}
                    className={`px-2 py-1 rounded-md font-bold text-[11px] transition-all ${
                      videoSpeed === s
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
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
                  <h4 className="font-bold text-sm text-foreground">{lesson.title}</h4>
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

      {/* Markdown Lesson Content */}
      <Card className="border border-border/60 bg-card/70 backdrop-blur-md rounded-2xl p-6 sm:p-8">
        <div className="prose prose-invert max-w-none prose-purple prose-headings:font-bold prose-headings:tracking-tight prose-code:bg-purple-950/40 prose-code:text-purple-300 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-pre:bg-slate-950 prose-pre:border prose-pre:border-border/60">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {lesson.content_markdown}
          </ReactMarkdown>
        </div>
      </Card>
    </div>
  );
}
