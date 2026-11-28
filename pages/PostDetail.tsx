import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  MessageCircle,
  Gift,
  Bookmark,
  Hash,
  Loader2,
  Share2,
  Maximize2,
  ShieldCheck,
  Package,
  FileText,
  Image as ImageIcon,
  Video,
  BarChart2,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Edit2,
  Settings,
  Vote,
  Upload,
  Calendar,
  Check,
} from 'lucide-react';
import { TipModal } from '../components/TipModal';
import { Watermark } from '../components/Shared';
import { AdCard } from '../components/ads/AdCard';
import { db } from '../services/db';
import { authService } from '../services/authService';
import { EditPostModal } from '../components/EditPostModal';
import { useSEO } from '../hooks/useSEO';
import { DiscussionSection } from '../components/comments/DiscussionSection';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { ExploreMore } from '../components/ExploreMore';
import { Lightbox } from '../components/media/Lightbox';
import { api } from '../services/api';
import { HeatReactionSlider } from '../components/HeatReactionSlider';
import { getShatterAvatar, getShatterImage, resolveSafeMediaUrl } from '../utils/shatterMedia';
import { haptics } from '../utils/haptics';

const formatDate = (timestamp: number) => {
  return new Date(timestamp).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
};

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentUser = authService.getCurrentUser();
  const isAdultMode = currentUser?.contentPreference === 'adult';

  const [tipModalOpen, setTipModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [heat, setHeat] = useState(354);
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedVoteId, setSelectedVoteId] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [comments, setComments] = useState<any[]>([]);
  const [pollData, setPollData] = useState<any>(null);

  const collectionId = searchParams.get('collectionId');
  const [collectionInfo, setCollectionInfo] = useState<any>(null);

  const postId = id || '10001';
  const numericId = parseInt(postId as string, 10) || 0;
  const isVideo = numericId % 3 === 0;
  const isPoll = numericId % 4 === 0;

  const [post, setPost] = useState<any>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2800);
  };

  useEffect(() => {
    const fetchPost = async () => {
      setLoading(true);
      try {
        const data = await api.get<any>(`/posts/${postId}`);
        if (data) {
          setPost(data);
          setHeat(data.heat || 354);
          if (data.pollData) setPollData(data.pollData);
        } else {
          setPost({
            id: postId,
            type: isVideo ? 'VIDEO' : isPoll ? 'POLL' : 'PHOTO',
            content: isVideo
              ? 'Exploring new algorithmic boundaries in the sanctuary. #tech #visuals #art #design #future #cyber #neon #glitch'
              : 'New studio signal published! Check out the highlights below. #update #verified #news #community #platform #lucisin',
            thumbnailUrl: getShatterImage(`post_${postId}`),
            user: {
              displayName: `Creator_${postId}`,
              username: `creator_${postId}`,
              avatar: getShatterAvatar(`post_${postId}`),
            },
            heat: 354,
            timestamp: Date.now() - 3600000,
          });
        }
      } catch (e) {
        console.error('Failed to fetch post', e);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [postId, isVideo, isPoll]);

  const imageUrl = resolveSafeMediaUrl(post?.thumbnailUrl, `post_${postId}`);
  const creatorName = post?.user?.displayName || `Creator_${postId}`;
  const rawCaption =
    post?.content ||
    (isVideo
      ? 'Exploring new algorithmic boundaries in the sanctuary. #tech #visuals #art #design #future'
      : 'New studio signal published! #update #verified #news #community #platform');

  const cleanCaption = useMemo(() => rawCaption.replace(/#\w+/g, '').trim(), [rawCaption]);

  const seoTitle = isVideo ? 'Exploring new boundaries' : 'Creator Signal Update';
  const seoTags = useMemo(() => {
    const matches = rawCaption.match(/#\w+/g);
    return matches ? matches.map((t: string) => t.replace('#', '')) : ['post', 'content', 'lucisin'];
  }, [rawCaption]);

  useSEO(`${seoTitle} | LuciSin`, cleanCaption, seoTags, imageUrl, 'article');

  useEffect(() => {
    const main = document.getElementById('main-content');
    if (main) main.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    if (isPoll && !pollData) {
      setPollData({
        question: 'Rate this release',
        options: [
          { id: '1', label: 'Amazing', votes: 120 },
          { id: '2', label: 'Good', votes: 45 },
          { id: '3', label: 'Okay', votes: 10 },
        ],
        type: 'standard',
        mode: 'text',
      });
    }

    setComments([
      { id: 101, user: 'FanOne', avatar: getShatterAvatar('c1'), text: 'This is incredible work!', time: '1h ago', likes: 12, score: 10 },
      { id: 102, user: 'CriticX', avatar: getShatterAvatar('c2'), text: 'Love the composition here.', time: '3h ago', score: 5 },
    ]);

    if (collectionId) {
      setCollectionInfo({
        id: collectionId,
        name: 'Exclusive Creator Art Bundle',
        itemsCount: 24,
        price: '45.00',
      });
    }
  }, [postId, collectionId, isPoll, pollData]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch((e) => {
            if (e.name !== 'AbortError') console.error('Play error', e);
            setIsPlaying(false);
          });
      }
    }
  };

  const fetchRelated = useCallback(
    async (cursor?: string) => {
      await new Promise((r) => setTimeout(r, 500));
      const items = Array.from({ length: 12 }).map((_, i) => ({
        id: `explore_post_${i}_${cursor}`,
        type: i % 2 === 0 ? 'PHOTO' : 'VIDEO',
        timestamp: Date.now() - 3600000 * i,
        category: 'Recommended',
        userId: 'u_1005',
        content: `Related Content ${(cursor ? parseInt(cursor, 10) : 0) + i + 1}`,
        thumbnailUrl: getShatterImage(8000 + (cursor ? parseInt(cursor, 10) : 0) + i),
        isAdult: isAdultMode,
      }));
      const injectedItems = await db.injectContent(items, 'relatedFeed');
      const nextCursor = (parseInt(cursor || '0', 10) + 1).toString();
      return { items: injectedItems, nextCursor };
    },
    [isAdultMode]
  );

  const { data: relatedPosts, loading: relatedLoading } = useInfiniteScroll(fetchRelated);
  const postType = isVideo ? 'VIDEO' : isPoll ? 'POLL' : 'PHOTO';

  if (loading) {
    return (
      <div className="min-h-screen bg-[#151820] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#fb8a55]" size={36} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#151820] text-[#f4f4f5] font-sans pb-28">
      <TipModal isOpen={tipModalOpen} onClose={() => setTipModalOpen(false)} creatorName={creatorName} />
      <Lightbox isOpen={isLightboxOpen} onClose={() => setIsLightboxOpen(false)} src={imageUrl} />

      <EditPostModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        post={{
          id: parseInt(postId as string, 10) || 10001,
          type: postType,
          title: `Post ${postId}`,
          content: rawCaption,
          tags: seoTags,
          thumbnailUrl: imageUrl,
        }}
        onSave={() => {
          setIsEditModalOpen(false);
          showNotice('Post changes saved');
        }}
      />

      {/* Sticky Top Header */}
      <div className="sticky top-0 z-40 bg-[#1a1e28]/95 backdrop-blur-xl h-14 flex items-center px-4 md:px-8 justify-between shadow-sm">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-white text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        {notice && (
          <div className="px-3.5 py-1.5 rounded-lg bg-[#fb8a55]/15 text-[#fb8a55] text-xs font-bold flex items-center gap-1.5">
            <Check size={14} />
            <span>{notice}</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEditModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#232836] hover:bg-[#2d3344] rounded-lg text-xs font-bold text-gray-200 hover:text-white transition-colors whitespace-nowrap"
          >
            <Edit2 size={14} />
            <span>Edit</span>
          </button>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto pt-6 px-4 md:px-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* LEFT STAGE */}
          <div className="w-full lg:flex-1 min-w-0 space-y-6">
            <div className="bg-[#1a1e28] rounded-2xl overflow-hidden">
              {/* Media Display */}
              <div className="w-full bg-[#151820] overflow-hidden relative group">
                {pollData ? (
                  <div className="w-full bg-[#1a1e28] p-6 md:p-8 flex flex-col justify-center relative min-h-[300px] poll-element">
                    <div className="flex items-center gap-2 mb-3">
                      {pollData.type === 'ticket_pool' ? (
                        <span className="text-xs font-black text-[#fb8a55] uppercase tracking-wider flex items-center gap-1.5">
                          <Vote size={14} /> Ticket Pool
                        </span>
                      ) : (
                        <span className="text-xs font-black text-[#fb8a55] uppercase tracking-wider flex items-center gap-1.5">
                          <BarChart2 size={14} /> Community Poll
                        </span>
                      )}
                    </div>

                    <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-snug mb-5">
                      {pollData.question}
                    </h2>

                    <div className="space-y-2.5 w-full">
                      {pollData.options.map((opt: any) => {
                        const isPicked = selectedVoteId === opt.id;
                        return (
                          <button
                            type="button"
                            key={opt.id}
                            onClick={() => {
                              setSelectedVoteId(opt.id);
                              showNotice(`Voted for "${opt.label}"`);
                            }}
                            className={`w-full p-4 rounded-xl text-left text-sm font-bold transition-colors flex items-center justify-between gap-4 ${
                              isPicked
                                ? 'bg-[#fb8a55] text-[#14161e]'
                                : 'bg-[#232836] hover:bg-[#2d3344] text-white'
                            }`}
                          >
                            <span>{opt.label}</span>
                            <div className="flex items-center gap-3 tabular-nums shrink-0">
                              {pollData.type === 'ticket_pool' && (
                                <span className={isPicked ? 'text-[#14161e] font-black' : 'text-[#fb8a55] font-black'}>
                                  {opt.revenue || '0.00'} LSC
                                </span>
                              )}
                              <span className={`text-xs font-black uppercase ${isPicked ? 'text-[#14161e]' : 'text-[#fb8a55]'}`}>
                                {isPicked ? 'Voted' : 'Vote'}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-6 text-xs text-gray-400 font-bold flex flex-wrap justify-between gap-2 tabular-nums">
                      <span>Total Votes: 175</span>
                      {pollData.type === 'ticket_pool' && <span>Pool Revenue: 1,250.00 LSC</span>}
                    </div>
                  </div>
                ) : isVideo ? (
                  <div className="aspect-video relative group/video bg-[#151820]">
                    <video
                      ref={videoRef}
                      src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
                      className="w-full h-full object-contain"
                      onClick={togglePlay}
                      poster={imageUrl}
                    />
                    <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-[#151820]/95 via-[#151820]/50 to-transparent opacity-0 group-hover/video:opacity-100 transition-opacity flex items-center gap-5">
                      <button
                        type="button"
                        onClick={togglePlay}
                        className="text-white hover:text-[#fb8a55] transition-colors whitespace-nowrap"
                      >
                        {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
                      </button>
                      <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                        <div className="h-full bg-[#fb8a55] w-1/3" />
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            if (videoRef.current) videoRef.current.muted = !isMuted;
                            setIsMuted(!isMuted);
                          }}
                          className="p-1.5 rounded-lg bg-[#232836]/80 text-white hover:text-[#fb8a55] whitespace-nowrap"
                        >
                          {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => showNotice('Auto quality active')}
                          className="p-1.5 rounded-lg bg-[#232836]/80 text-white hover:text-[#fb8a55] whitespace-nowrap"
                        >
                          <Settings size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => videoRef.current?.requestFullscreen?.()}
                          className="p-1.5 rounded-lg bg-[#232836]/80 text-white hover:text-[#fb8a55] whitespace-nowrap"
                        >
                          <Maximize2 size={18} />
                        </button>
                      </div>
                    </div>

                    {!isPlaying && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-20 h-20 bg-[#1a1e28]/85 backdrop-blur-md rounded-full flex items-center justify-center shadow-2xl group-hover/video:scale-105 transition-transform">
                          <Play size={36} fill="currentColor" className="ml-1 text-[#fb8a55]" />
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="relative group cursor-pointer bg-[#151820]" onClick={() => setIsLightboxOpen(true)}>
                    <img
                      src={imageUrl}
                      referrerPolicy="no-referrer"
                      className="w-full h-auto max-h-[75vh] object-contain mx-auto"
                      alt={seoTitle}
                    />
                    <div className="absolute top-3 left-3 bg-[#1a1e28]/90 text-[#fb8a55] text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider">
                      {postType}
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-[#151820]/30">
                      <div className="bg-[#1a1e28]/90 p-3 rounded-full text-white backdrop-blur-md">
                        <Maximize2 size={22} />
                      </div>
                    </div>
                    <Watermark className="bottom-4 right-4 opacity-40 scale-75" />
                  </div>
                )}
              </div>

              <div className="p-6 md:p-8 space-y-6">
                <div className="space-y-3">
                  <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-snug">
                    {isPoll ? 'Community Poll' : `Creator Post #${postId}`}
                  </h1>

                  <div className="flex items-center gap-2 text-xs text-gray-400 tabular-nums">
                    <Calendar size={14} className="text-[#fb8a55]" />
                    <span>{formatDate(post?.timestamp || Date.now() - 7200000)}</span>
                    <span aria-hidden="true">·</span>
                    <span>Verified Release</span>
                  </div>

                  <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap max-w-3xl">
                    {cleanCaption}
                  </p>

                  {seoTags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <span className="text-xs font-bold text-gray-400 flex items-center gap-1 mr-1">
                        <Hash size={13} className="text-[#fb8a55]" /> Tags:
                      </span>
                      {seoTags.map((tag: string) => (
                        <button
                          type="button"
                          key={tag}
                          onClick={() => navigate(`/tags/${tag}`)}
                          className="px-3 py-1 rounded-lg bg-[#232836] hover:bg-[#fb8a55] text-xs font-bold text-[#fb8a55] hover:text-[#14161e] transition-colors whitespace-nowrap"
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Interaction Row */}
                <div className="flex flex-wrap items-center justify-between pt-5 border-t border-white/5 gap-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <HeatReactionSlider initialHeat={heat} postId={postId} size="lg" />
                    <button
                      type="button"
                      onClick={() => haptics.tap()}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-sm font-bold text-white transition-colors whitespace-nowrap tabular-nums"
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

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        haptics.tap();
                        setIsSaved(!isSaved);
                      }}
                      className={`p-2.5 rounded-lg transition-colors whitespace-nowrap ${
                        isSaved ? 'bg-[#fb8a55] text-[#14161e]' : 'bg-[#232836] text-gray-200 hover:bg-[#2d3344]'
                      }`}
                    >
                      <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        haptics.tap();
                        navigator.clipboard?.writeText(window.location.href).catch(() => {});
                        showNotice('Post link copied to clipboard');
                      }}
                      className="p-2.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-gray-200 hover:text-white transition-colors whitespace-nowrap"
                    >
                      <Share2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#1a1e28] rounded-2xl p-6">
              <DiscussionSection initialComments={comments} />
            </div>
          </div>

          {/* RIGHT SIDEBAR */}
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

            {/* Creator Info Card */}
            <div className="bg-[#1a1e28] rounded-2xl p-6 space-y-5">
              <div
                className="flex items-center gap-4 cursor-pointer group"
                onClick={() => navigate(`/profile/Creator_${postId}`)}
              >
                <img
                  src={getShatterAvatar(`post_${postId}`)}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#232836]"
                  alt={creatorName}
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-white text-base leading-snug truncate group-hover:text-[#fb8a55] transition-colors">
                    {creatorName}
                  </h3>
                  <p className="text-xs text-[#fb8a55] font-semibold flex items-center gap-1 mt-0.5">
                    <ShieldCheck size={13} /> Verified Channel
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/profile/Creator_${postId}`)}
                className="w-full bg-[#fb8a55] hover:bg-[#ffa070] text-[#14161e] font-black py-3 rounded-xl text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
              >
                View Creator Profile
              </button>

              <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs tabular-nums">
                <span className="text-gray-400 font-semibold">Date Published</span>
                <span className="text-white font-bold">{formatDate(post?.timestamp || Date.now() - 7200000)}</span>
              </div>
            </div>

            {/* Studio Quick Upload Card */}
            <div className="bg-[#1a1e28] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-white">
                  <Upload size={16} className="text-[#fb8a55]" />
                  <h4 className="text-xs font-black uppercase tracking-wider">Upload Content</h4>
                </div>
                <span className="text-xs text-[#fb8a55] font-bold">Fast Publish</span>
              </div>

              <p className="text-xs text-gray-300 leading-relaxed">
                Upload media or publish content directly under your creator channel.
              </p>

              <label className="rounded-xl p-4 text-center cursor-pointer block bg-[#232836] hover:bg-[#2d3344] transition-colors">
                <Upload size={18} className="mx-auto text-[#fb8a55] mb-1.5" />
                <span className="text-xs font-bold text-white block">Drop media or click to browse</span>
                <span className="text-[11px] text-gray-400 block mt-0.5">PNG, JPG, MP4 up to 500MB</span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      showNotice(`Selected "${f.name}" — opening creator studio`);
                      setTimeout(() => navigate('/start-creating'), 700);
                    }
                  }}
                />
              </label>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/content-studio?type=photo')}
                  className="p-2.5 rounded-xl bg-[#232836] hover:bg-[#2d3344] flex flex-col items-center gap-1 transition-colors whitespace-nowrap"
                >
                  <ImageIcon size={15} className="text-[#fb8a55]" />
                  <span className="text-[11px] font-bold text-gray-200">Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/content-studio?type=video')}
                  className="p-2.5 rounded-xl bg-[#232836] hover:bg-[#2d3344] flex flex-col items-center gap-1 transition-colors whitespace-nowrap"
                >
                  <Video size={15} className="text-[#fb8a55]" />
                  <span className="text-[11px] font-bold text-gray-200">Video</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/comics/upload')}
                  className="p-2.5 rounded-xl bg-[#232836] hover:bg-[#2d3344] flex flex-col items-center gap-1 transition-colors whitespace-nowrap"
                >
                  <FileText size={15} className="text-[#fb8a55]" />
                  <span className="text-[11px] font-bold text-gray-200">Comic</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigate('/start-creating')}
                className="w-full py-3 bg-[#fb8a55] hover:bg-[#ffa070] text-[#14161e] font-black rounded-xl text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Upload size={14} />
                <span>Open Studio Uploader</span>
              </button>
            </div>

            {/* In Collection */}
            <div className="bg-[#1a1e28] rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#fb8a55]">
                <Package size={16} />
                <h4 className="text-xs font-black uppercase tracking-wider">In Collection</h4>
              </div>
              <div
                className="bg-[#232836] hover:bg-[#2d3344] p-4 rounded-xl flex items-center gap-4 cursor-pointer transition-colors"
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

            <AdCard height="h-[260px]" className="w-full rounded-2xl" title="Featured Partner" />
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