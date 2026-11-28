import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Palette,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Star,
  MessageSquare,
  RotateCcw,
  CheckCircle2,
  ClipboardList,
  Package,
  ArrowUpRight,
  Upload,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  commissionsService,
  Commission,
  CommissionOrder,
} from '../services/commissionsService';
import { CommissionCard } from '../components/commissions/CommissionCard';
import { ContentHeader } from '../components/ContentHeader';
import { SHATTER_IMAGES } from '../utils/shatterMedia';
import { filterByMultiTagsAndQuery, toggleTagSelection } from '../utils/tagFilter';

const COMMISSION_CATEGORIES = [
  'All',
  'Digital Art',
  '3D Modeling',
  'Video Editing',
  'Writing',
  'Music',
  'Voice Acting',
  'Programming',
];

type OrderSubTab = 'active' | 'previous' | 'reorder';

export default function Commissions() {
  const { tab } = useParams<{ tab: string }>();
  const navigate = useNavigate();
  const normalizedTab = tab === 'orders' || tab === 'my-orders' ? 'orders' : 'explore';

  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [orders, setOrders] = useState<CommissionOrder[]>(() => commissionsService.getOrders());
  const [orderCategory, setOrderCategory] = useState<OrderSubTab>('active');
  const [activeFilter, setActiveFilter] = useState('All');
  const [includedTags, setIncludedTags] = useState<string[]>([]);
  const [excludedTags, setExcludedTags] = useState<string[]>([]);
  const [coverIndex, setCoverIndex] = useState(0);
  const [isBannerHovered, setIsBannerHovered] = useState(false);

  useEffect(() => {
    const loadCommissions = async () => {
      setLoading(true);
      try {
        const results = searchQuery
          ? await commissionsService.searchCommissions(searchQuery)
          : await commissionsService.getCommissions();
        setCommissions(results);
      } catch (error) {
        console.error('Failed to load commissions:', error);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(loadCommissions, 220);
    return () => clearTimeout(debounce);
  }, [searchQuery]);

  useEffect(() => {
    setOrders(commissionsService.getOrders());
  }, [normalizedTab]);

  const carouselSlides = useMemo(() => {
    if (commissions.length > 0) return commissions;
    return [];
  }, [commissions]);

  useEffect(() => {
    if (carouselSlides.length <= 1 || isBannerHovered) return;
    const interval = setInterval(() => {
      setCoverIndex((prev) => (prev + 1) % carouselSlides.length);
    }, 4800);
    return () => clearInterval(interval);
  }, [carouselSlides.length, isBannerHovered]);

  const activeSlide = carouselSlides[coverIndex % Math.max(1, carouselSlides.length)];

  const handleTabChange = (newTab: 'explore' | 'orders') => {
    navigate(newTab === 'orders' ? '/commissions/orders' : '/commissions/explore');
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

  const [personaToast, setPersonaToast] = useState<string | null>(null);

  const openChatOrderFlow = (orderPayload: {
    orderId?: string;
    commissionId: number;
    title: string;
    artist: { username: string; avatar: string };
    packageTier: 'Basic' | 'Standard' | 'Premium';
    price: number;
    deliveryTime: string;
    image: string;
    requirements: string[];
    isReorder?: boolean;
    provideAsPersona?: boolean;
  }) => {
    navigate(`/chat?commissionId=${orderPayload.commissionId}`, {
      state: {
        commissionOrder: orderPayload,
      },
    });
  };

  const handleUploadDeliverable = (orderId: string, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const updated = commissionsService.addOrderDeliverable(orderId, {
        name: file.name,
        previewUrl: dataUrl,
      });
      setOrders(updated);
      setPersonaToast(`Uploaded "${file.name}" to order ${orderId}.`);
      setTimeout(() => setPersonaToast(null), 3000);
    };
    reader.readAsDataURL(file);
  };

  const handleApplyPersona = (orderId: string, title: string) => {
    const res = commissionsService.applyOrderAsPersona(orderId);
    setOrders(res.orders);
    setPersonaToast(`"${title}" is now your Active Persona!`);
    setTimeout(() => setPersonaToast(null), 3500);
  };

  const filteredCommissions = useMemo(() => {
    return filterByMultiTagsAndQuery(commissions, includedTags, excludedTags);
  }, [commissions, includedTags, excludedTags]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesCat =
        orderCategory === 'active'
          ? order.status === 'active'
          : orderCategory === 'previous'
            ? order.status === 'previous'
            : order.canReorder;
      const matchesSearch =
        !q ||
        order.title.toLowerCase().includes(q) ||
        order.artist.username.toLowerCase().includes(q) ||
        order.orderId.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [orders, orderCategory, searchQuery]);

  const orderCounts = useMemo(
    () => ({
      active: orders.filter((o) => o.status === 'active').length,
      previous: orders.filter((o) => o.status === 'previous').length,
      reorder: orders.filter((o) => o.canReorder).length,
    }),
    [orders]
  );

  const carouselHero = (
    <div
      onMouseEnter={() => setIsBannerHovered(true)}
      onMouseLeave={() => setIsBannerHovered(false)}
      className="relative h-[280px] sm:h-[310px] w-full overflow-hidden rounded-[6px] bg-[#1a1e28]"
    >
      {/* Background Cover Carousel Layer */}
      {carouselSlides.length > 0 ? (
        carouselSlides.map((slide, idx) => (
          <img
            key={slide.id}
            src={slide.image}
            alt={slide.title}
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
              idx === coverIndex % carouselSlides.length
                ? 'opacity-45 scale-100'
                : 'opacity-0 scale-105 pointer-events-none'
            }`}
          />
        ))
      ) : (
        <img
          src={SHATTER_IMAGES.studio}
          alt="Commissions Banner"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
      )}

      {/* Architectural Dark Charcoal Gradient Scrims */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#151820]/95 via-[#151820]/75 to-[#151820]/55" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#151820] via-transparent to-black/40" />

      {/* Carousel Content Overlay */}
      <div className="relative z-10 h-full p-5 md:p-7 flex flex-col justify-between">
        {/* Top Row: Section Heading + Carousel Navigation Controls */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[6px] bg-[#fb8a55]/15 text-[#fb8a55] flex items-center justify-center shrink-0">
              <Palette size={20} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-none uppercase">
                Commissions
              </h1>
              <p className="text-[11px] font-bold text-gray-300 uppercase tracking-widest mt-1">
                Verified Creator Services · Direct Chat Order Approval
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-3 bg-[#1a1e28]/85 px-3 py-1.5 rounded-[5px] mr-1">
              <span className="text-[10px] font-black text-gray-300 uppercase tracking-wider tabular-nums">
                Active: <strong className="text-white">{orderCounts.active}</strong>
              </span>
              <span className="text-white/20">·</span>
              <span className="text-[10px] font-black text-gray-300 uppercase tracking-wider tabular-nums">
                Completed: <strong className="text-[#fb8a55]">{orderCounts.previous}</strong>
              </span>
            </div>

            {carouselSlides.length > 1 && (
              <div className="flex items-center gap-1 bg-[#1a1e28]/90 rounded-[5px] p-1">
                <button
                  type="button"
                  onClick={() =>
                    setCoverIndex((prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length)
                  }
                  className="p-1.5 rounded-[4px] text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Previous cover preview"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="px-2 text-[10px] font-black text-gray-300 tabular-nums">
                  {(coverIndex % carouselSlides.length) + 1}/{carouselSlides.length}
                </span>
                <button
                  type="button"
                  onClick={() => setCoverIndex((prev) => (prev + 1) % carouselSlides.length)}
                  className="p-1.5 rounded-[4px] text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Next cover preview"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Spotlight Preview for Current Carousel Cover */}
        {activeSlide && (
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-16 h-12 sm:w-20 sm:h-14 rounded-[5px] overflow-hidden shrink-0 shadow-lg bg-[#232836]">
                <img
                  src={activeSlide.image}
                  alt={activeSlide.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#fb8a55]">
                  <span>Featured Cover Preview</span>
                  <span className="text-white/30">·</span>
                  <span className="text-gray-300">{activeSlide.category}</span>
                </div>
                <h2 className="text-base sm:text-lg font-black text-white truncate mt-0.5">
                  {activeSlide.title}
                </h2>
                <div className="flex items-center gap-3 text-[11px] font-semibold text-gray-300 mt-0.5 tabular-nums">
                  <span>{activeSlide.artist.username}</span>
                  <span className="text-white/25">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Star size={11} className="text-yellow-400 fill-yellow-400" /> {activeSlide.rating}
                  </span>
                  <span className="text-white/25">·</span>
                  <span className="text-white font-black">${activeSlide.price}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => navigate(`/commission/${activeSlide.id}`)}
                className="px-3.5 py-2 rounded-[5px] bg-[#232836] hover:bg-[#2d3345] text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>View Service</span>
                <ArrowUpRight size={13} />
              </button>
              <button
                type="button"
                onClick={() =>
                  openChatOrderFlow({
                    commissionId: activeSlide.id,
                    title: activeSlide.title,
                    artist: activeSlide.artist,
                    packageTier: 'Standard',
                    price: activeSlide.price,
                    deliveryTime: activeSlide.deliveryTime,
                    image: activeSlide.image,
                    requirements: activeSlide.requirements,
                  })
                }
                className="px-4 py-2 rounded-[5px] bg-[#fb8a55] hover:bg-[#ffa57a] text-black text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer shadow-lg shadow-[#fb8a55]/25 whitespace-nowrap"
              >
                <MessageSquare size={13} /> Contact &amp; Accept Order
              </button>
            </div>
          </div>
        )}

        {/* Carousel Slide Bars */}
        {carouselSlides.length > 1 && (
          <div className="flex items-center gap-1.5 pt-2">
            {carouselSlides.map((slide, idx) => {
              const active = idx === coverIndex % carouselSlides.length;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setCoverIndex(idx)}
                  aria-label={`Preview ${slide.title}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    active ? 'flex-[2] bg-[#fb8a55]' : 'flex-1 bg-white/20 hover:bg-white/40'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-[#151820]">
      <div className="flex-1 min-w-0 flex flex-col relative">
        <ContentHeader
          title="Commissions"
          icon={Palette}
          stats={[
            { label: 'Active Services', value: '1.2K' },
            { label: 'Completed', value: '45.8K' },
          ]}
          userStats={[
            { label: 'Orders', value: `${orders.length}` },
            { label: 'Active', value: `${orderCounts.active}`, color: 'text-brand-500' },
          ]}
          tags={COMMISSION_CATEGORIES.map((f, idx) => ({
            id: f,
            label: f,
            count: ((idx + 1) * 24).toString(),
          }))}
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
          createLabel="Post Service"
          bgImage={activeSlide?.image || SHATTER_IMAGES.studio}
          heroContent={carouselHero}
        />

        <div className="p-4 md:p-6 pb-24 space-y-6">
          {/* Primary Navigation Tabs */}
          <nav className="flex items-center gap-6 border-b border-white/10">
            <button
              type="button"
              onClick={() => handleTabChange('explore')}
              className={`pb-3.5 text-xs sm:text-sm font-black uppercase tracking-widest transition-all relative cursor-pointer ${
                normalizedTab === 'explore' ? 'text-[#fb8a55]' : 'text-gray-400 hover:text-white'
              }`}
            >
              Explore Services
              {normalizedTab === 'explore' && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#fb8a55]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('orders')}
              className={`pb-3.5 text-xs sm:text-sm font-black uppercase tracking-widest transition-all relative flex items-center gap-2 cursor-pointer ${
                normalizedTab === 'orders' ? 'text-[#fb8a55]' : 'text-gray-400 hover:text-white'
              }`}
            >
              <span>Orders</span>
              <span className="px-1.5 py-0.5 rounded-[3px] bg-white/10 text-[10px] font-black text-white tabular-nums">
                {orders.length}
              </span>
              {normalizedTab === 'orders' && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#fb8a55]" />
              )}
            </button>
          </nav>

          {normalizedTab === 'explore' ? (
            <>
              {loading ? (
                <div className="flex justify-center py-20">
                  <Loader2 size={44} className="text-[#fb8a55] animate-spin" />
                </div>
              ) : filteredCommissions.length > 0 ? (
                <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
                  {filteredCommissions.map((commission) => (
                    <div key={commission.id} className="break-inside-avoid mb-4 block w-full">
                      <CommissionCard commission={commission} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center opacity-50">
                  <Palette className="mx-auto mb-4 text-gray-500" size={44} />
                  <p className="text-xs font-black uppercase tracking-widest text-gray-400">
                    No commissions matched your filters.
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-6">
              {personaToast && (
                <div className="px-4 py-2.5 rounded-[5px] bg-emerald-500/15 text-emerald-300 text-xs font-bold flex items-center justify-between gap-2">
                  <span>{personaToast}</span>
                  <button type="button" onClick={() => setPersonaToast(null)} className="text-emerald-300 hover:text-white cursor-pointer">Dismiss</button>
                </div>
              )}

              {/* Orders Sub-Categorization: Active · Previous · Reorder */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1a1e28] rounded-[6px] p-3">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: 'active', label: 'Active', count: orderCounts.active },
                      { id: 'previous', label: 'Previous', count: orderCounts.previous },
                      { id: 'reorder', label: 'Reorder', count: orderCounts.reorder },
                    ] as Array<{ id: OrderSubTab; label: string; count: number }>
                  ).map((item) => {
                    const selected = orderCategory === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setOrderCategory(item.id)}
                        className={`px-4 py-2 rounded-[5px] text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#fb8a55] text-black'
                            : 'bg-[#232836] text-gray-300 hover:bg-[#2d3345] hover:text-white'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span
                          className={`text-[10px] tabular-nums font-black ${
                            selected ? 'text-black/80' : 'text-[#fb8a55]'
                          }`}
                        >
                          {item.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-bold text-gray-400">
                  Upload sent deliverables or apply commissioned works directly as your Persona
                </span>
              </div>

              {filteredOrders.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {filteredOrders.map((order) => (
                    <div
                      key={order.orderId}
                      className="bg-[#1a1e28] hover:bg-[#1f2431] rounded-[6px] overflow-hidden flex flex-col sm:flex-row transition-colors"
                    >
                      <div className="sm:w-44 h-40 sm:h-auto shrink-0 bg-[#232836] relative overflow-hidden">
                        <img
                          src={order.sentContent?.[0]?.previewUrl || order.coverImage}
                          alt={order.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-[4px] bg-black/75 text-[10px] font-black text-white tabular-nums">
                          {order.orderId}
                        </div>
                        {order.provideAsPersona && (
                          <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-[4px] bg-pink-500/85 text-[9px] font-black uppercase tracking-wider text-white">
                            Persona Ready
                          </div>
                        )}
                      </div>

                      <div className="flex-1 p-4 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span
                              className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-[4px] ${
                                order.status === 'active'
                                  ? 'bg-[#fb8a55]/15 text-[#fb8a55]'
                                  : 'bg-emerald-500/15 text-emerald-300'
                              }`}
                            >
                              {order.stageLabel}
                            </span>
                            <span className="text-[11px] font-bold text-gray-400 tabular-nums">
                              {order.orderDate}
                            </span>
                          </div>

                          <h3 className="text-sm font-black text-white leading-snug">
                            {order.title}
                          </h3>

                          <div className="flex items-center gap-2 mt-2">
                            <img
                              src={order.artist.avatar}
                              alt={order.artist.username}
                              referrerPolicy="no-referrer"
                              className="w-5 h-5 rounded-[4px] object-cover"
                            />
                            <span className="text-xs font-bold text-gray-300">
                              {order.artist.username}
                            </span>
                            <span className="text-white/25">·</span>
                            <span className="text-[11px] font-bold text-gray-400">
                              {order.packageTier}
                            </span>
                            <span className="text-white/25">·</span>
                            <span className="text-xs font-black text-white tabular-nums">
                              ${order.price}
                            </span>
                          </div>

                          <div className="mt-3 p-2.5 rounded-[5px] bg-[#232836]">
                            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-gray-300 mb-1">
                              <ClipboardList size={12} className="text-[#fb8a55]" />
                              Artist Requirements ({order.requirements.length})
                            </div>
                            <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">
                              {order.requirements.join(' · ')}
                            </p>
                          </div>

                          {order.sentContent && order.sentContent.length > 0 && (
                            <div className="mt-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
                              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 shrink-0">
                                Sent ({order.sentContent.length}):
                              </span>
                              {order.sentContent.map((item) => (
                                <img
                                  key={item.id}
                                  src={item.previewUrl}
                                  alt={item.name}
                                  title={`${item.name} (${item.uploadedAt})`}
                                  className="w-9 h-9 rounded-[4px] object-cover shrink-0 bg-[#151820]"
                                />
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-3">
                          <span className="inline-flex items-center gap-1 text-[11px] text-gray-400 tabular-nums">
                            <Clock size={12} className="text-[#fb8a55]" /> {order.deliveryTime}
                          </span>

                          <div className="flex flex-wrap items-center gap-2">
                            <label className="px-3 py-1.5 rounded-[5px] bg-[#232836] hover:bg-[#2d3345] text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap">
                              <Upload size={12} className="text-[#fb8a55]" />
                              <span>Upload Sent</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) handleUploadDeliverable(order.orderId, f);
                                  e.target.value = '';
                                }}
                              />
                            </label>

                            <button
                              type="button"
                              onClick={() => handleApplyPersona(order.orderId, order.title)}
                              className={`px-3 py-1.5 rounded-[5px] text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                                order.personaApplied
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-pink-500 hover:bg-pink-400 text-white'
                              }`}
                            >
                              {order.personaApplied ? <UserCheck size={12} /> : <Sparkles size={12} />}
                              <span>{order.personaApplied ? 'Active Persona' : 'Provide as Persona'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                openChatOrderFlow({
                                  orderId: order.orderId,
                                  commissionId: order.commissionId,
                                  title: order.title,
                                  artist: order.artist,
                                  packageTier: order.packageTier,
                                  price: order.price,
                                  deliveryTime: order.deliveryTime,
                                  image: order.coverImage,
                                  requirements: order.requirements,
                                  provideAsPersona: order.provideAsPersona,
                                })
                              }
                              className="px-3 py-1.5 rounded-[5px] bg-[#232836] hover:bg-[#2d3345] text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <MessageSquare size={12} className="text-[#fb8a55]" />
                              {order.acceptedInChat ? 'Open Chat' : 'Accept in Chat'}
                            </button>

                            {order.canReorder && (
                              <button
                                type="button"
                                onClick={() =>
                                  openChatOrderFlow({
                                    commissionId: order.commissionId,
                                    title: order.title,
                                    artist: order.artist,
                                    packageTier: order.packageTier,
                                    price: order.price,
                                    deliveryTime: order.deliveryTime,
                                    image: order.coverImage,
                                    requirements: order.requirements,
                                    isReorder: true,
                                    provideAsPersona: order.provideAsPersona,
                                  })
                                }
                                className="px-3 py-1.5 rounded-[5px] bg-[#fb8a55] hover:bg-[#ffa57a] text-black text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <RotateCcw size={12} /> Reorder
                              </button>
                            )}

                            {order.acceptedInChat && order.status === 'active' && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-400 uppercase">
                                <CheckCircle2 size={12} /> Confirmed
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center bg-[#1a1e28] rounded-[6px]">
                  <Package className="mx-auto mb-3 text-gray-500" size={40} />
                  <p className="text-xs font-black uppercase tracking-widest text-gray-400">
                    No {orderCategory} commission orders found.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
