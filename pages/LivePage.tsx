
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Radio, Users, Video, Tag, ArrowRight, Sparkles, Loader2, Search, CheckCircle, X, SkipForward, ExternalLink, Trophy, Gift, Lock, Heart, Flame, Pause, Coins, Timer, Play, MoreHorizontal, ChevronRight, AlertCircle, Share2, Star } from 'lucide-react';
import { TipModal } from '../components/TipModal';
import { LiveChat } from '../components/LiveChat';
import Hls from 'hls.js';
import { api } from '../services/api';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Watermark } from '../components/Shared';
import { db } from '../services/db';
import { AdCard } from '../components/ads/AdCard';
import { ContentHeader } from '../components/ContentHeader';
import { CommentsModal } from '../components/comments/CommentsModal'; 
import liveEsportsArena from '@/src/assets/images/live_esports_arena_1794622805806.jpg';
import liveGamingStudio from '@/src/assets/images/live_gaming_studio_1794622805126.jpg';
import liveDjMusic from '@/src/assets/images/live_dj_music_1794622804295.jpg';
import liveJustChatting from '@/src/assets/images/live_just_chatting_1794622805668.jpg';
import liveCreativeArt from '@/src/assets/images/live_creative_art_1794622805949.jpg';
import liveIrlNightwalk from '@/src/assets/images/live_irl_nightwalk_1794622806589.jpg';
import { filterByMultiTagsAndQuery, toggleTagSelection } from '../utils/tagFilter';

const LIVE_PREVIEW_FRAMES = [
    { id: 'cam-1', label: 'Main Stage Cam', image: liveGamingStudio },
    { id: 'cam-2', label: 'Audio Booth Cam', image: liveDjMusic },
    { id: 'cam-3', label: 'Creator Desk Cam', image: liveJustChatting },
    { id: 'cam-4', label: 'Studio Canvas Cam', image: liveCreativeArt },
    { id: 'cam-5', label: 'Street IRL Cam', image: liveIrlNightwalk },
    { id: 'cam-6', label: 'Arena Wide Cam', image: liveEsportsArena },
];

interface Stream {
    id: number;
    title: string;
    streamer: string;
    viewers: number;
    thumbnail: string;
    avatar: string;
    category: string;
    tags: string[];
    isLive: boolean;
    hlsUrl: string;
    isPaid?: boolean;
    isAdult?: boolean;
    price?: string;
}

const LIVE_FILTERS = ['All', 'Just Chatting', 'Gaming', 'Music', 'Esports', 'IRL', 'Creative', 'Education', 'Sports', 'Charity', 'Special Events'];

