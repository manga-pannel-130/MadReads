import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  MessageSquare,
  Share2,
  Plus,
  UserPlus,
  UserCheck,
  BookOpen,
  Send,
  Sparkles,
  Star,
  ShieldCheck,
  CheckCircle2,
  Trash2,
  Crown,
  Search,
  X,
  Users,
} from 'lucide-react';
import { CommunityPost, Book, UserProfile } from '../types';
import { PublicReaderProfile } from '../services/firebase';

interface CommunityFeedProps {
  posts: CommunityPost[];
  publicReaders?: PublicReaderProfile[];
  currentUser: UserProfile;
  followedUserIds: string[];
  userBooks: Book[];
  onToggleFollow: (authorId: string) => void;
  onLikePost: (postId: string) => void;
  onAddComment: (postId: string, commentText: string) => void;
  onCreatePost: (post: Omit<CommunityPost, 'id' | 'likesCount' | 'isLiked' | 'comments' | 'timestamp'>) => void;
  onDeletePost?: (postId: string) => void;
  onAddBookToShelf: (book: Book, status: 'want_to_read' | 'reading') => void;
  onSelectBook: (book: Book) => void;
}

interface DiscoverableReader {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  photoUrl?: string;
  isOfficialAdmin?: boolean;
  bio: string;
  favoriteGenre: string;
}

