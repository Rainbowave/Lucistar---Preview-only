import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  Share2,
  ShieldCheck,
  Package,
  Loader2,
  Zap,
  FileText,
  Plus,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Video,
  Smartphone,
  Flame,
  Bookmark,
  Lock,
  Play,
  Check,
} from 'lucide-react';
import { CartDrawer } from '../components/cart/CartDrawer';
import { authService } from '../services/authService';
import { db } from '../services/db';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { api } from '../services/api';
import { ExploreMore } from '../components/ExploreMore';
import { DiscussionSection } from '../components/comments/DiscussionSection';
import { getShatterAvatar, getShatterImage } from '../utils/shatterMedia';

interface CollectionData {
  id: string;
  name: string;
  creator: string;
  avatar: string;
  price: string;
  category: string;
  description: string;
  mainImage: string;
  gallery: string[];
  rating: number;
  reviews: number;
  features: string[];
}

const getCleanId = (id: string | number) => {
  const str = String(id);
  if (str.includes('www.') || str.includes('http')) {
    const parts = str.split('/');
    const lastPart = parts[parts.length - 1];
    return lastPart.split('?')[0];
  }
  return str;
};

const VideoGridItem: React.FC<{ item: any; unlocked?: boolean; onClick?: () => void }> = ({
  item,
  unlocked,
  onClick,
}) => (
  <div
    onClick={onClick}
    className={`aspect-video bg-[#151820] rounded-xl overflow-hidden relative group transition-all ${
      unlocked ? 'cursor-pointer hover:ring-2 hover:ring-[#fb8a55]/60' : 'cursor-default'
    }`}
  >
    <img
      src={item.thumbnailUrl}
      referrerPolicy="no-referrer"
      className={`w-full h-full object-cover transition-all duration-500 ${
        unlocked
          ? 'opacity-90 group-hover:scale-105'
          : 'opacity-40 blur-sm scale-105 group-hover:opacity-35'
      }`}
      alt={unlocked ? 'Video preview' : 'Locked content'}
    />
    <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
      {unlocked ? (
        <div className="w-10 h-10 rounded-full bg-[#1a1e28]/85 backdrop-blur-md flex items-center justify-center mb-1 group-hover:scale-110 transition-transform text-[#fb8a55]">
          <Play size={16} fill="currentColor" className="ml-0.5" />
        </div>
      ) : (
        <>
          <div className="w-10 h-10 rounded-full bg-[#1a1e28]/80 backdrop-blur-md flex items-center justify-center mb-1.5">
            <Lock size={15} className="text-gray-300" />
          </div>
          <div className="flex items-center gap-1 text-[10px] font-bold text-gray-300 uppercase tracking-wider">
            <Video size={11} /> Video
          </div>
        </>
      )}
    </div>
  </div>
);

const ShortGridItem: React.FC<{ item: any; unlocked?: boolean; onClick?: () => void }> = ({
  item,
  unlocked,
  onClick,
}) => (
  <div
    onClick={onClick}
    className={`aspect-[9/16] bg-[#151820] rounded-xl overflow-hidden relative group transition-all ${
      unlocked ? 'cursor-pointer hover:ring-2 hover:ring-[#fb8a55]/60' : 'cursor-default'
    }`}
  >
    <img
      src={item.thumbnailUrl}
      referrerPolicy="no-referrer"
      className={`w-full h-full object-cover transition-all duration-500 ${
        unlocked
          ? 'opacity-90 group-hover:scale-105'
          : 'opacity-40 blur-sm scale-105 group-hover:opacity-35'
      }`}
      alt={unlocked ? 'Short preview' : 'Locked short'}
    />
    <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
      {unlocked ? (
        <div className="w-10 h-10 rounded-full bg-[#1a1e28]/85 backdrop-blur-md flex items-center justify-center mb-1 group-hover:scale-110 transition-transform text-[#fb8a55]">
          <Play size={16} fill="currentColor" className="ml-0.5" />
        </div>
      ) : (
        <>
          <div className="w-10 h-10 rounded-full bg-[#1a1e28]/80 backdrop-blur-md flex items-center justify-center mb-1.5">
            <Lock size={15} className="text-gray-300" />
          </div>
          <div className="flex items-center gap-1 text-[10px] font-bold text-gray-300 uppercase tracking-wider">
            <Smartphone size={11} /> Short
          </div>
        </>
      )}
    </div>
  </div>
);

