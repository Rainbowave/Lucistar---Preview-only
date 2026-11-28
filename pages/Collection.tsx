import React, { useState, useEffect, useMemo } from 'react';
import {
  ShoppingCart,
  Loader2,
  Package,
  ShoppingBag,
  LayoutGrid,
  Columns3,
  Download,
  ArrowUpRight,
  Sparkles,
  Check,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { CartDrawer, type CartItem } from '../components/cart/CartDrawer';
import { authService } from '../services/authService';
import { db } from '../services/db';
import { MasonryGrid } from '../components/MasonryGrid';
import { ContentHeader } from '../components/ContentHeader';
import { SHATTER_IMAGES, getShatterAvatar, resolveSafeMediaUrl } from '../utils/shatterMedia';
import { filterByMultiTagsAndQuery, toggleTagSelection } from '../utils/tagFilter';

export { LUCISTYLE_UTILITIES, type LuciStyleUtility } from './LuciStyle';

interface CollectionItem {
  id: number | string;
  name: string;
  price: string;
  category: string;
  tags?: string[];
  image: string;
  creator: string;
  avatar: string;
  isPromoted?: boolean;
  type?: 'PRODUCT' | 'AD' | 'COLLECTION';
  link?: string;
  isAdult?: boolean;
}

const COLLECTION_FILTERS = [
  'All',
  'Assets',
  'Merch',
  'Tools',
  'Art',
  'Music',
  '3D Models',
  'Software',
  'Services',
  'Presets',
  'Tutorials',
  'Statics',
];

const CURATED_SECTIONS = [
  {
    id: 'Assets',
    title: '3D Models & Assets',
    subtitle: 'OBJ / FBX kits · 140+ packs',
    image: SHATTER_IMAGES.collectible,
  },
  {
    id: 'Merch',
    title: 'Creator Merch Drops',
    subtitle: 'Heavyweight apparel · Studio runs',
    image: SHATTER_IMAGES.portrait,
  },
  {
    id: 'Presets',
    title: 'Shaders & Presets',
    subtitle: 'GLSL · LUTs · Neon lighting rigs',
    image: SHATTER_IMAGES.crystal,
  },
  {
    id: 'Music',
    title: 'Audio & Synth Stems',
    subtitle: '24-bit WAV · Stream-safe stems',
    image: SHATTER_IMAGES.music,
  },
];

const DOWNLOADABLE_VAULT_ITEMS = [
  {
    id: 'dl-relic-pack',
    title: 'Cyber Relic Asset Pack v2',
    size: '142 MB',
    type: '.ZIP · 3D OBJ/FBX',
    date: 'Updated 2d ago',
    image: SHATTER_IMAGES.collectible,
  },
  {
    id: 'dl-neon-shader',
    title: 'Neon Prism Shader Presets',
    size: '28 MB',
    type: '.JSON · GLSL',
    date: 'Updated 5d ago',
    image: SHATTER_IMAGES.crystal,
  },
  {
    id: 'dl-audio-vault',
    title: 'Intimacy Circle Audio Vault',
    size: '310 MB',
    type: '.WAV · Lossless',
    date: 'Updated 1w ago',
    image: SHATTER_IMAGES.music,
  },
];

export default function Collection() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');

  useEffect(() => {
    if (tabParam === 'lucistyle') navigate('/lucistyle', { replace: true });
    else if (tabParam === 'commissions') navigate('/commissions', { replace: true });
  }, [tabParam, navigate]);

  const currentUser = authService.getCurrentUser();
  const isAdultMode = currentUser?.contentPreference === 'adult';
  const userPoints = currentUser?.coins || 1250;

  const [rawCollections, setRawCollections] = useState<CollectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [lastAddedItem, setLastAddedItem] = useState<Omit<CartItem, 'quantity'> | null>(null);
  const [addedFeedbackId, setAddedFeedbackId] = useState<string | number | null>(null);
  const [activeFilter, setActiveFilter] = useState('All');
  const [includedTags, setIncludedTags] = useState<string[]>([]);
  const [excludedTags, setExcludedTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [layoutMode, setLayoutMode] = useState<'grid' | 'masonry'>('grid');

  useEffect(() => {
    const fetchInitial = async () => {
      setLoading(true);
      try {
        const productData = await api.get<any[]>('/products');

        const formatted: CollectionItem[] = [];
        const sourceData =
          productData && productData.length > 0
            ? [...productData, ...productData]
            : Array.from({ length: 24 });

        sourceData.forEach((p: any, i: number) => {
          const cat = ['Assets', 'Merch', 'Tools', 'Art', 'Music', 'Presets'][i % 6];
          formatted.push({
            id: p?.id ? `${p.id}_${i}` : `relic_${i + 1}`,
            name: p?.title || `Shatter Relic #${i + 1}`,
            price: p?.price || `${35 + (i % 6) * 15}.00`,
            category: cat,
            tags: [cat, i % 2 === 0 ? 'Limited' : 'Creator Drop'],
            image: resolveSafeMediaUrl(p?.thumbnailUrl, i),
            creator: p?.userId ? `Creator_${p.userId}` : ['Sarah_Noir', 'VoltCraft', 'KiraStudio', 'Elena_Beats'][i % 4],
            avatar: getShatterAvatar(i),
            isPromoted: i % 10 === 0,
            type: 'COLLECTION',
            isAdult: isAdultMode,
          });
        });

        const injectedCollection = await db.injectContent(formatted, 'collection');
        setRawCollections(injectedCollection);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchInitial();
  }, [isAdultMode]);

  const handleToggleInclude = (tagId: string) => {
    const { nextList, nextOther } = toggleTagSelection(includedTags, excludedTags, tagId);
    setIncludedTags(nextList);
    setExcludedTags(nextOther);
    setActiveFilter(nextList.length === 0 && nextOther.length === 0 ? 'All' : tagId);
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

  const handleQuickAddToCart = (item: { id: number | string; name: string; price: string | number; image: string; variant?: string }) => {
    const numericPrice = typeof item.price === 'number' ? item.price : parseFloat(String(item.price).replace(/[^0-9.]/g, '')) || 45;
    setLastAddedItem({
      id: `${item.id}-${Date.now()}`,
      name: item.name,
      price: numericPrice,
      image: item.image,
      variant: item.variant || 'Standard Release',
    });
    setAddedFeedbackId(item.id);
    setTimeout(() => setAddedFeedbackId(null), 1500);
    setIsCartOpen(true);
  };

  const collections = useMemo(() => {
    return filterByMultiTagsAndQuery(rawCollections, includedTags, excludedTags, searchQuery);
  }, [rawCollections, includedTags, excludedTags, searchQuery]);

  const catalogProducts = useMemo(() => {
    return collections.filter((item) => item && item.type !== 'AD');
  }, [collections]);

  const featuredBundle = useMemo(() => {
    return (
      catalogProducts[0] || {
        id: 'featured-bundle',
        name: 'Obsidian Atelier Full Studio Kit',
        price: '120.00',
        category: 'Assets',
        image: SHATTER_IMAGES.studio,
        creator: 'Sarah_Noir',
      }
    );
  }, [catalogProducts]);

  const activeTagsList = useMemo(
    () => COLLECTION_FILTERS.map((f, idx) => ({ id: f, label: f, count: ((idx + 1) * 26).toString() })),
    []
  );

  return (
    <div className="flex flex-col min-h-screen bg-[#121316] border-x border-white/5">
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        incomingItem={lastAddedItem}
      />

      <div className="flex-1 min-w-0 flex flex-col relative">
        <ContentHeader
          title="Collection"
          icon={ShoppingCart}
          stats={[
            { label: 'My Library', value: '42' },
            { label: 'Points', value: `${userPoints.toLocaleString()}` },
          ]}
          userStats={[{ label: 'My LSC', value: '25K', color: 'text-yellow-500' }]}
          tags={activeTagsList}
          activeTag={activeFilter}
          includedTags={includedTags}
          excludedTags={excludedTags}
          onTagClick={(tag) => (tag === 'All' ? handleClearTags() : handleToggleInclude(tag))}
          onToggleIncludeTag={handleToggleInclude}
          onToggleExcludeTag={handleToggleExclude}
          onClearTags={handleClearTags}
          onAddTag={() => {}}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onCreateClick={() => {}}
          createLabel="Marketplace"
          bgImage={SHATTER_IMAGES.collectible}
          heroHeight="h-[240px]"
          rightContent={
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-3 bg-black/60 backdrop-blur-md border border-white/10 p-2 rounded-[5px]">
                <div className="text-center px-2">
                  <div className="text-xs font-black tracking-tighter text-white tabular-nums">42</div>
                  <div className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">Library</div>
                </div>
                <div className="text-center px-2 border-l border-white/10">
                  <div className="text-xs font-black tracking-tighter text-white tabular-nums">
                    {userPoints.toLocaleString()}
                  </div>
                  <div className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">Points</div>
                </div>
                <div className="text-center px-2 border-l border-white/10">
                  <div className="text-xs font-black tracking-tighter text-yellow-500 tabular-nums">25K</div>
                  <div className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">LSC</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="bg-[#fb8a55] hover:bg-[#ffa57a] text-black font-black px-3.5 py-2 rounded-[5px] text-[10px] uppercase tracking-widest shadow-xl transition-all flex items-center gap-1.5 cursor-pointer"
                title="Open Cart"
              >
                <ShoppingCart size={13} /> Cart
              </button>
            </div>
          }
        />

        <div className="p-4 md:p-6 pb-24 space-y-8 max-w-7xl mx-auto w-full">
          {/* Section 1: Visual Collection Department Strip */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-gray-300">
                Browse Collection Sections
              </h2>
              {includedTags.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearTags}
                  className="text-[11px] font-black uppercase tracking-wider text-[#fb8a55] hover:underline cursor-pointer"
                >
                  Reset Filter
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {CURATED_SECTIONS.map((sec) => {
                const isSelected = includedTags.includes(sec.id);
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      if (isSelected) handleClearTags();
                      else {
                        setExcludedTags([]);
                        setIncludedTags([sec.id]);
                        setActiveFilter(sec.id);
                      }
                    }}
                    className={`group relative h-32 rounded-[6px] overflow-hidden border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#fb8a55] ring-1 ring-[#fb8a55]/50'
                        : 'border-white/10 hover:border-[#fb8a55]/50'
                    }`}
                  >
                    <img
                      src={sec.image}
                      alt={sec.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/15 p-3.5 flex flex-col justify-end">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#fb8a55]">
                        {sec.id}
                      </span>
                      <h3 className="text-sm font-black text-white leading-tight mt-0.5">
                        {sec.title}
                      </h3>
                      <p className="text-[11px] text-gray-300 mt-0.5">{sec.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 2: Featured Editorial Split Banner */}
          <section className="grid grid-cols-1 lg:grid-cols-12 rounded-[6px] overflow-hidden border border-white/10 bg-[#17191d]">
            <div className="lg:col-span-7 relative min-h-[220px] sm:min-h-[260px] bg-[#121316] overflow-hidden">
              <img
                src={SHATTER_IMAGES.studio}
                alt={featuredBundle.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#17191d]/80 hidden lg:block" />
            </div>

            <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#fb8a55]">
                  <Sparkles size={13} /> Featured Storefront Release
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug">
                  {featuredBundle.name}
                </h2>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Curated creator relic collection featuring layered source files, high-resolution renders, and commercial license keys.
                </p>
                <div className="flex items-center gap-2 text-xs text-gray-400 font-semibold pt-1">
                  <span>By {featuredBundle.creator}</span>
                  <span>·</span>
                  <span>{featuredBundle.category}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block">
                    Release Price
                  </span>
                  <span className="text-2xl font-black text-white tabular-nums">
                    ${featuredBundle.price}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/collection/view/${featuredBundle.id}`)}
                    className="px-3.5 py-2.5 rounded-[5px] bg-white/5 hover:bg-white/10 border border-white/15 text-white text-[11px] font-black uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>Inspect</span>
                    <ArrowUpRight size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleQuickAddToCart({
                        id: featuredBundle.id,
                        name: featuredBundle.name,
                        price: featuredBundle.price,
                        image: SHATTER_IMAGES.studio,
                        variant: featuredBundle.category,
                      })
                    }
                    className="px-4 py-2.5 rounded-[5px] bg-[#fb8a55] hover:bg-[#ffa57a] text-black text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ShoppingBag size={13} /> Add to Cart
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Downloadables & Previous Purchases with Section Images */}
          <section className="w-full bg-[#17191d] border border-white/10 rounded-[6px] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Package size={18} className="text-[#fb8a55]" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  Downloadables &amp; Previous Purchases
                </h3>
              </div>
              <button
                type="button"
                onClick={() => navigate('/downloads')}
                className="text-[10px] font-black text-[#fb8a55] uppercase tracking-widest hover:underline cursor-pointer"
              >
                Open Full Vault →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {DOWNLOADABLE_VAULT_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#121316] border border-white/10 rounded-[6px] p-3 flex items-center gap-3 hover:border-[#fb8a55]/50 transition-all"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-[4px] object-cover border border-white/10 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-black text-white truncate">{item.title}</h4>
                    <p className="text-[11px] text-gray-400 font-semibold mt-0.5 tabular-nums">
                      {item.type} · {item.size}
                    </p>
                    <span className="text-[10px] text-emerald-400 font-bold block mt-0.5">
                      {item.date}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/downloads')}
                    className="p-2.5 bg-[#fb8a55] text-black rounded-[5px] hover:bg-[#ffa57a] transition-all shrink-0 cursor-pointer"
                    title={`Download ${item.title}`}
                  >
                    <Download size={14} />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Section 4: Store Catalog with Structured Uniform Grid or Masonry Toggle */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <h3 className="text-base font-black uppercase tracking-tight text-white">
                  {activeFilter === 'All' ? 'All Storefront Drops' : `${activeFilter} Releases`}
                </h3>
                <p className="text-xs text-gray-400 tabular-nums">
                  {catalogProducts.length} items ready for instant delivery
                </p>
              </div>

              <div className="flex items-center gap-1 bg-[#17191d] border border-white/10 rounded-[5px] p-1">
                <button
                  type="button"
                  onClick={() => setLayoutMode('grid')}
                  className={`px-3 py-1.5 rounded-[4px] text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
                    layoutMode === 'grid'
                      ? 'bg-[#fb8a55] text-black'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <LayoutGrid size={13} /> Grid
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutMode('masonry')}
                  className={`px-3 py-1.5 rounded-[4px] text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
                    layoutMode === 'masonry'
                      ? 'bg-[#fb8a55] text-black'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Columns3 size={13} /> Masonry
                </button>
              </div>
            </div>

            {loading ? (
              <div className="py-20 flex justify-center">
                <Loader2 className="animate-spin text-[#fb8a55]" size={36} />
              </div>
            ) : catalogProducts.length === 0 ? (
              <div className="py-20 text-center opacity-50 text-xs font-black uppercase tracking-widest text-gray-400 flex flex-col items-center gap-4">
                <Package size={44} />
                No items found in {activeFilter}.
              </div>
            ) : layoutMode === 'masonry' ? (
              <MasonryGrid
                items={collections}
                onAddToCart={(item) => handleQuickAddToCart(item)}
                onTip={() => {}}
                onCommentClick={() => {}}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {catalogProducts.map((item) => {
                  const justAdded = addedFeedbackId === item.id;
                  return (
                    <article
                      key={item.id}
                      onClick={() => navigate(`/collection/view/${item.id}`)}
                      className="group bg-[#17191d] border border-white/10 hover:border-[#fb8a55]/60 rounded-[6px] overflow-hidden flex flex-col transition-all cursor-pointer"
                    >
                      <div className="relative aspect-[4/3] w-full bg-[#121316] overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-3">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleQuickAddToCart({
                                id: item.id,
                                name: item.name,
                                price: item.price,
                                image: item.image,
                                variant: item.category,
                              });
                            }}
                            className="px-3 py-1.5 rounded-[5px] bg-[#fb8a55] hover:bg-[#ffa57a] text-black text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-lg cursor-pointer"
                          >
                            {justAdded ? <Check size={12} /> : <ShoppingBag size={12} />}
                            {justAdded ? 'Added' : 'Add to Cart'}
                          </button>
                        </div>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-gray-400 mb-1">
                            <span className="truncate">{item.creator}</span>
                            <span className="text-[#fb8a55] shrink-0">{item.category}</span>
                          </div>
                          <h4 className="text-sm font-black text-white leading-snug line-clamp-1">
                            {item.name}
                          </h4>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {(item.tags || [item.category]).slice(0, 2).map((tag, tIdx) => (
                              <span
                                key={tIdx}
                                className="text-[10px] font-bold text-gray-300 bg-white/5 px-2 py-0.5 rounded-[4px]"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-white/10">
                          <span className="text-base font-black text-white tabular-nums">
                            ${item.price}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleQuickAddToCart({
                                id: item.id,
                                name: item.name,
                                price: item.price,
                                image: item.image,
                                variant: item.category,
                              });
                            }}
                            className="text-[11px] font-black uppercase tracking-wider text-gray-300 hover:text-[#fb8a55] flex items-center gap-1 cursor-pointer"
                          >
                            <ShoppingBag size={13} /> Quick Add
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}