import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, Plus, Check, Info, Loader2, X, BookOpen, Sparkles, Filter, Globe } from 'lucide-react';
import { searchOpenLibrary, CURATED_GENRE_BOOKS, SearchBookResult } from '../services/bookApi';
import { Book, ReadingStatus } from '../types';

interface BookSearchModalProps {
  isOpen: boolean;
  initialQuery?: string;
  onClose: () => void;
  onAddBook: (book: Omit<Book, 'id'>, initialStatus: ReadingStatus) => void;
  existingBookTitles: string[];
}

export const BookSearchModal: React.FC<BookSearchModalProps> = ({
  isOpen,
  initialQuery = '',
  onClose,
  onAddBook,
  existingBookTitles,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [results, setResults] = useState<SearchBookResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showArchInfo, setShowArchInfo] = useState(false);
  const [addedBookKeys, setAddedBookKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (isOpen) {
      setQuery(initialQuery || '');
      setAddedBookKeys(new Set());
    }
  }, [isOpen, initialQuery]);

  // Load curated genre or search results
  useEffect(() => {
    if (!isOpen) return;

    if (!query.trim()) {
      if (selectedGenre === 'All') {
        const allCurated: SearchBookResult[] = [];
        Object.values(CURATED_GENRE_BOOKS).forEach((list) => {
          allCurated.push(...list.slice(0, 2));
        });
        setResults(allCurated);
      } else {
        setResults(CURATED_GENRE_BOOKS[selectedGenre] || []);
      }
      setIsLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const data = await searchOpenLibrary(query);
        setResults(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [query, selectedGenre, isOpen]);

  if (!isOpen) return null;

  const handleAdd = (bookResult: SearchBookResult, status: ReadingStatus) => {
    onAddBook(
      {
        title: bookResult.title,
        author: bookResult.author,
        coverUrl: bookResult.coverUrl,
        pageCount: bookResult.pageCount || 320,
        currentPage: status === 'completed' ? bookResult.pageCount : 0,
        status,
        genre: bookResult.genre || selectedGenre || 'General Fiction',
        tags: bookResult.subjects || [bookResult.genre],
        notes: bookResult.description,
        dateStarted: status === 'reading' ? new Date().toISOString().split('T')[0] : undefined,
        dateCompleted: status === 'completed' ? new Date().toISOString().split('T')[0] : undefined,
      },
      status
    );

    setAddedBookKeys((prev) => new Set(prev).add(bookResult.id));
  };

  const genres = ['All', 'Fantasy', 'Sci-Fi', 'Mystery', 'Romance', 'Classics', 'Non-Fiction'];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-stone-900/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="bg-stone-50 w-full sm:max-w-2xl h-[90vh] sm:h-[680px] rounded-t-3xl sm:rounded-3xl flex flex-col shadow-2xl overflow-hidden border border-stone-200"
      >
        {/* Header */}
        <div className="p-4 bg-white border-b border-stone-200 shrink-0">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <h2 className="font-serif font-bold text-lg text-stone-900">Global Book Library</h2>
              <span className="text-[11px] text-stone-500 font-sans">
                Powered by Open Library (30M+ Books)
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setShowArchInfo(!showArchInfo)}
                className="flex items-center gap-1 text-[11px] font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 px-2.5 py-1 rounded-full border border-amber-200 transition-colors"
                title="Learn how we provide 30M books without slowing down your phone"
              >
                <Info className="w-3.5 h-3.5" />
                <span>How It Works</span>
              </button>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Architecture Explanation Banner */}
          {showArchInfo && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-3 p-3 bg-gradient-to-r from-amber-50 to-stone-100 border border-amber-200 rounded-xl text-xs text-stone-700 leading-relaxed"
            >
              <div className="font-semibold text-amber-950 flex items-center gap-1.5 mb-1">
                <Globe className="w-3.5 h-3.5 text-amber-800" />
                <span>Zero-Bloat Cloud Architecture: 30,000,000+ Books On Demand</span>
              </div>
              <p className="text-[11px] text-stone-600">
                To keep your app blazing fast, MadReads never forces you to download a giant local database. Instead:
              </p>
              <ul className="list-disc pl-4 mt-1 space-y-0.5 text-[11px] text-stone-600">
                <li><strong>Real-time Open Library REST API:</strong> Live search queries fetch metadata & covers asynchronously in tiny JSON packets (&lt;15 KB).</li>
                <li><strong>CDN Image Delivery:</strong> High-res covers load directly from Open Library's global image cache.</li>
                <li><strong>Client State Hydration:</strong> Only the books you choose to track get saved to your device.</li>
              </ul>
            </motion.div>
          )}

          {/* Search Input Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, author, ISBN (e.g. Dune, Andy Weir, Fantasy)..."
              className="w-full bg-stone-100 rounded-xl pl-9.5 pr-8 py-2.5 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:ring-1 focus:ring-amber-600 border border-stone-200"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 text-xs"
              >
                Clear
              </button>
            )}
          </div>

          {/* Genre Filter Pills */}
          <div className="flex items-center gap-1.5 mt-2.5 overflow-x-auto no-scrollbar pb-1">
            {genres.map((g) => (
              <button
                key={g}
                onClick={() => {
                  setSelectedGenre(g);
                  if (query) setQuery('');
                }}
                className={`text-[11px] font-medium px-3 py-1 rounded-full whitespace-nowrap transition-colors ${
                  selectedGenre === g && !query
                    ? 'bg-amber-800 text-white shadow-xs'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 text-stone-400 gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-amber-700" />
              <p className="text-xs">Searching global library archives...</p>
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-16 text-stone-400">
              <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-40 text-amber-900" />
              <p className="text-xs font-medium text-stone-600">No books found for "{query}"</p>
              <p className="text-[11px] text-stone-400 mt-1">Try another title, author name, or select a genre above.</p>
            </div>
          ) : (
            results.map((b) => {
              const isAlreadyInShelf = existingBookTitles.some(
                (t) => t.toLowerCase() === b.title.toLowerCase()
              );
              const isJustAdded = addedBookKeys.has(b.id);

              return (
                <div
                  key={b.id}
                  className="bg-white rounded-2xl p-3 border border-stone-200 shadow-2xs flex gap-3.5 items-start hover:border-amber-300 transition-colors"
                >
                  {/* Book Cover */}
                  <div className="w-16 h-22 rounded-lg overflow-hidden bg-stone-100 border border-stone-200 shrink-0 shadow-2xs relative">
                    <img
                      src={b.coverUrl}
                      alt={b.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://placehold.co/200x300/f5efe6/785838?text=${encodeURIComponent(
                          b.title.slice(0, 10)
                        )}`;
                      }}
                    />
                  </div>

                  {/* Book Metadata */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif font-bold text-sm text-stone-900 leading-snug line-clamp-1">
                      {b.title}
                    </h4>
                    <p className="text-xs text-stone-600 font-medium line-clamp-1 mt-0.5">
                      by {b.author}
                    </p>

                    <div className="flex items-center gap-2 text-[11px] text-stone-500 mt-1.5 flex-wrap">
                      <span>{b.pageCount} pages</span>
                      <span aria-hidden="true">·</span>
                      <span>{b.genre || 'Literature'}</span>
                      {b.publishedYear && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{b.publishedYear}</span>
                        </>
                      )}
                    </div>

                    {b.description && (
                      <p className="text-[11px] text-stone-500 line-clamp-2 mt-1 italic">
                        {b.description}
                      </p>
                    )}

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 mt-2.5 pt-2 border-t border-stone-100 flex-wrap">
                      {isAlreadyInShelf || isJustAdded ? (
                        <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          <span>On Your Shelf</span>
                        </span>
                      ) : (
                        <>
                          <button
                            onClick={() => handleAdd(b, 'want_to_read')}
                            className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Want to Read</span>
                          </button>
                          <button
                            onClick={() => handleAdd(b, 'reading')}
                            className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/60 transition-colors flex items-center gap-1"
                          >
                            <BookOpen className="w-3 h-3" />
                            <span>Reading Now</span>
                          </button>
                          <button
                            onClick={() => handleAdd(b, 'completed')}
                            className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors"
                          >
                            Mark Read
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </motion.div>
    </div>
  );
};
