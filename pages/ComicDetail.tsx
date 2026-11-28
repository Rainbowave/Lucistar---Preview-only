import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Share2,
  Heart,
  Star,
  BookOpen,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Loader2,
  Check,
  Sparkles,
} from 'lucide-react';
import { PostCard } from '../components/PostCard';
import { TipModal } from '../components/TipModal';
import { CommentsModal } from '../components/comments/CommentsModal';
import { AdCard } from '../components/ads/AdCard';
import { DiscussionSection } from '../components/comments/DiscussionSection';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { db } from '../services/db';
import { api } from '../services/api';
import { getShatterImage } from '../utils/shatterMedia';

const mockComments: any[] = [];

export default function ComicDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [comic, setComic] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [sortOldest, setSortOldest] = useState(true);
  const [shareNotice, setShareNotice] = useState(false);
  const [tipModalOpen, setTipModalOpen] = useState(false);
  const [commentsModalOpen, setCommentsModalOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<number | string | null>(null);

  useEffect(() => {
    const main = document.getElementById('main-content');
    if (main) main.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    const fetchComic = async () => {
      setLoading(true);
      try {
        const data = await api.get<any>(`/posts/${id}`);
        if (data && data.type === 'COMIC') {
          setComic(data);
        } else {
          setComic({
            id: id || 'comic_101',
            title: 'Neon Chronicles: The Last Upload',
            version: 'v2.4 Ongoing',
            watchProgress: 68,
            description:
              'In a world where consciousness is digital, one hacker discovers the truth behind the Great Deletion. A cyberpunk odyssey through the wires of the old world.',
            cover: getShatterImage(`comic_${id || '101'}`),
            chapters: [
              { id: 'ch1', number: 1, title: 'The Ghost in the Machine', pages: 24 },
              { id: 'ch2', number: 2, title: 'Binary Sunset', pages: 28 },
              { id: 'ch3', number: 3, title: 'The Glitch Protocol', pages: 32 },
            ],
            metadata: {
              categories: ['Cyberpunk', 'Action', 'Sci-Fi'],
              artists: ['NeonWriter', 'PixelPainter'],
            },
          });
        }
      } catch (error) {
        console.error('Failed to fetch comic', error);
      } finally {
        setLoading(false);
      }
    };

    fetchComic();
  }, [id]);

  const sortedChapters = useMemo(() => {
    const list = comic?.chapters || [];
    return sortOldest ? list : [...list].reverse();
  }, [comic, sortOldest]);

  const fetchRelated = useCallback(async (cursor?: string) => {
    await new Promise((r) => setTimeout(r, 500));
    const count = 6;
    const nextCursor = cursor ? parseInt(cursor, 10) + count : count;
    const items: any[] = Array.from({ length: count }).map((_, idx) => ({
      id: `rel_comic_${nextCursor}_${idx}`,
      type: 'COMIC',
      title: `Chronicle Series #${nextCursor + idx}`,
      subtitle: 'Studio Artist',
      thumbnailUrl: getShatterImage(120 + idx),
    }));
    const injectedItems = await db.injectContent(items);
    return { items: injectedItems, nextCursor: nextCursor.toString() };
  }, []);

  const { data: relatedComics, loading: relatedLoading } = useInfiniteScroll(fetchRelated);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setShareNotice(true);
    setTimeout(() => setShareNotice(false), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#151820] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#fb8a55] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#151820] text-[#f4f4f5] font-sans pb-28">
      <TipModal isOpen={tipModalOpen} onClose={() => setTipModalOpen(false)} creatorName={`Creator ${selectedPostId}`} />
      <CommentsModal isOpen={commentsModalOpen} onClose={() => setCommentsModalOpen(false)} postId={selectedPostId || 0} />

      {/* Top Sticky Bar */}
      <div className="sticky top-0 z-40 bg-[#1a1e28]/95 backdrop-blur-lg h-14 flex items-center px-4 md:px-8 justify-between shadow-sm">
        <button
          type="button"
          onClick={() => navigate('/comics')}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-white text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
        >
          <ArrowLeft size={16} />
          <span>Back to Comics</span>
        </button>

        {shareNotice && (
          <div className="px-3.5 py-1.5 rounded-lg bg-[#fb8a55]/15 text-[#fb8a55] text-xs font-bold flex items-center gap-1.5">
            <Check size={14} />
            <span>Series link copied</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsLiked(!isLiked)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
              isLiked ? 'bg-pink-500 text-white' : 'bg-[#232836] text-gray-200 hover:bg-[#2d3344]'
            }`}
          >
            <Heart size={15} fill={isLiked ? 'currentColor' : 'none'} />
            <span>{isLiked ? 'Liked' : 'Like'}</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs font-bold text-gray-200 hover:text-white transition-colors whitespace-nowrap"
          >
            <Share2 size={15} />
            <span>Share</span>
          </button>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 md:px-8 pt-8 space-y-12">
        {comic && (
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-10 items-start">
            {/* LEFT: Cover Art & Metrics */}
            <div className="w-full lg:w-[300px] shrink-0 space-y-5">
              <div className="relative group rounded-2xl shadow-xl overflow-hidden aspect-[2/3] bg-[#1a1e28]">
                <img
                  src={comic.cover}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  alt={comic.title}
                />
                {comic.version && (
                  <div className="absolute top-3 left-3 bg-[#151820]/90 text-[#fb8a55] text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider flex items-center gap-1">
                    <Sparkles size={11} />
                    <span>{comic.version}</span>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#151820]/95 via-[#151820]/50 to-transparent">
                  <button
                    type="button"
                    onClick={() => navigate(`/comics/read/${id}`)}
                    className="w-full bg-[#fb8a55] hover:bg-[#ffa070] text-[#14161e] font-black py-3 rounded-xl flex items-center justify-center gap-2 text-xs uppercase tracking-wider shadow-lg transition-colors whitespace-nowrap"
                  >
                    <BookOpen size={16} />
                    <span>Start Reading</span>
                  </button>
                </div>
              </div>

              {/* Watch Line Progress */}
              <div className="bg-[#1a1e28] rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-gray-400">Read Progress</span>
                  <span className="text-[#fb8a55] tabular-nums">{comic.watchProgress || 68}%</span>
                </div>
                <div className="h-2 w-full bg-[#232836] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#fb8a55] rounded-full transition-all"
                    style={{ width: `${comic.watchProgress || 68}%` }}
                  />
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 bg-[#1a1e28] rounded-2xl p-4 divide-x divide-white/5 text-center">
                <div className="px-2">
                  <div className="text-xl font-black text-[#fb8a55] flex items-center justify-center gap-1 tabular-nums">
                    4.8 <Star size={14} fill="currentColor" />
                  </div>
                  <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">Rating</div>
                </div>
                <div className="px-2">
                  <div className="text-xl font-black text-white tabular-nums">1.2K</div>
                  <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">Votes</div>
                </div>
                <div className="px-2">
                  <div className="text-xl font-black text-white tabular-nums">{comic.chapters?.length || 0}</div>
                  <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-0.5">Chapters</div>
                </div>
              </div>
            </div>

            {/* RIGHT: Title, Details & Chapters */}
            <div className="flex-1 min-w-0 w-full space-y-6">
              <div className="bg-[#1a1e28] rounded-2xl p-6 md:p-8 space-y-6">
                <div className="space-y-3">
                  <h1 className="text-3xl md:text-5xl font-black text-white leading-tight tracking-tight">
                    {comic.title}
                  </h1>
                  <p className="text-base text-gray-300 leading-relaxed">
                    {comic.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#232836] rounded-xl p-4">
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">
                      Categories
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(comic.metadata?.categories || []).map((tag: string) => (
                        <button
                          type="button"
                          key={tag}
                          onClick={() => navigate(`/search?q=${encodeURIComponent(tag)}`)}
                          className="bg-[#1a1e28] hover:bg-[#fb8a55] text-gray-200 hover:text-[#14161e] text-xs font-bold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">
                      Creators & Artists
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(comic.metadata?.artists || []).map((artist: string) => (
                        <button
                          type="button"
                          key={artist}
                          onClick={() => navigate(`/profile/${artist.toLowerCase()}`)}
                          className="bg-[#fb8a55]/15 text-[#fb8a55] hover:bg-[#fb8a55] hover:text-[#14161e] text-xs font-bold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
                        >
                          {artist}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Chapters Table */}
              <div className="bg-[#1a1e28] rounded-2xl overflow-hidden">
                <div className="p-5 flex justify-between items-center bg-[#232836]/60">
                  <h3 className="font-black text-white text-base tracking-tight">
                    Chapters ({sortedChapters.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSortOldest((prev) => !prev)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs text-gray-200 flex items-center gap-1.5 font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
                  >
                    <span>Sort: {sortOldest ? 'Oldest' : 'Newest'}</span>
                    {sortOldest ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
                  </button>
                </div>

                <div className="divide-y divide-white/5">
                  {sortedChapters.map((chapter: any) => (
                    <div
                      key={chapter.id}
                      onClick={() => navigate(`/comics/read/${id}`)}
                      className="flex items-center justify-between p-4 hover:bg-[#232836] transition-colors group cursor-pointer gap-4"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-[#232836] group-hover:bg-[#1a1e28] flex items-center justify-center text-xs font-black text-[#fb8a55] shrink-0 tabular-nums">
                          #{chapter.number}
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-white text-sm group-hover:text-[#fb8a55] transition-colors block truncate">
                            {chapter.title}
                          </span>
                          <span className="text-xs text-gray-400 tabular-nums">
                            Chapter {chapter.number} · Vol. 1 · {chapter.pages || 24} pages
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/comics/read/${id}`);
                        }}
                        className="px-5 py-2 bg-[#232836] group-hover:bg-[#fb8a55] text-white group-hover:text-[#14161e] font-bold rounded-lg text-xs uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
                      >
                        Read
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <AdCard height="h-[96px]" className="w-full rounded-2xl" title="Series Sponsor" />
            </div>
          </div>
        )}

        {/* Discussion + Partner Sidebar */}
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 min-w-0 bg-[#1a1e28] rounded-2xl p-6">
            <DiscussionSection initialComments={mockComments} title="Series Discussion" />
          </div>
          <div className="w-full lg:w-[360px] shrink-0">
            <AdCard height="h-[460px]" className="w-full rounded-2xl sticky top-20" title="Featured Partner" />
          </div>
        </div>

        {/* More Like This */}
        <div className="space-y-6">
          <h3 className="text-xl font-black text-white flex items-center gap-2 tracking-tight">
            <TrendingUp className="text-[#fb8a55]" size={20} />
            <span>More Like This</span>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-4">
            {relatedComics.map((rel: any) => (
              <PostCard
                key={rel.id}
                id={rel.id}
                type="COMIC"
                imageUrl={rel.thumbnailUrl}
                content={rel.title}
                ownerId={rel.subtitle}
                compact={true}
                hideTags={true}
                onTip={(postId) => {
                  setSelectedPostId(postId);
                  setTipModalOpen(true);
                }}
                onCommentClick={(postId) => {
                  setSelectedPostId(postId);
                  setCommentsModalOpen(true);
                }}
              />
            ))}
          </div>
          {relatedLoading && (
            <div className="py-10 flex justify-center">
              <Loader2 className="animate-spin text-[#fb8a55]" size={24} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
