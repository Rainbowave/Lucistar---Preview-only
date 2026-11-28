import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Settings,
  ThumbsUp,
  ThumbsDown,
  Share2,
  Gift,
  ShieldCheck,
  Package,
  Lock,
  Check,
  Sparkles,
  Clock,
  Eye,
} from 'lucide-react';
import { authService } from '../services/authService';
import { TipModal } from '../components/TipModal';
import { useSEO } from '../hooks/useSEO';
import { AdCard } from '../components/ads/AdCard';
import { DiscussionSection } from '../components/comments/DiscussionSection';
import { api } from '../services/api';
import { db } from '../services/db';
import { getShatterAvatar, getShatterImage } from '../utils/shatterMedia';

const RelatedVideoCard: React.FC<{ video: any; onClick: () => void }> = ({ video, onClick }) => (
  <div
    onClick={onClick}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => e.key === 'Enter' && onClick()}
    className="flex flex-col gap-2.5 group cursor-pointer overflow-hidden bg-[#1a1e28] hover:bg-[#232836] transition-all p-2.5 rounded-xl w-full"
  >
    <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-[#151820] shrink-0">
      <img
        src={video.thumbnail}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
        alt={video.title}
      />
      <div className="absolute bottom-1.5 right-1.5 bg-[#151820]/85 px-2 py-0.5 rounded text-[10px] font-bold text-white tabular-nums">
        {video.duration}
      </div>
    </div>
    <div className="flex-1 min-w-0 px-0.5 pb-0.5">
      <h4 className="text-sm font-bold text-white line-clamp-2 leading-snug group-hover:text-[#fb8a55] transition-colors mb-1">
        {video.title}
      </h4>
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span className="font-semibold text-gray-300 truncate">{video.creator}</span>
        <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
          <span>{video.views} views</span>
          <span aria-hidden="true">·</span>
          <span>{video.date}</span>
        </div>
      </div>
    </div>
  </div>
);

