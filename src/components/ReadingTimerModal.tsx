import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, Volume2, VolumeX, CheckCircle, X, Flame, CloudRain, Coffee } from 'lucide-react';
import { Book, ThemeId, ThemeMode } from '../types';
import { ambienceManager } from '../services/audioAmbience';
import { getThemeStyles } from '../theme/themes';

interface ReadingTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  books: Book[];
  themeId?: ThemeId;
  themeMode?: ThemeMode;
  onSaveSession: (bookId: string, durationMinutes: number, pagesRead: number, ambientSound: string) => void;
}

export const ReadingTimerModal: React.FC<ReadingTimerModalProps> = ({
  isOpen,
  onClose,
  books,
  themeId = 'scifi',
  themeMode = 'dark',
  onSaveSession,
}) => {
  const activeBooks = books.filter((b) => b.status === 'reading');
  const [selectedBookId, setSelectedBookId] = useState<string>(
    activeBooks[0]?.id || books[0]?.id || ''
  );
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [pagesRead, setPagesRead] = useState<number>(10);
  const [ambientSound, setAmbientSound] = useState<'off' | 'rain' | 'fireplace' | 'library'>('rain');

  const themeStyles = getThemeStyles(themeId, themeMode);

  useEffect(() => {
    if (isOpen) {
      const currentActive = books.filter((b) => b.status === 'reading');
      if (!selectedBookId || !books.some((b) => b.id === selectedBookId)) {
        setSelectedBookId(currentActive[0]?.id || books[0]?.id || '');
      }
    }
  }, [isOpen, books]);

  // Handle ambient sound playback
  useEffect(() => {
    if (!isOpen) {
      ambienceManager.stop();
      return;
    }
    if (isRunning && ambientSound !== 'off') {
      ambienceManager.play(ambientSound);
    } else {
      ambienceManager.stop();
    }
  }, [isOpen, isRunning, ambientSound]);

  // Timer tick
  useEffect(() => {
    let interval: any = null;
    if (isRunning) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  if (!isOpen) return null;

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFinish = () => {
    setIsRunning(false);
    ambienceManager.stop();
    const durationMins = Math.max(1, Math.round(seconds / 60));
    onSaveSession(selectedBookId, durationMins, pagesRead, ambientSound);
    ambienceManager.playPageTurnSound();
    setSeconds(0);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="bg-stone-900 text-stone-100 w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl border border-stone-800 overflow-hidden"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl overflow-hidden border border-cyan-500/40 bg-stone-800">
              <img
                src={themeStyles.mascotImage}
                alt={themeStyles.mascotTitle}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-white leading-none">
                Reading Nook & Timer
              </h3>
              <p className="text-[11px] text-stone-400 mt-0.5">
                {themeStyles.mascotTitle} is keeping focus time offline
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setIsRunning(false);
              ambienceManager.stop();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center text-stone-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Book Selector */}
        <div className="mt-4">
          <label className="text-[11px] font-semibold text-stone-400 block mb-1">
            Choose what you're reading
          </label>
          {books.length === 0 ? (
            <div className="w-full bg-stone-800/70 border border-stone-700 rounded-xl px-3 py-2 text-xs text-stone-400">
              Free Reading Session (no book added to shelf yet)
            </div>
          ) : (
            <select
              value={selectedBookId}
              onChange={(e) => setSelectedBookId(e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-hidden focus:ring-1 focus:ring-cyan-500"
            >
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} ({b.currentPage} / {b.pageCount} pgs)
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Timer Display */}
        <div className="my-6 text-center">
          <div className="inline-block p-6 rounded-3xl bg-stone-850 border border-cyan-500/30 shadow-xs relative">
            <div className="font-mono text-4xl sm:text-5xl font-bold tracking-tight text-white tabular-nums">
              {formatTime(seconds)}
            </div>
            <p className="text-[10px] text-cyan-400 mt-1 uppercase tracking-wider font-semibold">
              {isRunning ? 'Reading in offline focus mode' : 'Timer Paused'}
            </p>
          </div>
        </div>

        {/* Ambient Soundscape Controls */}
        <div className="bg-stone-800/70 rounded-2xl p-3 border border-stone-700/80 shadow-2xs mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-stone-200 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Offline Ambient Soundscape</span>
            </span>
            <span className="text-[10px] text-emerald-400 font-medium">100% Offline Audio</span>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {[
              { id: 'rain', label: 'Rain', icon: CloudRain },
              { id: 'fireplace', label: 'Hearth', icon: Flame },
              { id: 'library', label: 'Library', icon: Coffee },
              { id: 'off', label: 'Mute', icon: VolumeX },
            ].map((snd) => {
              const Icon = snd.icon;
              const active = ambientSound === snd.id;
              return (
                <button
                  key={snd.id}
                  onClick={() => {
                    const next = snd.id as any;
                    setAmbientSound(next);
                    if (isRunning && next !== 'off') {
                      ambienceManager.play(next);
                    } else if (next === 'off') {
                      ambienceManager.stop();
                    }
                  }}
                  className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-[10px] font-medium transition-all ${
                    active
                      ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/60 font-bold'
                      : 'bg-stone-900/70 text-stone-400 hover:bg-stone-800'
                  }`}
                >
                  <Icon className="w-4 h-4 mb-1" />
                  <span>{snd.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Pages Logged Counter */}
        <div className="flex items-center justify-between bg-stone-800/70 rounded-2xl p-3 border border-stone-700/80 shadow-2xs mb-5">
          <span className="text-xs font-semibold text-stone-200">Pages turned this session:</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPagesRead((p) => Math.max(0, p - 5))}
              className="w-7 h-7 rounded-lg bg-stone-900 hover:bg-stone-700 text-stone-200 text-xs font-bold border border-stone-700"
            >
              -5
            </button>
            <input
              type="number"
              min="0"
              value={pagesRead}
              onChange={(e) => setPagesRead(Math.max(0, Number(e.target.value)))}
              className="w-14 text-center bg-stone-900 border border-stone-700 rounded-lg py-1 text-xs font-bold text-white"
            />
            <button
              onClick={() => setPagesRead((p) => p + 5)}
              className="w-7 h-7 rounded-lg bg-stone-900 hover:bg-stone-700 text-stone-200 text-xs font-bold border border-stone-700"
            >
              +5
            </button>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {!isRunning ? (
            <button
              onClick={() => setIsRunning(true)}
              className="flex-1 h-12 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-[0.98]"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{seconds > 0 ? 'Resume Reading' : 'Start Reading Session'}</span>
            </button>
          ) : (
            <button
              onClick={() => setIsRunning(false)}
              className="flex-1 h-12 rounded-xl bg-stone-700 hover:bg-stone-600 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
            >
              <Pause className="w-4 h-4 fill-white" />
              <span>Pause Timer</span>
            </button>
          )}

          {seconds > 0 && (
            <button
              onClick={handleFinish}
              className="h-12 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-transform active:scale-[0.98]"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Save & Log</span>
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