const PhotoGridItem: React.FC<{ item: any; unlocked?: boolean; onClick?: () => void }> = ({
  item,
  unlocked,
  onClick,
}) => (
  <div
    onClick={onClick}
    className={`aspect-square bg-[#151820] rounded-xl overflow-hidden relative group transition-all ${
      unlocked ? 'cursor-pointer hover:ring-2 hover:ring-[#fb8a55]/60' : 'cursor-default'
    }`}
  >
    <img
      src={item.thumbnailUrl}
      referrerPolicy="no-referrer"
      className={`w-full h-full object-cover transition-all duration-500 ${
        unlocked
          ? 'opacity-100 group-hover:scale-105'
          : 'opacity-40 blur-sm scale-105 group-hover:opacity-35'
      }`}
      alt={unlocked ? 'Photo preview' : 'Locked photo'}
    />
    {!unlocked && (
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
        <div className="w-10 h-10 rounded-full bg-[#1a1e28]/80 backdrop-blur-md flex items-center justify-center mb-1.5">
          <Lock size={15} className="text-gray-300" />
        </div>
        <div className="flex items-center gap-1 text-[10px] font-bold text-gray-300 uppercase tracking-wider">
          <ImageIcon size={11} /> Photo
        </div>
      </div>
    )}
  </div>
);