export default function VideoDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const videoRef = useRef<HTMLVideoElement>(null);
  const currentUser = authService.getCurrentUser();

  const collectionId = searchParams.get('collectionId');
  const [collectionInfo, setCollectionInfo] = useState<any>(null);

  const [video, setVideo] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isTipOpen, setIsTipOpen] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [confirmUnlock, setConfirmUnlock] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [previewTimeLeft, setPreviewTimeLeft] = useState(60);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [visibleRelatedCount, setVisibleRelatedCount] = useState(6);

  const [comments, setComments] = useState<any[]>([]);

  useSEO(
    video ? `${video.title} | LuciSin Video` : 'Video | LuciSin',
    video?.description || 'Watch exclusive video content on LuciSin.',
    video?.tags ? video.tags.map((t: string) => t.replace('#', '')) : ['video', 'streaming'],
    video ? getShatterImage(`video_${video.id}`) : undefined,
    'video.other'
  );

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(null), 3000);
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setConfirmUnlock(false);
      try {
        const data = await api.get<any>(`/posts/${id}`);
        if (data && data.type === 'VIDEO') {
          setVideo(data);
          setIsLocked(Boolean(data.isPaid));
        } else {
          const mockVideo = {
            id: id || 'v101',
            title: 'Neon Sanctuary: The Algorithm',
            description:
              'Exploring the boundaries of digital consciousness in the heart of the neon sanctuary. A curated visual and audio experience crafted for community members.',
            url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            thumbnail: getShatterImage(`video_${id || 'v101'}`),
            views: '1.2M',
            date: '2 days ago',
            likes: '24.1K',
            price: '15',
            isPaid: true,
            creator: {
              id: 'u_1001',
              name: 'CyberArtist_X',
              avatar: getShatterAvatar('cyber_artist_x'),
              subscribers: '850K',
            },
            tags: ['TECH', 'VISUALS', 'ART', 'FUTURE', 'CYBER'],
          };
          setVideo(mockVideo);
          setIsLocked(true);
        }
      } catch (error) {
        console.error('Failed to fetch video', error);
      }

      const mockRelated: any[] = Array.from({ length: 10 }).map((_, i) => ({
        id: `rel_v_${i}`,
        title: `Studio Session & Visual Reel ${i + 1}`,
        thumbnail: getShatterImage(i + 200),
        duration: `${4 + (i % 5)}:${(12 + i * 7) % 60 < 10 ? '0' : ''}${(12 + i * 7) % 60}`,
        creator: `Creator_${i + 1}`,
        views: `${10 + i * 4}K`,
        date: `${i + 1}h ago`,
      }));

      const mixedRelated = await db.injectContent(mockRelated);
      setRelated(mixedRelated);

      setComments([
        { id: 1, user: 'User1', avatar: getShatterAvatar('vc_11'), text: 'Amazing visuals and pacing!', time: '1h ago', score: 12 },
        { id: 2, user: 'User2', avatar: getShatterAvatar('vc_12'), text: 'Love the sound design on this release.', time: '2h ago', score: 5 },
      ]);

      if (collectionId) {
        setCollectionInfo({
          id: collectionId,
          name: 'Exclusive Creator Art Bundle',
          itemsCount: 24,
          price: '45.00',
        });
      }

      setLoading(false);
    };

    fetchData();
    const main = document.getElementById('main-content');
    if (main) main.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [id, collectionId]);

  useEffect(() => {
    let interval: any;
    if (isPreviewing && previewTimeLeft > 0) {
      interval = setInterval(() => {
        setPreviewTimeLeft((prev) => {
          if (prev <= 1) {
            setIsPreviewing(false);
            setIsLocked(true);
            if (videoRef.current) videoRef.current.pause();
            setIsPlaying(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPreviewing, previewTimeLeft]);

  const handleConfirmUnlock = async () => {
    const cost = Math.max(1, Number(video?.price || 15));
    setUnlocking(true);
    try {
      await api.post('/wallet/update', { delta: -cost });
      setIsLocked(false);
      setIsPreviewing(false);
      setConfirmUnlock(false);
      showNotice(`Unlocked full video for ${cost} LSC`);
      if (videoRef.current) {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
    } finally {
      setUnlocking(false);
    }
  };

  const handleStartPreview = () => {
    setIsLocked(false);
    setIsPreviewing(true);
    setPreviewTimeLeft(60);
    setConfirmUnlock(false);
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const togglePlay = () => {
    if (isLocked && !isPreviewing) return;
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

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    showNotice('Video link copied to clipboard');
  };

  if (loading || !video) {
    return (
      <div className="min-h-screen bg-[#151820] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#fb8a55] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#151820] text-[#f4f4f5] font-sans pb-28">
      <TipModal isOpen={isTipOpen} onClose={() => setIsTipOpen(false)} creatorName={video.creator.name} />

      {/* Top Sticky Subheader */}
      <div className="sticky top-0 z-40 bg-[#1a1e28]/95 backdrop-blur-lg h-14 flex items-center px-4 lg:px-8 justify-between shadow-sm">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-white text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        {statusNotice && (
          <div className="px-3.5 py-1.5 rounded-lg bg-[#fb8a55]/15 text-[#fb8a55] text-xs font-bold flex items-center gap-1.5">
            <Check size={14} />
            <span>{statusNotice}</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs font-bold text-gray-200 hover:text-white transition-colors whitespace-nowrap"
          >
            <Share2 size={14} />
            <span>Share</span>
          </button>
          <button
            type="button"
            onClick={() => setIsTipOpen(true)}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#fb8a55] hover:bg-[#ffa070] text-[#14161e] text-xs font-black uppercase tracking-wider transition-colors whitespace-nowrap"
          >
            <Gift size={14} />
            <span>Tip Creator</span>
          </button>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto p-4 lg:p-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* LEFT STAGE: Video Player, Info & Discussion */}
          <div className="flex-1 min-w-0 w-full space-y-6">
            {/* Player Surface */}
            <div className="relative aspect-video bg-[#1a1e28] rounded-2xl overflow-hidden shadow-xl group">
              <video
                ref={videoRef}
                src={video.url}
                className="w-full h-full object-contain bg-[#151820]"
                onClick={togglePlay}
                poster={getShatterImage(`video_${video.id}`)}
              />

              {/* Controls Bar */}
              <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-[#151820]/95 via-[#151820]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-5 z-30">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="text-white hover:text-[#fb8a55] transition-colors whitespace-nowrap"
                >
                  {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
                </button>
                <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden cursor-pointer">
                  <div className="h-full bg-[#fb8a55] w-1/3 relative" />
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
                    onClick={() => showNotice('Playback stream set to Auto HD')}
                    className="p-1.5 rounded-lg bg-[#232836]/80 text-white hover:text-[#fb8a55] whitespace-nowrap"
                  >
                    <Settings size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (videoRef.current) videoRef.current.requestFullscreen?.();
                    }}
                    className="p-1.5 rounded-lg bg-[#232836]/80 text-white hover:text-[#fb8a55] whitespace-nowrap"
                  >
                    <Maximize size={18} />
                  </button>
                </div>
              </div>

              {isPreviewing && (
                <div className="absolute top-4 left-4 bg-[#1a1e28]/90 backdrop-blur-md text-[#fb8a55] px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 z-30 tabular-nums">
                  <Clock size={14} />
                  <span>Preview ends in {previewTimeLeft}s</span>
                </div>
              )}

              {!isPlaying && !isLocked && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                  <div className="w-20 h-20 bg-[#1a1e28]/85 backdrop-blur-md rounded-full flex items-center justify-center shadow-2xl group-hover:scale-105 transition-transform">
                    <Play size={36} fill="currentColor" className="ml-1 text-[#fb8a55]" />
                  </div>
                </div>
              )}

              {isLocked && !isPreviewing && (
                <div className="absolute inset-0 bg-[#151820]/90 backdrop-blur-xl z-40 flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-16 h-16 bg-[#232836] rounded-2xl flex items-center justify-center mb-4 text-[#fb8a55]">
                    <Lock size={30} />
                  </div>
                  <h2 className="text-2xl font-black text-white tracking-tight mb-1.5">
                    Unlock Full Release
                  </h2>
                  <p className="text-gray-300 text-sm mb-6 max-w-sm">
                    Preview 60 seconds free or unlock permanent access for <span className="text-[#fb8a55] font-bold tabular-nums">{video?.price || 15} LSC</span>.
                  </p>

                  {!confirmUnlock ? (
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleStartPreview}
                        className="bg-[#232836] hover:bg-[#2d3344] text-white font-bold py-2.5 px-5 rounded-lg text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
                      >
                        Preview (60s)
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmUnlock(true)}
                        className="bg-[#fb8a55] hover:bg-[#ffa070] text-[#14161e] font-black py-2.5 px-6 rounded-lg text-xs uppercase tracking-wider shadow-lg transition-colors flex items-center gap-2 whitespace-nowrap tabular-nums"
                      >
                        <Sparkles size={14} />
                        <span>Unlock {video?.price || 15} LSC</span>
                      </button>
                    </div>
                  ) : (
                    <div className="bg-[#1a1e28] rounded-xl p-4 flex flex-col sm:flex-row items-center gap-3">
                      <span className="text-xs font-bold text-white tabular-nums">
                        Debit {video?.price || 15} LSC from wallet?
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmUnlock(false)}
                          className="px-4 py-2 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs font-bold text-gray-200 whitespace-nowrap"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={unlocking}
                          onClick={handleConfirmUnlock}
                          className="px-4 py-2 rounded-lg bg-[#fb8a55] hover:bg-[#ffa070] text-[#14161e] text-xs font-black uppercase tracking-wider whitespace-nowrap"
                        >
                          {unlocking ? 'Unlocking...' : 'Confirm Unlock'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Video Metadata Card */}
            <div className="bg-[#1a1e28] rounded-2xl p-6 space-y-6">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2">
                  <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-snug">
                    {video.title}
                  </h1>
                  <div className="flex items-center gap-2.5 text-xs text-gray-400 tabular-nums">
                    <span className="flex items-center gap-1 text-gray-200 font-semibold">
                      <Eye size={14} className="text-[#fb8a55]" /> {video.views} views
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{video.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>Full HD</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsLiked(!isLiked);
                      if (isDisliked) setIsDisliked(false);
                    }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap tabular-nums ${
                      isLiked
                        ? 'bg-[#fb8a55] text-[#14161e]'
                        : 'bg-[#232836] text-gray-200 hover:bg-[#2d3344] hover:text-white'
                    }`}
                  >
                    <ThumbsUp size={15} />
                    <span>{video.likes}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsDisliked(!isDisliked);
                      if (isLiked) setIsLiked(false);
                    }}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                      isDisliked
                        ? 'bg-pink-500 text-white'
                        : 'bg-[#232836] text-gray-300 hover:bg-[#2d3344] hover:text-white'
                    }`}
                  >
                    <ThumbsDown size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs font-bold text-gray-200 hover:text-white transition-colors whitespace-nowrap"
                  >
                    <Share2 size={15} />
                    <span>Share</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsTipOpen(true)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 text-pink-400 text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    <Gift size={15} />
                    <span>Tip</span>
                  </button>
                </div>
              </div>

              {/* Creator Strip */}
              <div className="bg-[#232836] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div
                  className="flex items-center gap-4 cursor-pointer min-w-0"
                  onClick={() => navigate(`/profile/${video.creator.id}`)}
                >
                  <img
                    src={video.creator.avatar}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#1a1e28]"
                    alt={video.creator.name}
                  />
                  <div className="min-w-0">
                    <h3 className="font-bold text-white text-lg flex items-center gap-1.5 truncate">
                      <span>{video.creator.name}</span>
                      <ShieldCheck size={16} className="text-[#fb8a55] shrink-0" />
                    </h3>
                    <p className="text-xs text-gray-400 tabular-nums">
                      {video.creator.subscribers} Pride Members
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsSubscribed(!isSubscribed)}
                  className={`px-6 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                    isSubscribed
                      ? 'bg-[#1a1e28] text-gray-200 hover:bg-[#151820]'
                      : 'bg-[#fb8a55] hover:bg-[#ffa070] text-[#14161e]'
                  }`}
                >
                  {isSubscribed ? 'Following' : 'Join Pride'}
                </button>
              </div>

              <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
                {video.description}
              </p>

              <div className="flex flex-wrap gap-2">
                {video.tags.map((tag: string) => (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => navigate(`/tags/${tag.replace('#', '')}`)}
                    className="text-xs font-bold text-[#fb8a55] bg-[#232836] hover:bg-[#2d3344] px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
                  >
                    #{tag.replace('#', '')}
                  </button>
                ))}
              </div>
            </div>

            {/* Discussion Section */}
            <div className="bg-[#1a1e28] rounded-2xl p-6">
              <DiscussionSection initialComments={comments} title="Video Discussion" />
            </div>
          </div>

          {/* RIGHT SIDEBAR: Collection & Up Next */}
          <div className="w-full lg:w-[360px] shrink-0 space-y-6">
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

            <AdCard height="h-[240px]" className="w-full rounded-2xl" title="Featured Partner" />

            <div className="space-y-4">
              <h3 className="font-black text-white uppercase tracking-wider text-xs px-1">
                Up Next
              </h3>
              <div className="flex flex-col gap-3">
                {related.slice(0, visibleRelatedCount).map((item) => (
                  <React.Fragment key={item.id}>
                    {item.type !== 'AD' && (
                      <RelatedVideoCard
                        video={item}
                        onClick={() => navigate(`/video/${item.id}`)}
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>
              {visibleRelatedCount < related.length && (
                <button
                  type="button"
                  onClick={() => setVisibleRelatedCount((prev) => prev + 4)}
                  className="w-full py-3 bg-[#232836] hover:bg-[#2d3344] rounded-xl text-xs font-bold text-gray-200 hover:text-white transition-colors uppercase tracking-wider whitespace-nowrap"
                >
                  Load More Videos
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
