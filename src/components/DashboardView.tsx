import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Flame, BookOpen, Plus, Trophy, ChevronRight, Sparkles, Star, Clock, ShieldCheck } from 'lucide-react';
import { Book, UserProfile, Readathon } from '../types';
import { CURATED_GENRE_BOOKS, SearchBookResult } from '../services/bookApi';
import { ResolvedTheme } from '../theme/themes';

interface DashboardViewProps {
  user: UserProfile;
  currentReadingBooks: Book[];
  recentSearches: string[];
  readathons: Readathon[];
  themeStyles: ResolvedTheme;
  onOpenSearch: (initialQuery?: string) => void;
  onSelectBook: (book: Book) => void;
  onSelectRecommendedBook: (rec: SearchBookResult) => void;
  onNavigateToReadathons: () => void;
  onNavigateToTimer: (bookId?: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  currentReadingBooks,
  recentSearches,
  readathons,
  themeStyles,
  onOpenSearch,
  onSelectBook,
  onSelectRecommendedBook,
  onNavigateToReadathons,
  onNavigateToTimer,
}) => {
  const [searchInput, setSearchInput] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      onOpenSearch(searchInput.trim());
    }
  };

  const monthlyReadathon = readathons.find((r) => r.type === 'monthly') || readathons[0];

  // Netflix-style curated category rows
  const interestBooks: SearchBookResult[] = [];
  user.readingInterests.forEach((interest) => {
    const key = Object.keys(CURATED_GENRE_BOOKS).find((k) =>
      interest.toLowerCase().includes(k.toLowerCase())
    );
    if (key && CURATED_GENRE_BOOKS[key]) {
      interestBooks.push(...CURATED_GENRE_BOOKS[key]);
    }
  });
  if (interestBooks.length === 0) {
    interestBooks.push(...(CURATED_GENRE_BOOKS['Sci-Fi'] || []));
  }

  const quickReads: SearchBookResult[] = [
    {
      id: 'rec-quick-1',
      title: 'A Psalm for the Wild-Built',
      author: 'Becky Chambers',
      coverUrl: 'https://covers.openlibrary.org/b/id/10524458-M.jpg',
      pageCount: 160,
      publishedYear: 2021,
      genre: 'Hopepunk / Sci-Fi',
      description: 'A comforting journey through the wilderness between a tea monk and a curious robot.',
    },
    {
      id: 'rec-quick-2',
      title: 'Piranesi',
      author: 'Susanna Clarke',
      coverUrl: 'https://covers.openlibrary.org/b/id/10294871-M.jpg',
      pageCount: 245,
      publishedYear: 2020,
      genre: 'Fantasy Mystery',
      description: 'Piranesi lives in the House. Perhaps he always has. A labyrinth of infinite halls and ocean tides.',
    },
    {
      id: 'rec-quick-3',
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      coverUrl: 'https://covers.openlibrary.org/b/id/8226191-M.jpg',
      pageCount: 180,
      publishedYear: 1925,
      genre: 'Classics',
      description: 'The golden jazz age tragedy of obsession and longing in Long Island.',
    },
  ];

  const epicReads: SearchBookResult[] = [
    {
      id: 'rec-epic-1',
      title: 'Dune',
      author: 'Frank Herbert',
      coverUrl: 'https://covers.openlibrary.org/b/id/10415712-M.jpg',
      pageCount: 658,
      publishedYear: 1965,
      genre: 'Sci-Fi Epic',
      description: 'The seminal masterpiece of spice, sand, and galactic destiny.',
    },
    {
      id: 'rec-epic-2',
      title: 'The Priory of the Orange Tree',
      author: 'Samantha Shannon',
      coverUrl: 'https://covers.openlibrary.org/b/id/8883654-M.jpg',
      pageCount: 848,
      publishedYear: 2019,
      genre: 'High Fantasy',
      description: 'An extraordinary world of dragons, queens, and court intrigue.',
    },
    {
      id: 'rec-epic-3',
      title: 'Project Hail Mary',
      author: 'Andy Weir',
      coverUrl: 'https://covers.openlibrary.org/b/id/10574043-M.jpg',
      pageCount: 496,
      publishedYear: 2021,
      genre: 'Hard Sci-Fi',
      description: 'A lone astronaut must save Earth with the help of an unforgettable unexpected ally.',
    },
  ];

  const lastSearchTerm = recentSearches[0] || 'Sci-Fi';
  const lastSearchRecs = (CURATED_GENRE_BOOKS['Sci-Fi'] || []).concat(CURATED_GENRE_BOOKS['Fantasy'] || []);

  return (
    <div className="space-y-5 pb-20">
      {/* Top Search Bar with Stored Query History */}
      <form onSubmit={handleSearchSubmit} className="relative">
        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search 30M+ books by title, author, ISBN..."
          className="w-full bg-stone-900 border border-stone-800 rounded-2xl pl-10 pr-20 py-3 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-hidden focus:ring-1 focus:ring-cyan-500 shadow-xs"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-[11px] shadow-xs"
        >
          Search
        </button>
      </form>

      {/* Duolingo-style Streak Widget with MadWorm */}
      <div className="bg-stone-900 border border-stone-800 rounded-3xl p-4 shadow-sm text-stone-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl overflow-hidden border border-amber-500/50 shadow-sm shrink-0 bg-stone-800">
            <img
              src={themeStyles.mascotImage}
              alt="MadWorm Mascot"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="font-mono font-bold text-base text-white">
                {user.currentStreak} Day Streak
              </span>
              <span className="text-[10px] text-stone-400">· Best: {user.longestStreak}d</span>
            </div>
            <p className="text-[11px] text-stone-400 mt-0.5">
              MadWorm says: "Turn 10 pages today to keep the fire roaring!"
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigateToTimer()}
          className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-semibold flex items-center gap-1 shrink-0 transition-colors"
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Read Now</span>
        </button>
      </div>

      {/* 1. Currently Reading Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <h3 className="font-serif font-bold text-sm text-white">Currently Reading</h3>
          </div>
          <span className="text-[11px] text-stone-400">
            {currentReadingBooks.length} book{currentReadingBooks.length === 1 ? '' : 's'} in progress
          </span>
        </div>

        {currentReadingBooks.length === 0 ? (
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 text-center space-y-2">
            <BookOpen className="w-8 h-8 text-stone-600 mx-auto" />
            <h4 className="font-serif font-bold text-sm text-stone-300">
              No books currently tracked
            </h4>
            <p className="text-xs text-stone-500 max-w-xs mx-auto">
              Your reading shelf is ready! Pick a book from the Netflix-style recommendations below or use search above.
            </p>
            <button
              onClick={() => onOpenSearch()}
              className="mt-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs inline-flex items-center gap-1.5 shadow-sm"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Explore Global Library</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {currentReadingBooks.map((book) => {
              const percent = Math.min(100, Math.round((book.currentPage / book.pageCount) * 100));
              return (
                <div
                  key={book.id}
                  onClick={() => onSelectBook(book)}
                  className="bg-stone-900 border border-stone-800 hover:border-cyan-500/60 rounded-3xl p-4 shadow-sm cursor-pointer transition-all flex gap-3.5 items-start group"
                >
                  <div className="w-16 h-24 rounded-xl overflow-hidden bg-stone-800 border border-stone-700 shrink-0 shadow-md">
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <h4 className="font-serif font-bold text-sm text-white truncate">
                        {book.title}
                      </h4>
                      <ChevronRight className="w-4 h-4 text-stone-500 group-hover:text-cyan-400 transition-colors shrink-0" />
                    </div>
                    <p className="text-xs text-stone-400 truncate">by {book.author}</p>

                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-stone-400">
                        <span>
                          {book.currentPage} / {book.pageCount} pgs
                        </span>
                        <span className="text-cyan-400 font-mono font-bold">{percent}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-stone-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-cyan-500 rounded-full transition-all duration-300"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-[10px] text-stone-400">
                      <span className="bg-stone-800 px-2 py-0.5 rounded border border-stone-700">
                        {book.genre}
                      </span>
                      <span className="text-cyan-400 font-medium">Click to adjust pages & notes</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Netflix-Style Recommendations Engine (Organized Category Rows) */}
      <div className="space-y-5 pt-2">
        {/* Row 1: Based on Your Interests */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="font-serif font-bold text-sm text-white flex items-center gap-1.5">
              <span>Curated for Your Interests</span>
              <span className="text-[10px] font-sans text-cyan-400 bg-cyan-950/60 border border-cyan-800 px-2 py-0.2 rounded-full">
                Personalized
              </span>
            </h4>
          </div>

          <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-1">
            {interestBooks.slice(0, 5).map((book) => (
              <div
                key={book.id}
                onClick={() => onSelectRecommendedBook(book)}
                className="w-32 shrink-0 bg-stone-900 border border-stone-800 hover:border-cyan-500/50 rounded-2xl p-2 cursor-pointer transition-all group"
              >
                <div className="w-full h-40 rounded-xl overflow-hidden bg-stone-800 border border-stone-700 shadow-xs mb-2">
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h5 className="font-serif font-bold text-xs text-white truncate">{book.title}</h5>
                <p className="text-[10px] text-stone-400 truncate">{book.author}</p>
                <span className="text-[9px] text-stone-500 block mt-0.5">{book.pageCount} pgs</span>
              </div>
            ))}
          </div>
        </div>

        {/* Row 2: Because you searched */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="font-serif font-bold text-sm text-white">
              Because You Searched "{lastSearchTerm}"
            </h4>
          </div>

          <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-1">
            {lastSearchRecs.slice(0, 5).map((book) => (
              <div
                key={book.id}
                onClick={() => onSelectRecommendedBook(book)}
                className="w-32 shrink-0 bg-stone-900 border border-stone-800 hover:border-cyan-500/50 rounded-2xl p-2 cursor-pointer transition-all group"
              >
                <div className="w-full h-40 rounded-xl overflow-hidden bg-stone-800 border border-stone-700 shadow-xs mb-2">
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h5 className="font-serif font-bold text-xs text-white truncate">{book.title}</h5>
                <p className="text-[10px] text-stone-400 truncate">{book.author}</p>
                <span className="text-[9px] text-stone-500 block mt-0.5">{book.pageCount} pgs</span>
              </div>
            ))}
          </div>
        </div>

        {/* Row 3: Quick Weekend Sprints (<250 pgs) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="font-serif font-bold text-sm text-white">
              Quick Weekend Sprints (&lt; 250 Pages)
            </h4>
            <span className="text-[10px] text-stone-400">Easy to finish</span>
          </div>

          <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-1">
            {quickReads.map((book) => (
              <div
                key={book.id}
                onClick={() => onSelectRecommendedBook(book)}
                className="w-32 shrink-0 bg-stone-900 border border-stone-800 hover:border-cyan-500/50 rounded-2xl p-2 cursor-pointer transition-all group"
              >
                <div className="w-full h-40 rounded-xl overflow-hidden bg-stone-800 border border-stone-700 shadow-xs mb-2">
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h5 className="font-serif font-bold text-xs text-white truncate">{book.title}</h5>
                <p className="text-[10px] text-stone-400 truncate">{book.author}</p>
                <span className="text-[9px] text-cyan-400 font-mono font-bold block mt-0.5">
                  {book.pageCount} pgs
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Row 4: Epic Sagas & Doorstoppers */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="font-serif font-bold text-sm text-white">
              Epic Sagas & Doorstoppers (400+ Pages)
            </h4>
            <span className="text-[10px] text-stone-400">Deep immersion</span>
          </div>

          <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-1">
            {epicReads.map((book) => (
              <div
                key={book.id}
                onClick={() => onSelectRecommendedBook(book)}
                className="w-32 shrink-0 bg-stone-900 border border-stone-800 hover:border-cyan-500/50 rounded-2xl p-2 cursor-pointer transition-all group"
              >
                <div className="w-full h-40 rounded-xl overflow-hidden bg-stone-800 border border-stone-700 shadow-xs mb-2">
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h5 className="font-serif font-bold text-xs text-white truncate">{book.title}</h5>
                <p className="text-[10px] text-stone-400 truncate">{book.author}</p>
                <span className="text-[9px] text-purple-400 font-mono font-bold block mt-0.5">
                  {book.pageCount} pgs
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Official Monthly Readathon Spotlight */}
      <div className="pt-2">
        <div
          onClick={onNavigateToReadathons}
          className="bg-gradient-to-r from-stone-900 via-amber-950/60 to-stone-900 border border-amber-500/40 rounded-3xl p-4 shadow-sm text-stone-100 flex items-center justify-between cursor-pointer hover:border-amber-400 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center text-xl shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
                Official Monthly Readathon
              </span>
              <h4 className="font-serif font-bold text-sm text-white">
                {monthlyReadathon.title}
              </h4>
              <p className="text-[11px] text-stone-400">
                {monthlyReadathon.daysRemaining} days remaining · Anti-cheat verified leaderboard
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-amber-400" />
        </div>
      </div>
    </div>
  );
};