const LiveStreamCard: React.FC<{ stream: Stream, onClick: () => void }> = ({ stream, onClick }) => (
    <div onClick={onClick} className="bg-[#0f0f0f] border border-white/5 rounded-xl overflow-hidden shadow-lg group relative flex flex-col h-full cursor-pointer hover:border-brand-500/50 transition-all">
        {/* Visual Decoration: Handles on corners and sides to give a 'studio' feel */}
        <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-white/20 rounded-tl-xl z-30"></div>
        <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-white/20 rounded-tr-xl z-30"></div>
        <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-white/20 rounded-bl-xl z-30"></div>
        <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-white/20 rounded-br-xl z-30"></div>
        {/* Side Handles */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[1px] h-4 bg-white/10 z-30"></div>
        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-[1px] h-4 bg-white/10 z-30"></div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-[1px] bg-white/10 z-30"></div>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-[1px] bg-white/10 z-30"></div>

        {/* Content Preview (Thumbnail) */}
        <div className="relative aspect-video bg-[#16181f] overflow-hidden flex-shrink-0">
            <img
                src={stream.thumbnail || liveGamingStudio}
                referrerPolicy="no-referrer"
                onError={(e) => { (e.currentTarget as HTMLImageElement).src = liveGamingStudio; }}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                alt={stream.title}
            />
            
            {/* Live Indicator */}
            <div className="absolute top-3 left-3 z-20">
                <div className="bg-red-600 text-white text-[8px] font-black px-2 py-0.5 rounded-sm uppercase tracking-widest flex items-center gap-1 shadow-lg">
                    <span className="w-1 h-1 bg-white rounded-full animate-pulse"></span> LIVE
                </div>
            </div>

            {/* Tipping Rate Label on Image */}
            <div className="absolute top-3 right-3 z-20">
                <div className="bg-yellow-500 text-black text-[9px] font-black px-2.5 py-1 rounded-sm uppercase tracking-widest flex items-center gap-1 border border-yellow-400">
                    <Gift size={11} /> {stream.price ? `TIP RATE: ${stream.price} LSC` : 'FREE TIPPING'}
                </div>
            </div>

            {/* Viewer Count Overlay */}
            <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md px-1.5 py-0.5 rounded-sm text-[8px] font-black text-white border border-white/5 uppercase tracking-widest flex items-center gap-1 z-20">
                <Users size={10} className="text-brand-500" /> {(stream.viewers || 0).toLocaleString()}
            </div>

            {/* Content Preview Hover Interaction */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                <div className="w-12 h-12 bg-white/10 backdrop-blur-2xl border border-white/20 rounded-full flex items-center justify-center text-white scale-75 group-hover:scale-100 transition-transform duration-500">
                    <Play size={20} fill="currentColor" className="ml-1" />
                </div>
            </div>
            
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-40"></div>
        </div>

        {/* Content Info & Tipping Preview */}
        <div className="p-3 flex flex-col flex-1">
             <h3 className="font-bold text-white text-xs line-clamp-1 group-hover:text-brand-500 transition-colors uppercase tracking-tight mb-0.5">
                {stream.title}
            </h3>
            <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest truncate mb-3">
                {stream.streamer}
            </p>

            {/* Tipping Content Preview Section */}
            <div className="mt-auto pt-3 border-t border-white/5 flex items-center justify-between bg-dark-800 -mx-3 -mb-3 p-3 relative">
                {/* Decorative Side Handles */}
                <div className="absolute top-0 left-0 w-[2px] h-full bg-brand-500/20 group-hover:bg-brand-500 transition-colors"></div>
                <div className="absolute top-0 right-0 w-[2px] h-full bg-brand-500/20 group-hover:bg-brand-500 transition-colors"></div>
                
                <div className="flex flex-col">
                    <span className="text-[8px] text-brand-500 font-black uppercase tracking-widest mb-0.5">Tipping Content</span>
                    <div className="flex items-center gap-1.5">
                        <Gift size={12} className="text-yellow-500" />
                        <span className="text-[10px] font-black text-white tracking-widest tabular-nums">
                            {stream.price ? `Rate: ${stream.price} LSC` : 'Free Tipping'}
                        </span>
                    </div>
                </div>
                
                <div className="flex flex-col items-end">
                    <button className="bg-brand-500 text-white hover:bg-brand-400 px-3 py-1.5 rounded-sm text-[9px] font-black uppercase tracking-widest transition-all shadow-lg shadow-brand-500/20">
                        View
                    </button>
                </div>
            </div>
        </div>
    </div>
);

const PreRollAd = ({ onComplete }: { onComplete: () => void }) => {
    // Sponsored Ad Removed
    useEffect(() => {
        onComplete();
    }, [onComplete]);
    return null;
};

export default function Live() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState('All');
  const [includedTags, setIncludedTags] = useState<string[]>([]);
  const [excludedTags, setExcludedTags] = useState<string[]>([]);
  
  const [isTipModalOpen, setIsTipModalOpen] = useState(false);
  const [commentsModalOpen, setCommentsModalOpen] = useState(false); 
  const [streams, setStreams] = useState<Stream[]>([]);
  const [trends, setTrends] = useState<any[]>([]);
  const [activeStream, setActiveStream] = useState<Stream | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Ad State
  const [showPreRoll, setShowPreRoll] = useState(false);
  const [adConfig, setAdConfig] = useState<any>(null);

  // Player State
  const [isPlaying, setIsPlaying] = useState(true); 
  const [isLocked, setIsLocked] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [previewTimeLeft, setPreviewTimeLeft] = useState(60);
  const [hlsError, setHlsError] = useState<string | null>(null);
  const [floatingHearts, setFloatingHearts] = useState<{ id: number, x: number }[]>([]);
  const [selectedPreviewImage, setSelectedPreviewImage] = useState<string | null>(null);

  const handleLike = () => {
      const id = Date.now();
      const x = Math.random() * 80 + 10;
      setFloatingHearts(prev => [...prev, { id, x }]);
      setTimeout(() => {
          setFloatingHearts(prev => prev.filter(h => h.id !== id));
      }, 2000);
  };

  const loadInitial = async () => {
      setLoading(true);
      setError(null);
      try {
          const [streamData, trendsData] = await Promise.all([
              api.get<Stream[]>('/live'),
              api.get<any[]>('/trends/hashtags')
          ]);
          
          const enhancedStreams = (streamData || []).map((s) => ({
              ...s,
              isPaid: Boolean(s.isPaid),
              price: s.price,
              isAdult: s.isAdult
          }));

          setStreams(enhancedStreams);
          setTrends(trendsData || []);
          
          const settings: any = db.getSiteSettings();
          const videoAds = settings.contentAds?.dating?.videoMedia as any;
          const liveAdEnabled = videoAds?.enabled && (videoAds?.targets?.includes('live') || videoAds?.targets?.includes('Live'));
          const liveAdConfig = { enabled: !!liveAdEnabled };
          setAdConfig(liveAdConfig);

          if (enhancedStreams.length > 0 && !activeStream) {
              const first = enhancedStreams[0];
              setActiveStream(first);
              if (first.isPaid) setIsLocked(true);
              else if (liveAdConfig.enabled) setShowPreRoll(true);
          }
      } catch (e) { 
          console.error('Failed to load live data:', e);
          setError('Failed to load live streams. Please try again.');
      } finally { 
          setLoading(false); 
      }
  };

  useEffect(() => {
      loadInitial();
  }, []);

  const handleStreamClick = (stream: Stream) => {
      setActiveStream(stream);
      setSelectedPreviewImage(null);
      setPreviewTimeLeft(60);
      setIsPreviewing(false);

      if (stream.isPaid) {
          setIsLocked(true);
          setShowPreRoll(false); 
          if(videoRef.current) videoRef.current.pause();
      } else {
          setIsLocked(false);
          if (adConfig?.enabled && Math.random() > 0.7) {
              setShowPreRoll(true);
          } else {
              setShowPreRoll(false);
              if(videoRef.current) videoRef.current.play().catch(() => {});
          }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleInclude = (tagId: string) => {
      const { nextList, nextOther } = toggleTagSelection(includedTags, excludedTags, tagId);
      setIncludedTags(nextList);
      setExcludedTags(nextOther);
      setActiveFilter(nextList.length === 0 && nextOther.length === 0 ? 'All' : '');
  };

  const handleToggleExclude = (tagId: string) => {
      const { nextList, nextOther } = toggleTagSelection(excludedTags, includedTags, tagId);
      setExcludedTags(nextList);
      setIncludedTags(nextOther);
      setActiveFilter(nextList.length === 0 && nextOther.length === 0 ? 'All' : '');
  };

  const handleClearTags = () => {
      setIncludedTags([]);
      setExcludedTags([]);
      setActiveFilter('All');
  };

  // Multi-Tag Include/Exclude + Search Filtering
  const filteredStreams = useMemo(() => {
      return filterByMultiTagsAndQuery(streams, includedTags, excludedTags, searchQuery);
  }, [streams, includedTags, excludedTags, searchQuery]);

  // Player Logic
  useEffect(() => {
    if (!activeStream || showPreRoll || (isLocked && !isPreviewing)) return; 
    
    const hlsUrl = activeStream.hlsUrl;
    setHlsError(null);

    if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null; }
    if (!hlsUrl) return;
    
    if (Hls.isSupported() && videoRef.current) {
        const hls = new Hls({ 
            enableWorker: true, 
            lowLatencyMode: true,
            manifestLoadingMaxRetry: 3,
            levelLoadingMaxRetry: 3
        });
        hlsRef.current = hls; 
        hls.loadSource(hlsUrl); 
        hls.attachMedia(videoRef.current);
        
        hls.on(Hls.Events.MANIFEST_PARSED, () => { 
            if(isPlaying) videoRef.current?.play().catch(e => console.log('Autoplay blocked or failed:', e)); 
        });

        hls.on(Hls.Events.ERROR, (event, data) => {
            if (data.fatal) {
                switch (data.type) {
                    case Hls.ErrorTypes.NETWORK_ERROR:
                        console.error('Fatal network error encountered, trying to recover');
                        hls.startLoad();
                        break;
                    case Hls.ErrorTypes.MEDIA_ERROR:
                        console.error('Fatal media error encountered, trying to recover');
                        hls.recoverMediaError();
                        break;
                    default:
                        console.error('Fatal HLS error:', data.type);
                        setHlsError('The stream encountered a fatal error and cannot be played.');
                        hls.destroy();
                        break;
                }
            }
        });
    } else if (videoRef.current?.canPlayType('application/vnd.apple.mpegurl')) {
        // Native HLS support (Safari)
        videoRef.current.src = hlsUrl;
        videoRef.current.addEventListener('loadedmetadata', () => {
            if(isPlaying) videoRef.current?.play().catch(e => console.log(e));
        });
        videoRef.current.addEventListener('error', () => {
            setHlsError('Native playback error.');
        });
    }
  }, [activeStream, showPreRoll, isLocked, isPreviewing]);

  useEffect(() => {
      let interval: any;
      if (isPreviewing && previewTimeLeft > 0) {
          interval = setInterval(() => {
              setPreviewTimeLeft(prev => {
                  if (prev <= 1) {
                      setIsPreviewing(false);
                      setIsLocked(true);
                      if (videoRef.current) videoRef.current.pause();
                      return 0;
                  }
                  return prev - 1;
              });
          }, 1000);
      }
      return () => clearInterval(interval);
  }, [isPreviewing, previewTimeLeft]);

  const handleUnlock = () => {
      if (window.confirm(`Unlock full stream for ${activeStream?.price} LSC?`)) {
          setIsLocked(false);
          setIsPreviewing(false);
          if (videoRef.current) videoRef.current.play();
      }
  };

  const handleStartPreview = () => {
      setIsLocked(false); 
      setIsPreviewing(true);
      setPreviewTimeLeft(60);
      if (videoRef.current) videoRef.current.play();
  };

  const togglePlayback = () => {
      if (videoRef.current) {
          if (isPlaying) videoRef.current.pause();
          else videoRef.current.play().catch(() => {});
      }
      setIsPlaying(!isPlaying);
  };

  const activePreviewImage = selectedPreviewImage || activeStream?.thumbnail || liveEsportsArena;

  const heroContent = (
    <div className="w-full bg-dark-900 border-b border-white/5 pt-6 pb-10">
      <div className="w-full px-4 md:px-6">
        {/* Active Stream Player */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
            <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 rounded-[5px] bg-brand-500 p-[2px] shadow-xl shrink-0"><img src={activeStream?.avatar || liveGamingStudio} referrerPolicy="no-referrer" onError={(e) => { (e.currentTarget as HTMLImageElement).src = liveGamingStudio; }} className="w-full h-full rounded-[3px] border-2 border-dark-900 object-cover" alt={activeStream?.streamer || 'Streamer'} /></div>
                <div className="min-w-0">
                    <h1 className="text-xl md:text-2xl font-black text-white uppercase tracking-tighter leading-none truncate">{activeStream?.title || "Loading Stream..."}</h1>
                    <p className="text-[10px] text-brand-500 font-black uppercase tracking-[0.3em] mt-1.5 flex items-center gap-2 truncate">
                        {activeStream?.streamer} • <span className="tabular-nums">{(activeStream?.viewers || 0).toLocaleString()}</span> Watching
                    </p>
                </div>
                <button onClick={() => setIsTipModalOpen(true)} className="ml-2 hidden md:flex bg-yellow-500 hover:bg-yellow-400 text-black px-4 py-1.5 rounded-[5px] text-[10px] font-black uppercase tracking-widest items-center gap-1 shadow-lg transition-transform hover:scale-105 shrink-0">
                    <Gift size={12} /> Gift
                </button>
            </div>
            
            <div className="flex items-center gap-2 shrink-0">
                <span className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span></span>
                <span className="font-black uppercase text-[10px] tracking-widest bg-red-600/20 text-red-500 px-2.5 py-1 rounded-[3px] border border-red-500/20">LIVE PREVIEW</span>
            </div>
        </div>

        <div className="flex flex-col lg:flex-row h-auto lg:h-[480px] gap-5">
            <div className="flex-1 bg-black rounded-[5px] overflow-hidden relative group shadow-2xl border border-white/5 flex items-center justify-center min-h-[340px]">
                {/* Visual Resizer Handles - Aesthetic only for studio feel */}
                <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-white/20 z-50"></div>
                <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-white/20 z-50"></div>
                <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-white/20 z-50"></div>
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-white/20 z-50"></div>
                
                {/* Cinematic Controls Overlay */}
                <div className="absolute bottom-4 left-4 z-40 flex gap-2 pointer-events-auto">
                    <button onClick={togglePlayback} className="bg-black/70 hover:bg-brand-600 text-white p-2.5 rounded-full backdrop-blur-md border border-white/10 transition-colors" title={isPlaying ? 'Pause' : 'Play'}>
                        {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                    </button>
                    <button onClick={handleLike} className="bg-black/70 hover:bg-brand-600 text-white px-3 py-2 rounded-full backdrop-blur-md border border-white/10 transition-colors flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest">
                         <Flame size={15} /> Heat
                    </button>
                    <button onClick={() => setIsTipModalOpen(true)} className="bg-black/70 hover:bg-yellow-500 hover:text-black text-white px-3 py-2 rounded-full backdrop-blur-md border border-white/10 transition-colors flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest">
                         <Gift size={15} /> Gift
                    </button>
                    <button onClick={handleLike} className="bg-black/70 hover:bg-purple-500 text-white px-3 py-2 rounded-full backdrop-blur-md border border-white/10 transition-colors flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest">
                         <Star size={15} /> Pride Up
                    </button>
                </div>
                
                {/* Live Feed Label */}
                <div className="absolute top-4 right-4 z-30 flex gap-2">
                    <span className="bg-black/70 text-white px-2.5 py-1 rounded-[4px] backdrop-blur-md border border-white/10 text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Live Feed Preview
                    </span>
                </div>

                 {showPreRoll ? (
                    <PreRollAd onComplete={() => setShowPreRoll(false)} />
                ) : (isLocked && !isPreviewing) ? (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-8 text-center">
                        <img
                            src={activePreviewImage}
                            alt={activeStream?.title || 'Stream Preview'}
                            referrerPolicy="no-referrer"
                            onError={(e) => { (e.currentTarget as HTMLImageElement).src = liveEsportsArena; }}
                            className="absolute inset-0 w-full h-full object-cover opacity-35 blur-md scale-105"
                        />
                        <div className="relative z-10 flex flex-col items-center">
                            <div className="w-16 h-16 bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center mb-4 border-2 border-yellow-500/40"><Lock size={30} className="text-yellow-500" /></div>
                            <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tighter mb-2">Tip to Watch</h2>
                            <p className="text-gray-300 text-xs font-bold uppercase tracking-widest mb-6">Preview live stream for 60s or tip to unlock full broadcast.</p>
                            <div className="flex flex-wrap justify-center gap-3">
                                <button onClick={handleStartPreview} className="bg-white/15 hover:bg-white/25 text-white font-black py-3 px-6 rounded-sm text-xs uppercase tracking-widest border border-white/20 backdrop-blur-md transition-all">Preview (60s)</button>
                                <button onClick={handleUnlock} className="bg-yellow-500 hover:bg-yellow-400 text-black font-black py-3 px-8 rounded-sm text-xs uppercase tracking-widest shadow-lg transition-all flex items-center gap-2"><Coins size={14} /> Tip {activeStream?.price} LSC</button>
                            </div>
                        </div>
                    </div>
                ) : hlsError ? (
                    <div className="absolute inset-0 bg-dark-900 z-20 flex flex-col items-center justify-center p-8 text-center">
                        <AlertCircle size={48} className="text-red-500 mb-4" />
                        <h2 className="text-xl font-bold text-white mb-2">Playback Error</h2>
                        <p className="text-gray-400 text-sm mb-6">{hlsError}</p>
                        <button onClick={() => window.location.reload()} className="bg-brand-600 hover:bg-brand-500 text-white px-6 py-2 rounded-lg font-bold transition-all">Reload Page</button>
                    </div>
                ) : (
                    <>
                        <Watermark />
                        {activeStream?.hlsUrl ? (
                            <video ref={videoRef} className="w-full h-full object-contain cursor-pointer" controls={false} playsInline muted poster={activePreviewImage} onClick={togglePlayback} />
                        ) : (
                            <img
                                src={activePreviewImage}
                                alt={activeStream?.title || 'Live Broadcast'}
                                referrerPolicy="no-referrer"
                                onError={(e) => { (e.currentTarget as HTMLImageElement).src = liveEsportsArena; }}
                                onClick={togglePlayback}
                                className="w-full h-full object-cover cursor-pointer transition-all duration-500"
                            />
                        )}
                        {!isPlaying && !isLocked && !showPreRoll && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/20 z-10">
                                <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20 shadow-2xl"><Play size={32} fill="white" className="ml-1" /></div>
                            </div>
                        )}
                        {isPreviewing && (
                            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-brand-600/90 backdrop-blur text-white px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border border-white/20 shadow-xl z-30 animate-pulse">
                                Time till tip: {previewTimeLeft}s
                            </div>
                        )}
                        {/* Floating Hearts */}
                        {floatingHearts.map(heart => (
                            <div key={heart.id} className="absolute bottom-16 z-50 animate-bounce pointer-events-none transition-all duration-1000 opacity-0" style={{ left: `${heart.x}%`, animation: `floatUp 2s ease-out forwards` }}>
                                <Heart size={24} fill="#ef4444" className="text-red-500 shadow-xl drop-shadow-[0_0_15px_rgba(239,68,68,0.7)]" />
                            </div>
                        ))}
                    </>
                )}
            </div>
            <div className="w-full lg:w-[320px] xl:w-[340px] 2xl:w-[380px] bg-dark-800 rounded-sm overflow-hidden flex flex-col border border-white/5 shadow-xl shrink-0 h-[480px]">
                <LiveChat isLive={!showPreRoll && !isLocked} streamId={activeStream?.id} onGiftClick={() => setIsTipModalOpen(true)} onLikeClick={handleLike} />
            </div>
        </div>

        {/* Live Image Previews Strip - Switch camera/scene preview live */}
        <div className="mt-5 pt-4 border-t border-white/5">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#fb8a55]"></span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-white">Live Preview of Images</span>
                </div>
                {selectedPreviewImage && (
                    <button
                        onClick={() => setSelectedPreviewImage(null)}
                        className="text-[10px] font-black uppercase tracking-widest text-[#fb8a55] hover:text-white transition-colors"
                    >
                        Reset to Stream Feed
                    </button>
                )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {LIVE_PREVIEW_FRAMES.map((frame) => {
                    const isActive = activePreviewImage === frame.image;
                    return (
                        <button
                            key={frame.id}
                            type="button"
                            onClick={() => {
                                setSelectedPreviewImage(frame.image);
                                if (isLocked && !isPreviewing) {
                                    setIsPreviewing(true);
                                    setIsLocked(false);
                                    setPreviewTimeLeft(60);
                                }
                            }}
                            className={`group relative aspect-video rounded-[5px] overflow-hidden border transition-all text-left ${
                                isActive
                                    ? 'border-[#fb8a55] ring-1 ring-[#fb8a55]'
                                    : 'border-white/10 hover:border-white/30'
                            }`}
                        >
                            <img
                                src={frame.image}
                                alt={frame.label}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                            <div className="absolute top-1.5 left-1.5 flex items-center gap-1 bg-black/75 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest text-white">
                                <span className={`w-1 h-1 rounded-full ${isActive ? 'bg-red-500 animate-pulse' : 'bg-emerald-400'}`}></span>
                                LIVE
                            </div>
                            <span className="absolute bottom-1.5 left-2 right-2 text-[9px] font-black uppercase tracking-wider text-white truncate">
                                {frame.label}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full min-h-screen bg-dark-850 border-x border-white/5">
       <TipModal isOpen={isTipModalOpen} onClose={() => setIsTipModalOpen(false)} creatorName={activeStream?.streamer || 'Streamer'} />
       <CommentsModal isOpen={commentsModalOpen} onClose={() => setCommentsModalOpen(false)} postId={0} />

       <div className="flex flex-col min-h-screen">
           <div className="flex-1 min-w-0 flex flex-col relative">
                
                <ContentHeader 
                    title="Live Streams"
                    icon={Radio}
                    stats={[
                        { label: 'Live Now', value: '1.2K' },
                        { label: 'Viewers', value: '450K' }
                    ]}
                    tags={LIVE_FILTERS.map((f, idx) => ({ id: f, label: f, count: ((idx + 1) * 28).toString() }))}
                    activeTag={activeFilter}
                    includedTags={includedTags}
                    excludedTags={excludedTags}
                    onTagClick={(tag) => tag === 'All' ? handleClearTags() : handleToggleInclude(tag)}
                    onToggleIncludeTag={handleToggleInclude}
                    onToggleExcludeTag={handleToggleExclude}
                    onClearTags={handleClearTags}
                    onAddTag={() => {}}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    onCreateClick={() => navigate('/live/setup')}
                    createLabel="Go Live"
                    bgImage={liveEsportsArena}
                    heroContent={heroContent}
                />

                {/* Content Layout */}
                <div className="flex-1 flex overflow-hidden relative">
                    <div className="flex-1 flex flex-col h-full overflow-hidden relative">
                        <div className="flex-1 overflow-y-auto no-scrollbar bg-dark-900 p-4 md:p-6">
                            <div className="w-full">
                                {/* Live Grid */}
                                {error ? (
                                    <div className="py-20 text-center">
                                        <p className="text-red-500 font-bold mb-4">{error}</p>
                                        <button onClick={loadInitial} className="bg-brand-600 hover:bg-brand-500 text-white px-6 py-2 rounded-lg font-bold transition-all">Retry Loading</button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-10 relative">
                                        {/* Container Handles for Studio Feel - Expanded to all sides */}
                                        <div className="absolute top-0 -left-2 w-1 h-12 bg-brand-500/20 rounded-full group-hover:bg-brand-500/40 transition-colors"></div>
                                        <div className="absolute top-0 -right-2 w-1 h-12 bg-brand-500/20 rounded-full group-hover:bg-brand-500/40 transition-colors"></div>
                                        <div className="absolute bottom-0 -left-2 w-1 h-12 bg-brand-500/20 rounded-full group-hover:bg-brand-500/40 transition-colors"></div>
                                        <div className="absolute bottom-0 -right-2 w-1 h-12 bg-brand-500/20 rounded-full group-hover:bg-brand-500/40 transition-colors"></div>

                                        <div className="sticky top-0 z-40 bg-dark-900 border-b border-brand-500/10 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)] -mx-4 md:-mx-6 px-4 md:px-6 py-3 mb-6 relative">
                                            {/* Studio handles for sticky header */}
                                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-brand-500/40 rounded-r-md"></div>
                                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-brand-500/40 rounded-l-md"></div>
                                            
                                            <div className="flex flex-col md:flex-row items-center justify-between gap-4 w-full">
                                                <div className="flex items-center gap-3 w-full md:w-auto">
                                                    <div className="w-10 h-10 bg-brand-500/10 rounded-lg flex items-center justify-center border border-brand-500/20 shrink-0">
                                                        {searchQuery ? <Search size={18} className="text-brand-500" /> : <Video size={18} className="text-brand-500" />}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <h2 className="text-lg font-black text-white uppercase tracking-tighter truncate">
                                                            {searchQuery ? `Search Results` : "Content Preview"}
                                                        </h2>
                                                        <p className="text-[9px] text-gray-500 font-bold uppercase tracking-[0.3em] truncate">
                                                            {searchQuery ? `${filteredStreams.length} matches for "${searchQuery}"` : "Global Live Feed"}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {filteredStreams.length === 0 && !loading ? (
                                            <div className="px-2">
                                                <div className="bg-brand-500/5 border border-dashed border-brand-500/20 rounded-xl p-8 mb-8 text-center">
                                                    <AlertCircle size={32} className="mx-auto text-brand-500/50 mb-3" />
                                                    <p className="text-xs text-brand-500 font-black uppercase tracking-widest">
                                                        {activeFilter === 'All' && searchQuery === '' ? 'No live streams currently available' : `No results for "${searchQuery || activeFilter}"`}
                                                    </p>
                                                    <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">Showing popular streams instead</p>
                                                </div>
                                                <div className="columns-1 sm:columns-3 gap-4 space-y-4 mb-12">
                                                    {streams.slice(0, 12).map((stream) => (
                                                        <div key={`popular-${stream.id}`} className="break-inside-avoid mb-4 block w-full">
                                                            <LiveStreamCard 
                                                                stream={stream} 
                                                                onClick={() => handleStreamClick(stream)} 
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="columns-1 sm:columns-3 gap-4 space-y-4 mb-12">
                                                {filteredStreams.map((stream) => (
                                                    <div key={stream.id} className="break-inside-avoid mb-4 block w-full">
                                                        <LiveStreamCard 
                                                            stream={stream} 
                                                            onClick={() => handleStreamClick(stream)} 
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        {/* Tipping Content Preview Section */}
                                        <div className="flex flex-col gap-10 mt-16 relative">
                                            {/* Container Handles */}
                                            <div className="absolute top-0 -left-2 w-1 h-12 bg-yellow-500/20 rounded-full group-hover:bg-yellow-500/40 transition-colors"></div>
                                            <div className="absolute top-0 -right-2 w-1 h-12 bg-yellow-500/20 rounded-full group-hover:bg-yellow-500/40 transition-colors"></div>

                                            <div className="flex items-center justify-between border-b border-white/5 pb-4 px-2">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-yellow-500/10 rounded-lg flex items-center justify-center border border-yellow-500/20">
                                                        <Gift size={18} className="text-yellow-500" />
                                                    </div>
                                                    <div>
                                                        <h2 className="text-lg font-black text-white uppercase tracking-tighter">Tipping Content Preview</h2>
                                                        <p className="text-[9px] text-gray-500 font-bold uppercase tracking-[0.3em]">Top Trending & Premium Streams</p>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className="columns-1 sm:columns-3 gap-4 space-y-4 mb-12">
                                                {streams.filter(s => s.isPaid).slice(0, 6).map((stream) => (
                                                    <div key={`tipping-${stream.id}`} className="break-inside-avoid mb-4 block w-full">
                                                        <LiveStreamCard 
                                                            stream={stream} 
                                                            onClick={() => handleStreamClick(stream)} 
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {loading && <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-brand-500" /></div>}
                            </div>
                        </div>
                    </div>
               </div>
           </div>
       </div>
    </div>
  );
}