export default function CollectionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  const isAdultMode = currentUser?.contentPreference === 'adult';

  const [item, setItem] = useState<CollectionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [shareNotice, setShareNotice] = useState(false);

  const [isSaved, setIsSaved] = useState(false);
  const [heatCount, setHeatCount] = useState(24100);
  const [savedCount, setSavedCount] = useState(85000);
  const [isHeated, setIsHeated] = useState(false);

  const [bundleItems, setBundleItems] = useState<any[]>([]);
  const [videosExpanded, setVideosExpanded] = useState(false);
  const [shortsExpanded, setShortsExpanded] = useState(false);
  const [photosExpanded, setPhotosExpanded] = useState(false);

  useEffect(() => {
    const main = document.getElementById('main-content');
    if (main) main.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    setLoading(true);
    const timer = setTimeout(() => {
      const mockItem: CollectionData = {
        id: id || '1',
        name: 'Exclusive Creator Art Bundle',
        creator: 'TOP_CREATOR',
        avatar: getShatterAvatar(`creator_${id || '1'}`),
        price: '45.00',
        category: 'Featured',
        description:
          'A specialized pack featuring high-resolution visual sets, video reels, and behind-the-scenes photography curated for verified fans and members.',
        mainImage: getShatterImage(`col_${id || '1'}`),
        gallery: [],
        rating: 4.9,
        reviews: 128,
        features: ['Total Items: 36', 'File Type: Digital Archive', 'Verified Creator Release'],
      };
      setItem(mockItem);

      const mockBundle = Array.from({ length: 36 }).map((_, i) => ({
        id: i + 100,
        title: `Exclusive Content #${i + 1}`,
        thumbnailUrl: getShatterImage(i + 200),
        type: i < 12 ? 'VIDEO' : i < 24 ? 'SHORT' : 'PHOTO',
        userId: 'Creator_X',
      }));
      setBundleItems(mockBundle);
      setLoading(false);
    }, 350);
    return () => clearTimeout(timer);
  }, [id]);

  const fetchExplore = useCallback(
    async (cursor?: string) => {
      await new Promise((r) => setTimeout(r, 500));
      const products = await api.get<any[]>('/products');
      const baseItems = products || [];
      const mappedItems = baseItems.map((p, i) => ({
        ...p,
        id: `explore_${p.id || i}_${cursor || '0'}`,
        type: 'COLLECTION',
        content: p.title || p.name,
        imageUrl: p.thumbnailUrl || p.image,
        isAdult: isAdultMode,
      }));
      const count = 12;
      const nextCursor = (parseInt(cursor || '0', 10) + 1).toString();
      const slice = mappedItems.slice(0, count);
      const injectedItems = await db.injectContent(slice);
      return { items: injectedItems, nextCursor };
    },
    [isAdultMode]
  );

  const { data: exploreItems, loading: exploreLoading } = useInfiniteScroll(fetchExplore);

  const handleAction = () => {
    if (item?.price === '0.00' || item?.price === 'Free') {
      document.getElementById('bundle-section')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      setIsCartOpen(true);
    }
  };

  const handleToggleSave = () => {
    setIsSaved(!isSaved);
    setSavedCount((prev) => (isSaved ? prev - 1 : prev + 1));
  };

  const handleToggleHeat = () => {
    setIsHeated(!isHeated);
    setHeatCount((prev) => (isHeated ? prev - 1 : prev + 1));
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setShareNotice(true);
    setTimeout(() => setShareNotice(false), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#151820] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-[#fb8a55] animate-spin" />
      </div>
    );
  }
  if (!item) return null;

  const isFree = item.price === '0.00' || item.price === 'Free';
  const videos = bundleItems.filter((i) => i.type === 'VIDEO');
  const shorts = bundleItems.filter((i) => i.type === 'SHORT');
  const photos = bundleItems.filter((i) => i.type === 'PHOTO');

  const visibleVideos = videosExpanded ? videos : videos.slice(0, 6);
  const visibleShorts = shortsExpanded ? shorts : shorts.slice(0, 6);
  const visiblePhotos = photosExpanded ? photos : photos.slice(0, 5);

  return (
    <div className="min-h-screen bg-[#151820] text-[#f4f4f5] font-sans pb-28">
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Header */}
      <div className="sticky top-0 z-40 bg-[#1a1e28]/95 backdrop-blur-lg h-14 flex items-center px-4 md:px-8 justify-between shadow-sm">
        <button
          type="button"
          onClick={() => navigate('/collection')}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-white text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
        >
          <ArrowLeft size={16} />
          <span>Back to Shop</span>
        </button>

        {shareNotice && (
          <div className="px-3.5 py-1.5 rounded-lg bg-[#fb8a55]/15 text-[#fb8a55] text-xs font-bold flex items-center gap-1.5">
            <Check size={14} />
            <span>Collection link copied</span>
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

      <div className="max-w-[1440px] mx-auto pt-8 px-4 md:px-8 space-y-10">
        {/* Hero Split */}
        <div className="bg-[#1a1e28] rounded-2xl p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cover Card */}
          <div className="lg:col-span-4 shrink-0">
            <div className="w-full aspect-[4/3] lg:aspect-square bg-[#151820] relative rounded-2xl overflow-hidden shadow-xl">
              <img
                src={item.mainImage}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                alt={item.name}
              />
              <div className="absolute top-3 left-3 bg-[#151820]/85 text-[#fb8a55] text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider">
                Featured Pack
              </div>
              <div className="absolute bottom-3 right-3 text-sm font-black text-white/60 uppercase tracking-widest select-none pointer-events-none">
                LUCISIN
              </div>
            </div>
          </div>

          {/* Info & Action Controls */}
          <div className="lg:col-span-8 min-w-0 space-y-6">
            <div className="space-y-4">
              <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
                {item.name}
              </h1>

              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/5">
                <div
                  className="flex items-center gap-3.5 cursor-pointer group"
                  onClick={() => navigate(`/profile/${item.creator.toLowerCase()}`)}
                >
                  <img
                    src={item.avatar}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover bg-[#232836]"
                    alt={item.creator}
                  />
                  <div>
                    <div className="text-[11px] text-gray-400 font-semibold">Created By</div>
                    <div className="text-base font-bold text-white flex items-center gap-1.5 group-hover:text-[#fb8a55] transition-colors">
                      <span>{item.creator}</span>
                      <ShieldCheck size={15} className="text-[#fb8a55]" />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleToggleHeat}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-black transition-colors whitespace-nowrap tabular-nums ${
                      isHeated ? 'bg-[#fb8a55] text-[#14161e]' : 'bg-[#232836] text-white hover:bg-[#2d3344]'
                    }`}
                  >
                    <Flame size={16} fill={isHeated ? 'currentColor' : 'none'} />
                    <span>{heatCount.toLocaleString()}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleSave}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-black transition-colors whitespace-nowrap tabular-nums ${
                      isSaved ? 'bg-pink-500 text-white' : 'bg-[#232836] text-white hover:bg-[#2d3344]'
                    }`}
                  >
                    <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
                    <span>{savedCount.toLocaleString()}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Price & Primary CTA */}
            <div className="bg-[#232836] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Collection Price
                </div>
                <div className="text-3xl font-black text-white tracking-tight leading-none tabular-nums">
                  {item.price} <span className="text-sm text-[#fb8a55]">LSC</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAction}
                className="px-8 py-3.5 font-black rounded-xl uppercase tracking-wider text-xs bg-[#fb8a55] hover:bg-[#ffa070] text-[#14161e] shadow-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {isFree ? (
                  <>
                    <Plus size={16} />
                    <span>Get Now</span>
                  </>
                ) : (
                  <>
                    <Zap size={16} fill="currentColor" />
                    <span>Buy Collection</span>
                  </>
                )}
              </button>
            </div>

            {/* Specs & Description */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-5 bg-[#232836] rounded-xl p-5 space-y-3">
                <h4 className="text-xs font-black text-[#fb8a55] uppercase tracking-wider">
                  Bundle Specifications
                </h4>
                <div className="flex justify-between items-center text-xs font-bold text-gray-300 pb-2 border-b border-white/5 tabular-nums">
                  <span className="flex items-center gap-2 text-gray-400">
                    <Package size={14} /> Total Items
                  </span>
                  <span className="text-white">{bundleItems.length}</span>
                </div>
                <div className="flex justify-between items-center text-xs font-bold text-gray-300">
                  <span className="flex items-center gap-2 text-gray-400">
                    <FileText size={14} /> Format
                  </span>
                  <span className="text-white">Mixed Media</span>
                </div>
              </div>

              <div className="md:col-span-7 space-y-4">
                <p className="text-gray-300 text-sm leading-relaxed">{item.description}</p>
                <div className="flex flex-wrap gap-2">
                  {['ART', 'DIGITAL', 'CREATIVE', 'COLLECTION', 'EXCLUSIVE'].map((tag) => (
                    <button
                      type="button"
                      key={tag}
                      onClick={() => navigate(`/search?q=${tag}`)}
                      className="px-3 py-1.5 bg-[#232836] hover:bg-[#fb8a55] rounded-lg text-xs font-bold text-gray-200 hover:text-[#14161e] uppercase tracking-wider transition-colors whitespace-nowrap"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bundle Content Preview Sections */}
        <div className="bg-[#1a1e28] rounded-2xl p-6 md:p-8 space-y-8" id="bundle-section">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-white tracking-tight">Collection Contents</h3>
            <span className="text-xs text-gray-400 font-semibold tabular-nums">
              {bundleItems.length} total assets
            </span>
          </div>

          {videos.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-300 uppercase tracking-wider tabular-nums">
                  <Video size={14} className="text-[#fb8a55]" />
                  <span>{videos.length} Videos</span>
                </div>
                {videos.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setVideosExpanded(!videosExpanded)}
                    className="px-3 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs font-bold text-gray-200 flex items-center gap-1 transition-colors whitespace-nowrap"
                  >
                    {videosExpanded ? (
                      <>
                        <span>Show Less</span>
                        <ChevronUp size={13} />
                      </>
                    ) : (
                      <>
                        <span>View All</span>
                        <ChevronDown size={13} />
                      </>
                    )}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {visibleVideos.map((vid, idx) => (
                  <VideoGridItem
                    key={vid.id}
                    item={vid}
                    unlocked={idx % 2 === 0}
                    onClick={() => idx % 2 === 0 && navigate(`/video/${getCleanId(vid.id)}?collectionId=${item.id}`)}
                  />
                ))}
              </div>
            </div>
          )}

          {shorts.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-300 uppercase tracking-wider tabular-nums">
                  <Smartphone size={14} className="text-[#fb8a55]" />
                  <span>{shorts.length} Shorts</span>
                </div>
                {shorts.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setShortsExpanded(!shortsExpanded)}
                    className="px-3 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs font-bold text-gray-200 flex items-center gap-1 transition-colors whitespace-nowrap"
                  >
                    {shortsExpanded ? (
                      <>
                        <span>Show Less</span>
                        <ChevronUp size={13} />
                      </>
                    ) : (
                      <>
                        <span>View All</span>
                        <ChevronDown size={13} />
                      </>
                    )}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {visibleShorts.map((vid, idx) => (
                  <ShortGridItem
                    key={vid.id}
                    item={vid}
                    unlocked={idx % 2 === 0}
                    onClick={() => idx % 2 === 0 && navigate(`/video/${getCleanId(vid.id)}?collectionId=${item.id}`)}
                  />
                ))}
              </div>
            </div>
          )}

          {photos.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-300 uppercase tracking-wider tabular-nums">
                  <ImageIcon size={14} className="text-[#fb8a55]" />
                  <span>{photos.length} Photos</span>
                </div>
                {photos.length > 5 && (
                  <button
                    type="button"
                    onClick={() => setPhotosExpanded(!photosExpanded)}
                    className="px-3 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs font-bold text-gray-200 flex items-center gap-1 transition-colors whitespace-nowrap"
                  >
                    {photosExpanded ? (
                      <>
                        <span>Show Less</span>
                        <ChevronUp size={13} />
                      </>
                    ) : (
                      <>
                        <span>View All</span>
                        <ChevronDown size={13} />
                      </>
                    )}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {visiblePhotos.map((photo, idx) => (
                  <PhotoGridItem
                    key={photo.id}
                    item={photo}
                    unlocked={idx % 2 === 0}
                    onClick={() => idx % 2 === 0 && navigate(`/photo/${getCleanId(photo.id)}?collectionId=${item.id}`)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-[#1a1e28] rounded-2xl p-6">
          <DiscussionSection title="Reviews & Questions" />
        </div>

        <ExploreMore
          items={exploreItems}
          loading={exploreLoading}
          onTip={() => {}}
          onItemClick={() => {}}
          label="Explore Content"
        />
      </div>
    </div>
  );
}
