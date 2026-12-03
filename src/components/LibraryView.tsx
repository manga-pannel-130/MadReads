import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Star, Plus, Minus, CheckCircle, Clock, ShieldCheck, Edit3, Trash2, Tag, ChevronRight, Search } from 'lucide-react';
import { Book, ReadingStatus } from '../types';

interface LibraryViewProps {
  books: Book[];
  onSelectBook: (book: Book) => void;
  onUpdateProgress: (bookId: string, newPage: number) => void;
  onUpdateStatus: (bookId: string, newStatus: ReadingStatus) => void;
  onOpenTimerForBook: (bookId: string) => void;
  onOpenSearchModal: () => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  books,
  onSelectBook,
  onUpdateProgress,
  onUpdateStatus,
  onOpenTimerForBook,
  onOpenSearchModal,
}) => {
  const [selectedShelf, setSelectedShelf] = useState<ReadingStatus | 'all'>('reading');
  const [librarySearch, setLibrarySearch] = useState('');

  const filteredBooks = books.filter((b) => {
    const matchesShelf = selectedShelf === 'all' ? true : b.status === selectedShelf;
    const matchesSearch =
      !librarySearch.trim() ||
      b.title.toLowerCase().includes(librarySearch.toLowerCase()) ||
      b.author.toLowerCase().includes(librarySearch.toLowerCase()) ||
      b.genre.toLowerCase().includes(librarySearch.toLowerCase());
    return matchesShelf && matchesSearch;
  });

  return (
    <div className="space-y-4 pb-20">
      {/* Search within personal library */}
      <div className="relative">
        <Search className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={librarySearch}
          onChange={(e) => setLibrarySearch(e.target.value)}
          placeholder="Filter your library by title, author, or genre..."
          className="w-full bg-stone-900 border border-stone-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-stone-500 focus:outline-hidden focus:ring-1 focus:ring-cyan-500 shadow-xs"
        />
      </div>

      {/* Shelf Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-stone-800/60 rounded-2xl overflow-x-auto no-scrollbar">
        {[
          { id: 'all', label: 'All Books' },
          { id: 'reading', label: 'Reading Now' },
          { id: 'want_to_read', label: 'To Read' },
          { id: 'completed', label: 'Completed' },
        ].map((tab) => {
          const count = books.filter((b) => (tab.id === 'all' ? true : b.status === tab.id)).length;
          const active = selectedShelf === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedShelf(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                active
                  ? 'bg-stone-700 text-white shadow-xs'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <span>{tab.label}</span>
              <span className="ml-1 text-[10px] opacity-60">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Book Cards Grid */}
      {filteredBooks.length === 0 ? (
        <div className="text-center py-16 bg-stone-900 border border-stone-800 rounded-3xl p-6 space-y-3 text-stone-100">
          <BookOpen className="w-10 h-10 text-stone-600 mx-auto" />
          <h3 className="font-serif font-bold text-base text-stone-200">
            {selectedShelf === 'reading'
              ? 'No books currently in progress'
              : selectedShelf === 'want_to_read'
              ? 'Your "To Read" shelf is empty'
              : selectedShelf === 'completed'
              ? 'No completed books yet'
              : 'Your library is empty'}
          </h3>
          <p className="text-xs text-stone-400 max-w-xs mx-auto">
            Discover your next obsession across 30,000,000+ books in our global catalog!
          </p>
          <button
            onClick={onOpenSearchModal}
            className="px-4 py-2 rounded-xl bg-cyan-600 text-white font-semibold text-xs shadow-xs hover:bg-cyan-500 transition-colors inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Search Global Library</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBooks.map((book) => {
            const percent = Math.min(100, Math.round((book.currentPage / book.pageCount) * 100));

            return (
              <div
                key={book.id}
                className="bg-stone-900 border border-stone-800 hover:border-cyan-500/50 rounded-3xl p-4 shadow-sm transition-all space-y-3 text-stone-100"
              >
                <div
                  onClick={() => onSelectBook(book)}
                  className="flex gap-3.5 items-start cursor-pointer group"
                >
                  {/* Book Cover */}
                  <div className="w-18 h-26 rounded-xl overflow-hidden bg-stone-800 border border-stone-700 shrink-0 shadow-md relative">
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                    {book.isVerified && (
                      <span
                        className="absolute bottom-1 right-1 bg-emerald-600 text-white p-0.5 rounded-full shadow-xs"
                        title="Verified Read"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <h4 className="font-serif font-bold text-sm text-white leading-snug line-clamp-2 group-hover:text-cyan-300 transition-colors">
                        {book.title}
                      </h4>
                      <ChevronRight className="w-4 h-4 text-stone-600 group-hover:text-cyan-400 transition-colors shrink-0" />
                    </div>
                    <p className="text-xs text-stone-400 font-medium mt-0.5 truncate">
                      by {book.author}
                    </p>

                    <div className="flex items-center gap-1.5 text-[10px] text-stone-500 mt-1 flex-wrap">
                      <span className="bg-stone-800 px-1.5 py-0.5 rounded border border-stone-700">{book.genre}</span>
                      <span>·</span>
                      <span>{book.pageCount} pages</span>
                    </div>

                    {/* Progress Bar for Reading Now */}
                    {book.status === 'reading' && (
                      <div className="mt-2.5 space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-stone-300">
                          <span>
                            {book.currentPage} / {book.pageCount} pgs
                          </span>
                          <span className="text-cyan-400 font-bold font-mono">{percent}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-stone-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-cyan-500 rounded-full transition-all"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Star Rating for Completed */}
                    {book.status === 'completed' && book.rating && (
                      <div className="flex items-center gap-1 text-amber-400 text-xs mt-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span key={star}>
                            {star <= (book.rating || 0) ? '★' : '☆'}
                          </span>
                        ))}
                        <span className="text-[11px] text-stone-500 font-sans ml-1">
                          ({book.rating}/5)
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Review Snippet */}
                {book.review && (
                  <div className="p-2.5 bg-stone-800/60 rounded-xl text-xs text-stone-300 italic border border-stone-700/60">
                    "{book.review}"
                  </div>
                )}

                {/* Granular Quick Adder / Subtractor buttons on the card */}
                <div className="flex items-center justify-between pt-2 border-t border-stone-800 text-xs">
                  {book.status === 'reading' ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onUpdateProgress(book.id, book.currentPage - 5)}
                        className="px-2 py-0.5 rounded-lg bg-rose-950/70 border border-rose-800 text-rose-300 text-[10px] font-bold"
                        title="Remove 5 pages accidentally logged"
                      >
                        -5
                      </button>
                      <button
                        onClick={() => onUpdateProgress(book.id, book.currentPage + 5)}
                        className="px-2 py-0.5 rounded-lg bg-cyan-950/70 border border-cyan-800 text-cyan-300 text-[10px] font-bold"
                        title="Add 5 pages"
                      >
                        +5
                      </button>
                      <button
                        onClick={() => onUpdateProgress(book.id, book.currentPage + 15)}
                        className="px-2.5 py-0.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-semibold"
                        title="Add 15 pages"
                      >
                        +15 pgs
                      </button>
                    </div>
                  ) : book.status === 'want_to_read' ? (
                    <button
                      onClick={() => onUpdateStatus(book.id, 'reading')}
                      className="text-[11px] font-semibold text-cyan-300 bg-cyan-950/80 hover:bg-cyan-900 px-3 py-1 rounded-xl border border-cyan-800 transition-colors"
                    >
                      Start Reading
                    </button>
                  ) : (
                    <button
                      onClick={() => onSelectBook(book)}
                      className="text-[11px] font-semibold text-stone-400 hover:text-white flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>{book.review ? 'Edit Review' : 'Add Review'}</span>
                    </button>
                  )}

                  <div className="flex items-center gap-2">
                    {book.status === 'reading' && (
                      <button
                        onClick={() => onOpenTimerForBook(book.id)}
                        className="text-[11px] font-semibold text-stone-400 hover:text-white flex items-center gap-1"
                      >
                        <Clock className="w-3 h-3 text-cyan-400" />
                        <span>Timer</span>
                      </button>
                    )}
                    <button
                      onClick={() => onSelectBook(book)}
                      className="text-[11px] text-cyan-400 hover:underline"
                    >
                      Full Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