export const CommunityFeed: React.FC<CommunityFeedProps> = ({
  posts,
  publicReaders = [],
  currentUser,
  followedUserIds,
  userBooks,
  onToggleFollow,
  onLikePost,
  onAddComment,
  onCreatePost,
  onDeletePost,
  onAddBookToShelf,
  onSelectBook,
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'following' | 'recommendations'>('all');
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [composeText, setComposeText] = useState('');
  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [postType, setPostType] = useState<'recommendation' | 'progress' | 'review'>('recommendation');
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);

  // Community Search state (search posts and people to follow)
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTab, setSearchTab] = useState<'all' | 'posts' | 'people'>('all');

  // Dynamically extract discoverable readers from real Firestore publicReaders + real post authors
  const allDiscoverableReaders = useMemo(() => {
    const map = new Map<string, DiscoverableReader>();

    // Add real signed-in users from Firestore public_readers
    publicReaders.forEach((r) => {
      if (r.id && r.id !== currentUser.id) {
        map.set(r.id, {
          id: r.id,
          name: r.name,
          handle: r.handle,
          avatar: r.avatar || '🐛',
          photoUrl: r.photoUrl,
          isOfficialAdmin: r.isOfficialAdmin,
          bio: r.currentStreak > 0 ? `${r.currentStreak}-day reading streak` : 'MadReads community reader',
          favoriteGenre: r.readingInterests?.slice(0, 2).join(', ') || 'All Genres',
        });
      }
    });

    // Add unique authors from actual community posts
    posts.forEach((p) => {
      if (p.authorId && p.authorId !== currentUser.id && !map.has(p.authorId)) {
        map.set(p.authorId, {
          id: p.authorId,
          name: p.authorName,
          handle: p.authorHandle,
          avatar: p.authorAvatar || '🐛',
          photoUrl: p.authorPhotoUrl,
          isOfficialAdmin: p.isOfficialAdmin,
          bio: p.content.slice(0, 70) + (p.content.length > 70 ? '...' : ''),
          favoriteGenre: p.bookAttached?.genre || 'Book Lover',
        });
      }
    });

    return Array.from(map.values());
  }, [publicReaders, posts, currentUser.id]);

  // Filtered readers by search query
  const matchingReaders = useMemo(() => {
    if (!searchQuery.trim()) return allDiscoverableReaders;
    const q = searchQuery.toLowerCase().trim();
    return allDiscoverableReaders.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.handle.toLowerCase().includes(q) ||
        r.bio.toLowerCase().includes(q) ||
        r.favoriteGenre.toLowerCase().includes(q)
    );
  }, [allDiscoverableReaders, searchQuery]);

  // Filtered posts (feed filter + search query)
  const matchingPosts = useMemo(() => {
    let result = posts;

    // Apply feed tabs filter
    if (activeFilter === 'following') {
      result = result.filter((p) => followedUserIds.includes(p.authorId));
    } else if (activeFilter === 'recommendations') {
      result = result.filter((p) => p.type === 'recommendation');
    }

    // Apply search query filter if search is active
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.content.toLowerCase().includes(q) ||
          p.authorName.toLowerCase().includes(q) ||
          p.authorHandle.toLowerCase().includes(q) ||
          p.bookAttached?.title.toLowerCase().includes(q) ||
          p.bookAttached?.author.toLowerCase().includes(q) ||
          p.bookAttached?.genre.toLowerCase().includes(q)
      );
    }

    return result;
  }, [posts, activeFilter, followedUserIds, searchQuery]);

  const handlePublishPost = () => {
    if (!composeText.trim()) return;

    const attachedBook = userBooks.find((b) => b.id === selectedBookId);

    onCreatePost({
      authorId: currentUser.id,
      authorName: currentUser.name || 'Reader',
      authorHandle: currentUser.handle || '@reader',
      authorAvatar: currentUser.avatar || '🐛',
      authorPhotoUrl: currentUser.photoUrl,
      isOfficialAdmin: Boolean(currentUser.isOfficialAdmin),
      type: postType,
      content: composeText.trim(),
      bookAttached: attachedBook
        ? {
            id: attachedBook.id,
            title: attachedBook.title,
            author: attachedBook.author,
            coverUrl: attachedBook.coverUrl,
            genre: attachedBook.genre,
            pageCount: attachedBook.pageCount,
            rating: attachedBook.rating || 5,
          }
        : undefined,
    });

    setComposeText('');
    setSelectedBookId('');
    setIsComposeOpen(false);
  };

  const handleSendComment = (postId: string) => {
    if (!commentInput.trim()) return;
    onAddComment(postId, commentInput.trim());
    setCommentInput('');
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Top Banner & Action Bar with Search Button */}
      <div className="bg-stone-900 border border-stone-800 rounded-3xl p-4 shadow-sm text-stone-100 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl overflow-hidden bg-cyan-950 border border-cyan-800 text-cyan-400 flex items-center justify-center text-lg font-bold shrink-0">
              {currentUser.photoUrl ? (
                <img
                  src={currentUser.photoUrl}
                  alt={currentUser.name}
                  className="w-full h-full object-cover"
                />
              ) : currentUser.isOfficialAdmin ? (
                '👑'
              ) : (
                currentUser.avatar || '🐛'
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-serif font-bold text-sm text-white truncate">MadReads Community</h3>
                {currentUser.isOfficialAdmin && (
                  <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] font-bold flex items-center gap-1">
                    <Crown className="w-2.5 h-2.5" />
                    OFFICIAL
                  </span>
                )}
              </div>
              <p className="text-[11px] text-stone-400 truncate">
                Connect with readers, share reviews & follow book friends.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Search Toggle Button */}
            <button
              onClick={() => {
                setIsSearchOpen(!isSearchOpen);
                if (isSearchOpen) setSearchQuery('');
              }}
              className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                isSearchOpen
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-stone-800 hover:bg-stone-700 text-stone-300 border-stone-700'
              }`}
              title="Search community posts and readers"
            >
              <Search className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">Search</span>
            </button>

            {/* Compose Button */}
            <button
              onClick={() => setIsComposeOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>New Post</span>
            </button>
          </div>
        </div>

        {/* Expandable Search Input & Filter Tabs */}
        {isSearchOpen && (
          <div className="pt-2 border-t border-stone-800 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search posts by book, genre, topic or search readers to follow..."
                autoFocus
                className="w-full bg-stone-800/90 border border-stone-700 rounded-2xl pl-10 pr-10 py-2.5 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-hidden focus:ring-1 focus:ring-cyan-500 shadow-inner"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Search Type Filter Chips */}
            <div className="flex items-center justify-between text-xs">
              <div className="flex gap-1.5">
                {[
                  { id: 'all', label: `All Results` },
                  { id: 'posts', label: `Posts (${matchingPosts.length})` },
                  { id: 'people', label: `Readers to Follow (${matchingReaders.length})` },
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setSearchTab(st.id as any)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      searchTab === st.id
                        ? 'bg-cyan-600 text-white shadow-xs'
                        : 'bg-stone-800 text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {searchQuery && (
                <span className="text-[10px] text-stone-400 font-mono">
                  Filtering for "{searchQuery}"
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* People To Follow Section */}
      {isSearchOpen && (searchTab === 'people' || searchTab === 'all') && (
        <div className="bg-stone-900 border border-stone-800 rounded-3xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <Users className="w-4 h-4 text-cyan-400" />
              <span>Readers to Follow</span>
            </div>
            <span className="text-[10px] text-stone-400">{matchingReaders.length} found</span>
          </div>

          {matchingReaders.length === 0 ? (
            <p className="text-[11px] text-stone-400 py-2">
              {searchQuery
                ? `No readers matched "${searchQuery}".`
                : 'No other readers have posted or joined publicly yet. Invite friends to test MadReads!'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {matchingReaders.map((reader) => {
                const isFollowing = followedUserIds.includes(reader.id);
                return (
                  <div
                    key={reader.id}
                    className="p-3 bg-stone-800/70 border border-stone-700/80 rounded-2xl flex items-center justify-between gap-3 text-stone-100"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-cyan-950 border border-cyan-800 flex items-center justify-center text-lg shrink-0">
                        {reader.photoUrl ? (
                          <img
                            src={reader.photoUrl}
                            alt={reader.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          reader.avatar
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-xs text-white truncate">{reader.name}</span>
                          {reader.isOfficialAdmin && (
                            <span className="inline-flex items-center gap-0.5 px-1 py-0.2 rounded bg-amber-400/20 text-amber-300 text-[9px] font-bold">
                              <CheckCircle2 className="w-2.5 h-2.5 fill-amber-400 text-stone-900" />
                              Official MadReads
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-stone-400 block truncate">{reader.handle}</span>
                        <span className="text-[9px] text-cyan-400 truncate block mt-0.5">
                          {reader.favoriteGenre}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => onToggleFollow(reader.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all shrink-0 active:scale-95 ${
                        isFollowing
                          ? 'bg-stone-700 text-stone-300 border border-stone-600'
                          : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-xs'
                      }`}
                    >
                      {isFollowing ? (
                        <>
                          <UserCheck className="w-3 h-3" />
                          <span>Following</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3 h-3" />
                          <span>Follow</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Feed Filter Tabs (Global Feed vs Following vs Recommendations) */}
      {(!isSearchOpen || searchTab !== 'people') && (
        <div className="flex items-center gap-2 p-1 bg-stone-800/60 rounded-2xl overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: 'Global Feed' },
            { id: 'following', label: `Following (${followedUserIds.length})` },
            { id: 'recommendations', label: 'Book Recommendations' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                activeFilter === tab.id
                  ? 'bg-stone-700 text-white shadow-xs'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Feed Posts */}
      {(!isSearchOpen || searchTab !== 'people') && (
        <div className="space-y-3.5">
          {matchingPosts.length === 0 ? (
            <div className="text-center py-14 bg-stone-900/60 rounded-3xl border border-stone-800 p-6 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-stone-800 border border-stone-700 flex items-center justify-center mx-auto text-stone-400">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h4 className="font-serif font-bold text-base text-white">
                {searchQuery ? 'No matching community posts' : 'No community posts yet'}
              </h4>
              <p className="text-xs text-stone-400 max-w-sm mx-auto">
                {searchQuery
                  ? `No posts matched "${searchQuery}". Try searching for another book or genre, or create a new post!`
                  : activeFilter === 'following'
                  ? "You aren't following anyone yet. Use the Search button above to discover readers and book clubs to follow!"
                  : 'Be the first to share a genuine book recommendation, reading sprint log, or review with your community!'}
              </p>
              <button
                onClick={() => setIsComposeOpen(true)}
                className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-transform active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create First Post</span>
              </button>
            </div>
          ) : (
            matchingPosts.map((post) => {
              const isFollowing = followedUserIds.includes(post.authorId);
              const isOwnPost = post.authorId === currentUser.id;
              const canDelete = isOwnPost || currentUser.isOfficialAdmin;
              const authorPhoto = isOwnPost ? (currentUser.photoUrl || post.authorPhotoUrl) : post.authorPhotoUrl;

              return (
                <div
                  key={post.id}
                  className="bg-stone-900 border border-stone-800 rounded-3xl p-4 shadow-sm space-y-3 text-stone-100"
                >
                  {/* Author row */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-stone-800 border border-stone-700 flex items-center justify-center text-base shrink-0">
                        {authorPhoto ? (
                          <img
                            src={authorPhoto}
                            alt={post.authorName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          post.authorAvatar || '🐛'
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-xs text-white leading-none">
                            {post.authorName}
                          </span>
                          {post.isOfficialAdmin && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[9px] font-bold">
                              <CheckCircle2 className="w-2.5 h-2.5 fill-amber-400 text-stone-900" />
                              Official MadReads
                            </span>
                          )}
                          <span className="text-[10px] text-stone-500">{post.authorHandle}</span>
                        </div>
                        <span className="text-[10px] text-stone-500 block mt-0.5">
                          {post.timestamp} ·{' '}
                          {post.type === 'progress'
                            ? 'Reading Sprint'
                            : post.type === 'recommendation'
                            ? 'Recommended Book'
                            : 'Book Review'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {!isOwnPost && (
                        <button
                          onClick={() => onToggleFollow(post.authorId)}
                          className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                            isFollowing
                              ? 'bg-stone-800 text-stone-400 border border-stone-700'
                              : 'bg-cyan-950/70 text-cyan-300 border border-cyan-800 hover:bg-cyan-900'
                          }`}
                        >
                          {isFollowing ? (
                            <>
                              <UserCheck className="w-3 h-3" />
                              <span>Following</span>
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-3 h-3" />
                              <span>Follow</span>
                            </>
                          )}
                        </button>
                      )}

                      {canDelete && onDeletePost && (
                        <button
                          onClick={() => onDeletePost(post.id)}
                          className="p-1.5 rounded-lg text-stone-500 hover:text-rose-400 hover:bg-stone-800 transition-colors"
                          title="Delete post"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Post Content */}
                  <p className="text-xs text-stone-200 leading-relaxed whitespace-pre-line">
                    {post.content}
                  </p>

                  {/* Attached Book Card (if recommendation / review) */}
                  {post.bookAttached && (
                    <div className="p-3 bg-stone-800/80 rounded-2xl border border-stone-700 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-14 rounded-lg overflow-hidden bg-stone-900 border border-stone-700 shrink-0 shadow-xs">
                          <img
                            src={post.bookAttached.coverUrl}
                            alt={post.bookAttached.title}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[9px] uppercase font-bold text-cyan-400 tracking-wider block">
                            {post.bookAttached.genre}
                          </span>
                          <h5 className="font-serif font-bold text-xs text-white truncate">
                            {post.bookAttached.title}
                          </h5>
                          <p className="text-[10px] text-stone-400 truncate">
                            by {post.bookAttached.author}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          onAddBookToShelf(
                            {
                              id: `b-${Date.now()}`,
                              title: post.bookAttached!.title,
                              author: post.bookAttached!.author,
                              coverUrl: post.bookAttached!.coverUrl,
                              pageCount: post.bookAttached!.pageCount,
                              currentPage: 0,
                              genre: post.bookAttached!.genre,
                              status: 'want_to_read',
                            },
                            'want_to_read'
                          )
                        }
                        className="px-2.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-semibold flex items-center gap-1 shrink-0 transition-transform active:scale-95"
                      >
                        <BookOpen className="w-3 h-3" />
                        <span>Add Shelf</span>
                      </button>
                    </div>
                  )}

                  {/* Engagement Bar (Likes & Comments Count) */}
                  <div className="pt-2 border-t border-stone-800 flex items-center justify-between text-xs text-stone-400">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => onLikePost(post.id)}
                        className={`flex items-center gap-1.5 transition-colors ${
                          post.isLiked ? 'text-rose-400 font-bold' : 'hover:text-stone-200'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 ${post.isLiked ? 'fill-rose-500 text-rose-500' : ''}`}
                        />
                        <span>{post.likesCount}</span>
                      </button>

                      <button
                        onClick={() =>
                          setActiveCommentPostId(
                            activeCommentPostId === post.id ? null : post.id
                          )
                        }
                        className="flex items-center gap-1.5 hover:text-stone-200 transition-colors"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>{post.comments?.length || post.commentsCount || 0}</span>
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        const shareUrl = window.location.href;
                        if (navigator.share) {
                          navigator.share({
                            title: `MadReads post by ${post.authorName}`,
                            text: post.content,
                            url: shareUrl,
                          }).catch(() => {});
                        } else {
                          navigator.clipboard?.writeText(`${post.authorName} on MadReads: "${post.content}"`);
                          setCopiedPostId(post.id);
                          setTimeout(() => setCopiedPostId(null), 2000);
                        }
                      }}
                      className="p-1 hover:text-stone-200 transition-colors flex items-center gap-1"
                    >
                      {copiedPostId === post.id ? (
                        <span className="text-[10px] text-emerald-400 font-semibold">Copied!</span>
                      ) : (
                        <Share2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {/* Comments Sub-feed */}
                  {activeCommentPostId === post.id && (
                    <div className="pt-3 border-t border-stone-800 space-y-2.5">
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {post.comments?.length === 0 ? (
                          <p className="text-[11px] text-stone-500 italic py-1">
                            No comments yet. Start the discussion!
                          </p>
                        ) : (
                          post.comments?.map((comment) => (
                            <div
                              key={comment.id}
                              className="bg-stone-800/60 rounded-xl p-2.5 text-xs space-y-0.5"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-semibold text-white text-[11px]">
                                    {comment.authorName}
                                  </span>
                                  {comment.isOfficialAdmin && (
                                    <span className="inline-flex items-center gap-0.5 px-1 py-0.2 rounded bg-amber-400/20 text-amber-300 text-[8px] font-bold">
                                      <CheckCircle2 className="w-2 h-2 fill-amber-400 text-stone-900" />
                                      Official
                                    </span>
                                  )}
                                </div>
                                <span className="text-[9px] text-stone-500 font-mono">
                                  {comment.timestamp}
                                </span>
                              </div>
                              <p className="text-stone-300 text-[11px] leading-relaxed">
                                {comment.text}
                              </p>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Comment Input */}
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={commentInput}
                          onChange={(e) => setCommentInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendComment(post.id)}
                          placeholder="Write a comment..."
                          className="flex-1 bg-stone-800 border border-stone-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-stone-500 focus:outline-hidden focus:ring-1 focus:ring-cyan-500"
                        />
                        <button
                          onClick={() => handleSendComment(post.id)}
                          className="p-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Compose Post Modal */}
      {isComposeOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-xs">
          <div className="w-full sm:max-w-md bg-stone-900 border border-stone-800 rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl text-stone-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-stone-800">
              <h3 className="font-serif font-bold text-sm text-white">Create Community Post</h3>
              <button
                onClick={() => setIsComposeOpen(false)}
                className="text-stone-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Post Type Chips */}
            <div className="flex gap-2">
              {[
                { id: 'recommendation', label: 'Book Recommendation' },
                { id: 'progress', label: 'Reading Progress' },
                { id: 'review', label: 'Book Review' },
              ].map((type) => (
                <button
                  key={type.id}
                  onClick={() => setPostType(type.id as any)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-colors ${
                    postType === type.id
                      ? 'bg-cyan-600 text-white'
                      : 'bg-stone-800 text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>

            {/* Post textarea */}
            <textarea
              value={composeText}
              onChange={(e) => setComposeText(e.target.value)}
              placeholder="What are your thoughts on this book? What sparked your curiosity?"
              rows={4}
              className="w-full bg-stone-800 border border-stone-700 rounded-2xl p-3 text-xs text-white placeholder:text-stone-500 focus:outline-hidden focus:ring-1 focus:ring-cyan-500 resize-none"
            />

            {/* Attach a Book Selector */}
            <div>
              <label className="text-xs font-semibold text-stone-400 block mb-1">
                Attach a Book From Your Shelf (Optional)
              </label>
              <select
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
                className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2 text-xs text-stone-200 focus:outline-hidden focus:ring-1 focus:ring-cyan-500"
              >
                <option value="">No book attached</option>
                {userBooks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} by {b.author}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setIsComposeOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handlePublishPost}
                disabled={!composeText.trim()}
                className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition-transform active:scale-95"
              >
                Publish to Community
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
