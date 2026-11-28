import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  MessageCircle,
  Gift,
  Bookmark,
  Flame,
  Share2,
  Maximize2,
  ShieldCheck,
  Package,
  Image as ImageIcon,
  Check,
  Calendar,
} from 'lucide-react';
import { TipModal } from '../components/TipModal';
import { Watermark } from '../components/Shared';
import { AdCard } from '../components/ads/AdCard';
import { db } from '../services/db';
import { authService } from '../services/authService';
import { DiscussionSection } from '../components/comments/DiscussionSection';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { Lightbox } from '../components/media/Lightbox';
import { ExploreMore } from '../components/ExploreMore';
import { api } from '../services/api';
import {
  getShatterAvatar,
  getShatterImage,
  resolveSafeAvatarUrl,
  resolveSafeMediaUrl,
} from '../utils/shatterMedia';
import { haptics } from '../utils/haptics';

const formatDate = (timestamp: number) => {
  return new Date(timestamp).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
};

export default function PhotoDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentUser = authService.getCurrentUser();
  const isAdultMode = currentUser?.contentPreference === 'adult';

  const [tipModalOpen, setTipModalOpen] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [heat, setHeat] = useState(354);
  const [shareNotice, setShareNotice] = useState(false);
  const [comments, setComments] = useState<any[]>([]);

  const collectionId = searchParams.get('collectionId');
  const [collectionInfo, setCollectionInfo] = useState<any>(null);

  const postId = id || '10001';
  const imageUrl = resolveSafeMediaUrl(post?.thumbnailUrl, `photo_${postId}`);
  const creatorName = post?.user?.displayName || `Creator_${postId}`;
  const creatorAvatar = resolveSafeAvatarUrl(post?.user?.avatar, `photo_${postId}`);

  useEffect(() => {
    const main = document.getElementById('main-content');
    if (main) main.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    const fetchPost = async () => {
      setLoading(true);
      try {
        const data = await api.get<any>(`/posts/${postId}`);
        if (data) {
          setPost(data);
          setHeat(data.heat || 354);
        } else {
          setPost({
            id: postId,
            title: `Photo #${postId}`,
            content: 'Captured in high dynamic range. Available in curated creator packs.',
            thumbnailUrl: getShatterImage(`photo_${postId}`),
            user: {
              displayName: `Creator_${postId}`,
              username: `creator_${postId}`,
              avatar: getShatterAvatar(`photo_${postId}`),
            },
            heat: 354,
            timestamp: Date.now() - 7200000,
          });
        }
      } catch (e) {
        console.error('Failed to fetch photo', e);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();

    setComments([
      { id: 101, user: 'ArtLover', avatar: getShatterAvatar('p_c1'), text: 'The composition is stunning!', time: '1h ago', likes: 12, score: 10 },
      { id: 102, user: 'LensMaster', avatar: getShatterAvatar('p_c2'), text: 'Great use of lighting.', time: '3h ago', score: 5, likes: 5 },
      { id: 103, user: 'PixelFan', avatar: getShatterAvatar('p_c3'), text: 'Color grading on this set is crisp.', time: '4h ago', score: 2, likes: 1 },
      { id: 104, user: 'VibeCheck', avatar: getShatterAvatar('p_c4'), text: 'Love this aesthetic.', time: '5h ago', score: 8, likes: 3 },
    ]);

    if (collectionId) {
      setCollectionInfo({
        id: collectionId,
        name: 'Exclusive Creator Art Bundle',
        itemsCount: 24,
        price: '45.00',
      });
    }
  }, [postId, collectionId]);

  const fetchRelated = useCallback(
    async (cursor?: string) => {
      await new Promise((r) => setTimeout(r, 500));
      const items = Array.from({ length: 12 }).map((_, i) => ({
        id: `explore_photo_${i}_${cursor}`,
        type: 'PHOTO',
        timestamp: Date.now() - 3600000 * i,
        category: 'Recommended',
        userId: 'u_1005',
        content: `Related Photo ${(cursor ? parseInt(cursor, 10) : 0) + i + 1}`,
        thumbnailUrl: getShatterImage(6000 + (cursor ? parseInt(cursor, 10) : 0) + i),
        isAdult: isAdultMode,
      }));
      const injectedItems = await db.injectContent(items);
      const nextCursor = (parseInt(cursor || '0', 10) + 1).toString();
      return { items: injectedItems, nextCursor };
    },
    [isAdultMode]
  );

  const { data: relatedPosts, loading: relatedLoading } = useInfiniteScroll(fetchRelated);

  const handleShare = () => {
    haptics.tap();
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
      <TipModal isOpen={tipModalOpen} onClose={() => setTipModalOpen(false)} creatorName={creatorName} />
      <Lightbox isOpen={isLightboxOpen} onClose={() => setIsLightboxOpen(false)} src={imageUrl} />

      <div className="sticky top-0 z-40 bg-[#1a1e28]/95 backdrop-blur-lg h-14 flex items-center px-4 md:px-8 justify-between shadow-sm">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-white text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
        >
          <ArrowLeft size={16} />
          <span>Photo Details</span>
        </button>

        {shareNotice && (
          <div className="px-3.5 py-1.5 rounded-lg bg-[#fb8a55]/15 text-[#fb8a55] text-xs font-bold flex items-center gap-1.5">
            <Check size={14} />
            <span>Link copied</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              haptics.tap();
              setIsSaved(!isSaved);
            }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
              isSaved ? 'bg-[#fb8a55] text-[#14161e]' : 'bg-[#232836] text-gray-200 hover:bg-[#2d3344]'
            }`}
          >
            <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs font-bold text-gray-200 hover:text-white transition-colors whitespace-nowrap"
          >
            <Share2 size={14} />
            <span>Share</span>
          </button>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto pt-6 px-4 md:px-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* LEFT: Main Photo Stage & Discussion */}
          <div className="flex-1 min-w-0 w-full space-y-6">
            <div className="bg-[#1a1e28] rounded-2xl p-5 md:p-8 space-y-6">
              {/* Main Media Stage */}
              <div className="flex justify-center bg-[#151820] rounded-xl p-3 sm:p-6">
                <div
                  className="rounded-xl overflow-hidden relative group w-full max-w-2xl cursor-pointer bg-[#1a1e28]"
                  onClick={() => setIsLightboxOpen(true)}
                >
                  <img
                    src={imageUrl}
                    referrerPolicy="no-referrer"
                    className="w-full h-auto max-h-[70vh] object-contain mx-auto transition-transform duration-500 group-hover:scale-[1.01]"
                    alt={post?.title || 'Photo showcase'}
                  />
                  <div className="absolute top-3 left-3 bg-[#151820]/85 text-[#fb8a55] text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider">
                    Photo
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-[#151820]/40">
                    <div className="p-3 rounded-full bg-[#1a1e28]/90 text-white shadow-xl">
                      <Maximize2 size={24} />
                    </div>
                  </div>
                  <Watermark className="bottom-4 right-4 opacity-40 scale-75" />
                </div>
              </div>

              {/* Title & Description */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-tight">
                      {post?.title || `Photo #${postId}`}
                    </h1>
                    <p className="text-gray-300 text-sm leading-relaxed max-w-2xl">
                      {post?.content || 'Captured in the moment.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400 shrink-0 tabular-nums">
                    <Calendar size={14} className="text-[#fb8a55]" />
                    <span>{formatDate(post?.timestamp || Date.now() - 7200000)}</span>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {['PHOTOGRAPHY', 'ART', 'DIGITAL', 'VISUAL', 'EXCLUSIVE'].map((tag) => (
                    <button
                      type="button"
                      key={tag}
                      onClick={() => navigate(`/search?q=${tag}`)}
                      className="bg-[#232836] hover:bg-[#fb8a55] text-gray-200 hover:text-[#14161e] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors uppercase tracking-wider whitespace-nowrap"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-white/5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (!isLiked) haptics.like();
                      else haptics.unlike();
                      setIsLiked(!isLiked);
                      setHeat((h) => (isLiked ? h - 1 : h + 1));
                    }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-black transition-colors whitespace-nowrap tabular-nums ${
                      isLiked
                        ? 'bg-[#fb8a55] text-[#14161e]'
                        : 'bg-[#232836] text-white hover:bg-[#2d3344]'
                    }`}
                  >
                    <Flame size={18} fill={isLiked ? 'currentColor' : 'none'} />
                    <span>{heat.toLocaleString()}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => haptics.tap()}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-sm font-bold text-gray-200 transition-colors whitespace-nowrap tabular-nums"
                  >
                    <MessageCircle size={18} />
                    <span>{comments.length}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      haptics.tap();
                      setTipModalOpen(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 text-pink-400 text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    <Gift size={18} />
                    <span>Tip</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs font-bold text-gray-200 uppercase tracking-wider transition-colors whitespace-nowrap"
                >
                  <Maximize2 size={15} />
                  <span>Full View</span>
                </button>
              </div>
            </div>

            {/* Discussion */}
            <div className="bg-[#1a1e28] rounded-2xl p-6">
              <DiscussionSection initialComments={comments} />
            </div>
          </div>

          {/* RIGHT SIDEBAR: Creator & Context */}
          <div className="w-full lg:w-[350px] space-y-6 shrink-0">
            {collectionInfo && (
              <div
                className="bg-[#1a1e28] hover:bg-[#232836] rounded-2xl p-5 cursor-pointer transition-colors group"
                onClick={() => navigate(`/collection/view/${collectionInfo.id}`)}
              >
                <div className="flex items-center gap-2 mb-2 text-[#fb8a55]">
                  <Package size={16} />
                  <span className="text-xs font-black uppercase tracking-wider">Belongs to Collection</span>
                </div>
                <h4 className="text-base font-bold text-white mb-2 leading-tight group-hover:text-[#fb8a55] transition-colors">
                  {collectionInfo.name}
                </h4>
                <div className="flex items-center justify-between text-xs text-gray-400 tabular-nums">
                  <span>{collectionInfo.itemsCount} Items</span>
                  <span className="text-[#fb8a55] font-black">{collectionInfo.price} LSC</span>
                </div>
              </div>
            )}

            {/* Creator Card */}
            <div className="bg-[#1a1e28] rounded-2xl p-6 space-y-5">
              <div
                className="flex items-center gap-4 cursor-pointer group"
                onClick={() => navigate(`/profile/${post?.user?.username || `Creator_${postId}`}`)}
              >
                <img
                  src={creatorAvatar}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#232836]"
                  alt={creatorName}
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-white text-lg leading-tight truncate group-hover:text-[#fb8a55] transition-colors">
                    {creatorName}
                  </h3>
                  <p className="text-xs text-[#fb8a55] font-semibold flex items-center gap-1 mt-0.5">
                    <ShieldCheck size={13} /> Verified Creator
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/profile/${post?.user?.username || `Creator_${postId}`}`)}
                className="w-full bg-[#fb8a55] hover:bg-[#ffa070] text-[#14161e] font-black py-3 rounded-xl text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
              >
                View Profile
              </button>

              <div className="pt-5 border-t border-white/5">
                <div className="flex items-center gap-2 mb-3 text-[#fb8a55]">
                  <Package size={15} />
                  <h4 className="text-xs font-black uppercase tracking-wider">Featured Collection</h4>
                </div>
                <div
                  className="bg-[#232836] hover:bg-[#2d3344] p-3.5 rounded-xl flex items-center gap-3.5 cursor-pointer transition-colors"
                  onClick={() => navigate('/collection')}
                >
                  <div className="w-10 h-10 rounded-lg bg-[#1a1e28] flex items-center justify-center shrink-0">
                    <ImageIcon size={18} className="text-[#fb8a55]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white leading-tight">Visual Arts Vol. 1</h4>
                    <span className="text-xs text-gray-400 tabular-nums">12 Items</span>
                  </div>
                </div>
              </div>
            </div>

            <AdCard height="h-[280px]" className="w-full rounded-2xl" title="Featured Partner" />
          </div>
        </div>

        <ExploreMore
          items={relatedPosts}
          loading={relatedLoading}
          onTip={() => {}}
          onItemClick={(nextId) => navigate(`/photo/${nextId}`)}
        />
      </div>
    </div>
  );
}
