import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, BookOpen, Share2, ShieldCheck, Check, Clock, Trash2, Plus } from 'lucide-react';
import { Book, ReadingStatus } from '../types';

interface BookDetailModalProps {
  book: Book | null;
  isOpen: boolean;
  isOnShelf?: boolean;
  onClose: () => void;
  onAddBookToShelf?: (book: Omit<Book, 'id'>, status: ReadingStatus) => void;
  onUpdatePage: (bookId: string, page: number) => void;
  onUpdateStatus: (bookId: string, status: ReadingStatus) => void;
  onUpdateReview: (bookId: string, rating: number, review: string) => void;
  onDeleteBook?: (bookId: string) => void;
  onShareToCommunity?: (book: Book) => void;
  onOpenTimer?: (bookId: string) => void;
}

export const BookDetailModal: React.FC<BookDetailModalProps> = ({
  book,
  isOpen,
  isOnShelf = true,
  onClose,
  onAddBookToShelf,
  onUpdatePage,
  onUpdateStatus,
  onUpdateReview,
  onDeleteBook,
  onShareToCommunity,
  onOpenTimer,
}) => {
  const [inputPage, setInputPage] = useState<number>(book?.currentPage || 0);
  const [rating, setRating] = useState<number>(book?.rating || 5);
  const [reviewText, setReviewText] = useState<string>(book?.review || '');
  const [isSavedNotice, setIsSavedNotice] = useState(false);

  useEffect(() => {
    if (book) {
      setInputPage(book.currentPage || 0);
      setRating(book.rating || 5);
      setReviewText(book.review || '');
      setIsSavedNotice(false);
    }
  }, [book?.id, book?.currentPage]);

  if (!isOpen || !book) return null;

  const safePageCount = Math.max(1, book.pageCount || 320);
  const percent = Math.min(100, Math.round((inputPage / safePageCount) * 100));

  const handleAdjustPage = (delta: number) => {
    const next = Math.max(0, Math.min(safePageCount, inputPage + delta));
    setInputPage(next);
    onUpdatePage(book.id, next);
  };

  const handlePageDirectInput = (val: number) => {
    const next = Math.max(0, Math.min(safePageCount, isNaN(val) ? 0 : val));
    setInputPage(next);
    onUpdatePage(book.id, next);
  };

  const handleSaveReview = () => {
    onUpdateReview(book.id, rating, reviewText);
    setIsSavedNotice(true);
    setTimeout(() => setIsSavedNotice(false), 2000);
  };

  const handleAddRecommended = (status: ReadingStatus) => {
    if (!onAddBookToShelf) return;
    onAddBookToShelf(
      {
        title: book.title,
        author: book.author,
        coverUrl: book.coverUrl,
        pageCount: safePageCount,
        currentPage: status === 'completed' ? safePageCount : 0,
        status,
        genre: book.genre,
        notes: book.notes,
        dateStarted: status === 'reading' ? new Date().toISOString().split('T')[0] : undefined,
        dateCompleted: status === 'completed' ? new Date().toISOString().split('T')[0] : undefined,
      },
      status
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="w-full sm:max-w-lg bg-stone-900 border border-stone-800 text-stone-100 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[92vh] sm:max-h-[680px] overflow-hidden"
      >
        {/* Header bar */}
        <div className="px-5 py-3.5 border-b border-stone-800 flex items-center justify-between shrink-0 bg-stone-900/90">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-semibold text-stone-300">Book Overview & Progress Tracker</span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 flex items-center justify-center text-stone-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Top Hero Section */}
          <div className="flex gap-4 items-start">
            <div className="w-24 h-36 rounded-xl overflow-hidden bg-stone-800 border border-stone-700 shrink-0 shadow-lg relative">
              <img
                src={book.coverUrl}
                alt={book.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              {book.isVerified && (
                <span className="absolute bottom-1 right-1 bg-emerald-600 text-white p-1 rounded-full shadow-md" title="Verified Read">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </span>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-serif font-bold text-lg text-white leading-tight">
                {book.title}
              </h3>
              <p className="text-xs font-medium text-stone-400 mt-1">
                by {book.author}
              </p>

              <div className="flex items-center gap-2 text-[11px] text-stone-400 mt-2 flex-wrap">
                <span className="bg-stone-800 px-2 py-0.5 rounded-md border border-stone-700">{book.genre}</span>
                <span>·</span>
                <span>{safePageCount} pages</span>
              </div>

              {/* Status Switcher or Add to Shelf */}
              {isOnShelf ? (
                <div className="mt-3">
                  <label className="text-[10px] uppercase font-bold text-stone-400 tracking-wider block mb-1">
                    Shelf Status
                  </label>
                  <select
                    value={book.status}
                    onChange={(e) => onUpdateStatus(book.id, e.target.value as ReadingStatus)}
                    className="bg-stone-800 border border-stone-700 text-xs text-white rounded-xl px-2.5 py-1.5 focus:outline-hidden focus:ring-1 focus:ring-cyan-500"
                  >
                    <option value="reading">Reading Now</option>
                    <option value="want_to_read">To Read (Want to Read)</option>
                    <option value="completed">Completed / Read</option>
                    <option value="dnf">Did Not Finish (DNF)</option>
                  </select>
                </div>
              ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    onClick={() => handleAddRecommended('reading')}
                    className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1 shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Start Reading</span>
                  </button>
                  <button
                    onClick={() => handleAddRecommended('want_to_read')}
                    className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 text-xs font-semibold"
                  >
                    + Want to Read
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Granular Page Tracker & Corrector (only when book is on shelf) */}
          {isOnShelf && (
            <div className="bg-stone-800/80 rounded-2xl p-4 border border-stone-700/80 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    Reading Progress
                  </h4>
                  <p className="text-[11px] text-stone-400">
                    Track pages accurately or remove mistakes
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-mono text-base font-bold text-cyan-400">{percent}%</span>
                  <span className="text-[10px] text-stone-500 block">
                    {inputPage} of {safePageCount} pgs
                  </span>
                </div>
              </div>

              {/* Slider */}
              <input
                type="range"
                min={0}
                max={safePageCount}
                value={inputPage}
                onChange={(e) => handlePageDirectInput(Number(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-stone-700 rounded-lg"
              />

              {/* Exact Number Input */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-stone-400 font-medium">Exact Current Page:</span>
                <input
                  type="number"
                  min={0}
                  max={safePageCount}
                  value={inputPage}
                  onChange={(e) => handlePageDirectInput(Number(e.target.value))}
                  className="w-20 text-center font-mono font-bold text-sm bg-stone-900 border border-stone-700 rounded-lg py-1 text-white focus:outline-hidden focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              {/* Quick Increment & Decrement Buttons */}
              <div className="pt-2 border-t border-stone-700/60">
                <div className="text-[10px] uppercase font-bold text-stone-400 tracking-wider mb-1.5 flex justify-between">
                  <span>Quick Add Pages</span>
                  <span className="text-rose-400">Mistake Correction (Subtract)</span>
                </div>
                <div className="grid grid-cols-7 gap-1">
                  <button
                    onClick={() => handleAdjustPage(-10)}
                    className="py-1 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800/60 text-rose-300 font-mono text-[11px] font-bold"
                    title="Remove 10 pages"
                  >
                    -10
                  </button>
                  <button
                    onClick={() => handleAdjustPage(-5)}
                    className="py-1 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800/60 text-rose-300 font-mono text-[11px] font-bold"
                    title="Remove 5 pages"
                  >
                    -5
                  </button>
                  <button
                    onClick={() => handleAdjustPage(-1)}
                    className="py-1 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800/60 text-rose-300 font-mono text-[11px] font-bold"
                    title="Remove 1 page"
                  >
                    -1
                  </button>

                  <div className="flex items-center justify-center text-stone-500 font-mono">|</div>

                  <button
                    onClick={() => handleAdjustPage(1)}
                    className="py-1 rounded-lg bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-800/60 text-cyan-300 font-mono text-[11px] font-bold"
                    title="Add 1 page"
                  >
                    +1
                  </button>
                  <button
                    onClick={() => handleAdjustPage(5)}
                    className="py-1 rounded-lg bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-800/60 text-cyan-300 font-mono text-[11px] font-bold"
                    title="Add 5 pages"
                  >
                    +5
                  </button>
                  <button
                    onClick={() => handleAdjustPage(10)}
                    className="py-1 rounded-lg bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-800/60 text-cyan-300 font-mono text-[11px] font-bold"
                    title="Add 10 pages"
                  >
                    +10
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Book Summary / Description */}
          <div className="space-y-1">
            <h4 className="text-xs font-semibold text-stone-300">Synopsis & Book Details</h4>
            <p className="text-xs text-stone-400 leading-relaxed bg-stone-800/40 p-3 rounded-xl border border-stone-800">
              {book.notes || `An acclaimed work in ${book.genre} by ${book.author}.`}
            </p>
          </div>

          {/* Rating & Review Editor (when on shelf) */}
          {isOnShelf && (
            <div className="bg-stone-800/80 rounded-2xl p-4 border border-stone-700/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Your Star Rating & Thoughts</span>
                <div className="flex items-center gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      onClick={() => setRating(s)}
                      className="p-1 hover:scale-115 transition-transform"
                    >
                      {s <= rating ? '★' : '☆'}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="What made this book memorable? Quotes, plot highlights, character impressions..."
                rows={3}
                className="w-full bg-stone-900 border border-stone-700 rounded-xl p-2.5 text-xs text-white placeholder:text-stone-500 focus:outline-hidden focus:ring-1 focus:ring-cyan-500"
              />

              <div className="flex items-center justify-between pt-1">
                {isSavedNotice ? (
                  <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Saved!
                  </span>
                ) : (
                  <span />
                )}
                <button
                  onClick={handleSaveReview}
                  className="px-4 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs shadow-xs"
                >
                  Save Review
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Actions Footer */}
        <div className="p-4 border-t border-stone-800 bg-stone-900 flex items-center gap-2 shrink-0">
          {isOnShelf && onOpenTimer && book.status === 'reading' && (
            <button
              onClick={() => {
                onClose();
                onOpenTimer(book.id);
              }}
              className="flex-1 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold flex items-center justify-center gap-2 border border-stone-700"
            >
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Launch Focus Timer</span>
            </button>
          )}

          {isOnShelf && onShareToCommunity && (
            <button
              onClick={() => {
                onShareToCommunity(book);
                onClose();
              }}
              className="py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Share2 className="w-4 h-4" />
              <span>Share to Community</span>
            </button>
          )}

          {isOnShelf && onDeleteBook && (
            <button
              onClick={() => {
                onDeleteBook(book.id);
                onClose();
              }}
              className="p-2.5 rounded-xl bg-stone-800 hover:bg-rose-900/50 text-stone-400 hover:text-rose-300 border border-stone-700 transition-colors"
              title="Remove book from shelf"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
