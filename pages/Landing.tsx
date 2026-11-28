import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  CreditCard,
  Flame,
  Gamepad2,
  Globe,
  Heart,
  Image as ImageIcon,
  Layers,
  Lock,
  type LucideIcon,
  Map,
  Menu,
  Radio,
  RotateCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Shuffle,
  Ticket,
  TrendingUp,
  Trophy,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useSEO } from '../hooks/useSEO';
import { SHATTER_IMAGES, getShatterAvatar } from '../utils/shatterMedia';
import landingHeroCards from '../src/assets/images/landing_hero_cards_1795163474972.jpg';
import landingExploreBox from '../src/assets/images/landing_explore_box_1795163473991.jpg';
import landingTicketsPool from '../src/assets/images/landing_tickets_pool_1795163473454.jpg';
import landingCreatorReach from '../src/assets/images/landing_creator_reach_1795163473813.jpg';
import datingSanctuaryBanner from '../src/assets/images/dating_sanctuary_banner_1795766406199.jpg';
import naughtyRedBanner from '../src/assets/images/naughty_red_banner_1795766405927.jpg';

interface ExploreCategoryItem {
  id: string;
  label: string;
  subtitle: string;
  path: string;
  query: string;
  reachMetric: string;
  poolCount: string;
  icon: LucideIcon;
  image: string;
}

interface TicketTier {
  id: string;
  multiplier: string;
  title: string;
  entryCost: string;
  estReturn: string;
  reachBoost: string;
  visibility: string;
  description: string;
  image: string;
  accent: string;
}

interface PoolActivityItem {
  id: string;
  handle: string;
  format: string;
  payout: string;
  reach: string;
  avatar: string;
}

interface RuleItem {
  number: string;
  title: string;
  summary: string;
  requirement: string;
  vectorType: 'identity' | 'isolation' | 'tickets' | 'moderation';
}

const EXPLORE_CATEGORIES: ExploreCategoryItem[] = [
  {
    id: 'videos',
    label: 'Videos & Shorts',
    subtitle: 'Long-form studio reels and rapid vertical clips',
    path: '/videos',
    query: 'videos',
    reachMetric: '2.4M weekly views',
    poolCount: '340 active pools',
    icon: Video,
    image: SHATTER_IMAGES.gaming,
  },
  {
    id: 'live',
    label: 'Live Streams',
    subtitle: 'Real-time creator rooms with direct tipping',
    path: '/live',
    query: 'live',
    reachMetric: '840K concurrent reach',
    poolCount: '92 live rooms',
    icon: Radio,
    image: SHATTER_IMAGES.music,
  },
  {
    id: 'photos',
    label: 'Photo Sets',
    subtitle: 'Curated editorial galleries and collector drops',
    path: '/photos',
    query: 'photos',
    reachMetric: '1.1M gallery saves',
    poolCount: '215 photo pools',
    icon: ImageIcon,
    image: SHATTER_IMAGES.portrait,
  },
  {
    id: 'comics',
    label: 'Visual Comics',
    subtitle: 'Serialized illustrated stories and chapter issues',
    path: '/comics',
    query: 'comics',
    reachMetric: '490K chapter reads',
    poolCount: '78 series pools',
    icon: BookOpen,
    image: SHATTER_IMAGES.comic,
  },
  {
    id: 'tickets',
    label: 'Ticket Pools',
    subtitle: 'Farmable creator pools with 1x to 25x multipliers',
    path: '/home',
    query: 'tickets',
    reachMetric: '4.2x discovery lift',
    poolCount: '520 open pools',
    icon: Ticket,
    image: landingTicketsPool,
  },
  {
    id: 'collection',
    label: 'Collections',
    subtitle: 'Digital editions, commissions, and merch drops',
    path: '/collection',
    query: 'collection',
    reachMetric: '310K collector views',
    poolCount: '115 drop pools',
    icon: ShoppingBag,
    image: SHATTER_IMAGES.collectible,
  },
  {
    id: 'arcade',
    label: 'Arcade Play',
    subtitle: 'Skill and chance mini-games linked to LSC rewards',
    path: '/arcade',
    query: 'arcade',
    reachMetric: '620K daily sessions',
    poolCount: '15 game modes',
    icon: Gamepad2,
    image: SHATTER_IMAGES.arena,
  },
  {
    id: 'knowledge',
    label: 'Knowledge Book',
    subtitle: 'Creator playbooks, safety guides, and community notes',
    path: '/knowledge-book',
    query: 'knowledge',
    reachMetric: '185K reader reach',
    poolCount: 'Creator guides',
    icon: Layers,
    image: SHATTER_IMAGES.studio,
  },
];

const TICKET_TIERS: TicketTier[] = [
  {
    id: 'free',
    multiplier: 'Free Variety',
    title: '0 LSC Discovery Entry',
    entryCost: '0 LSC',
    estReturn: '25 LSC Pool Share',
    reachBoost: '1.2x Feed Lift',
    visibility: 'Open Feed Placement',
    description: 'Zero-cost entry pool for newcomers to back emerging creators and climb initial discovery rows.',
    image: SHATTER_IMAGES.crystal,
    accent: '#94a3b8',
  },
  {
    id: '1x',
    multiplier: '1x',
    title: 'Standard Creator Ticket',
    entryCost: '25 LSC',
    estReturn: '110 LSC Est.',
    reachBoost: '1.8x Explore Weight',
    visibility: 'Category Stream Priority',
    description: 'Single-ticket backing that validates post quality and feeds direct revenue into the creator pool.',
    image: SHATTER_IMAGES.portrait,
    accent: '#fb8a55',
  },
  {
    id: '5x',
    multiplier: '5x',
    title: 'Momentum Pool Stack',
    entryCost: '125 LSC',
    estReturn: '580 LSC Est.',
    reachBoost: '3.1x Trending Velocity',
    visibility: 'Explore Carousel Eligible',
    description: 'Five stacked pool entries accelerating content from tag feeds onto the main Trending stream.',
    image: landingTicketsPool,
    accent: '#f59e0b',
  },
  {
    id: '10x',
    multiplier: '10x',
    title: 'Creator Surge Tier',
    entryCost: '250 LSC',
    estReturn: '1,240 LSC Est.',
    reachBoost: '4.8x Cross-Tag Reach',
    visibility: 'Featured Strip Priority',
    description: 'High-conviction pool backing linking creator drops with top-of-funnel Explore placements.',
    image: SHATTER_IMAGES.city,
    accent: '#ec4899',
  },
  {
    id: '25x',
    multiplier: '25x',
    title: 'Apex Reach Multiplier',
    entryCost: '625 LSC',
    estReturn: '3,450 LSC Est.',
    reachBoost: '7.5x Network Spotlight',
    visibility: 'Global Explore Spotlight',
    description: 'Maximum multiplier tier built for major live premieres, collector releases, and Intimacy Circle drops.',
    image: landingCreatorReach,
    accent: '#fb923c',
  },
];

const LIVE_POOL_ACTIVITY: PoolActivityItem[] = [
  { id: '1', handle: '@Neon_Rider', format: 'Video Pool · 10x', payout: '+1,240 LSC', reach: '42.8K Reach', avatar: getShatterAvatar('neon_rider') },
  { id: '2', handle: '@Art_Master', format: 'Photo Set · 5x', payout: '+680 LSC', reach: '19.4K Reach', avatar: getShatterAvatar('art_master') },
  { id: '3', handle: '@Velvet_Echo', format: 'Live Room · 25x', payout: '+3,120 LSC', reach: '64.1K Reach', avatar: getShatterAvatar('velvet_echo') },
  { id: '4', handle: '@Ink_Chronicle', format: 'Visual Comic · 5x', payout: '+540 LSC', reach: '15.2K Reach', avatar: getShatterAvatar('ink_chronicle') },
  { id: '5', handle: '@Pixel_Vault', format: 'Collection · Free', payout: '+95 LSC', reach: '8.7K Reach', avatar: getShatterAvatar('pixel_vault') },
  { id: '6', handle: '@Mira_Synth', format: 'Arcade Drop · 10x', payout: '+1,480 LSC', reach: '38.6K Reach', avatar: getShatterAvatar('mira_synth') },
];

const FEATURED_CAROUSEL_ITEMS = [
  {
    id: 'pool-spotlight',
    kicker: 'Ticket Pool Showcase',
    title: 'Multipliers That Convert Directly Into User Reach',
    summary: 'Every ticket committed to a creator pool increases algorithmic visibility in Explore Content while splitting pool returns transparently.',
    metricLabel: 'Pool Distribution',
    metricValue: '90% Creator & Backers · 10% Network',
    route: '/home',
    cta: 'Open Ticket Feed',
    image: landingTicketsPool,
  },
  {
    id: 'explore-spotlight',
    kicker: 'Unified Discovery',
    title: 'Eight Content Formats Indexed Under One Explore Graph',
    summary: 'Navigate seamlessly across Videos, Shorts, Live Streams, Photo Sets, Visual Comics, Collections, Arcade, and Knowledge Book.',
    metricLabel: 'Active Categories',
    metricValue: '8 Formats · Multi-Tag Filtering',
    route: '/search',
    cta: 'Launch Explore Search',
    image: landingExploreBox,
  },
  {
    id: 'reach-spotlight',
    kicker: 'Signal Amplification',
    title: 'Measured Audience Expansion Without Guesswork',
    summary: 'Creator reach grows through verified pool participation, Intimacy Circle sharing, and mode-safe cross-category discovery.',
    metricLabel: 'Audience Modes',
    metricValue: 'Dating & Naughty Isolated Feeds',
    route: '/intimacy',
    cta: 'View Intimacy Circles',
    image: landingCreatorReach,
  },
];

const PLATFORM_RULES: RuleItem[] = [
  {
    number: '01',
    title: 'Biometric Age & Consent',
    summary: 'Every creator publishing monetized media or adult-mode drops completes identity verification prior to payout eligibility.',
    requirement: 'Strict non-consensual content ban · Verified creators only',
    vectorType: 'identity',
  },
  {
    number: '02',
    title: 'Mode Isolation Rules',
    summary: 'Dating and Naughty feeds stay strictly partitioned at the query and notification layer so preferences never bleed across modes.',
    requirement: 'Independent bios, feeds & cross-mode notification locks',
    vectorType: 'isolation',
  },
  {
    number: '03',
    title: 'Defined Ticket Pool Math',
    summary: 'Ticket entry fees, 0 LSC free-variety limits, and estimated return splits remain visible before any user backs a pool.',
    requirement: 'Upfront entry fee disclosure · 0-LSC division guard',
    vectorType: 'tickets',
  },
  {
    number: '04',
    title: 'Community-Led Moderation',
    summary: 'Dedicated category moderators review Videos, Shorts, Comics, Live rooms, and Collections against clear community standards.',
    requirement: 'Role-scoped moderation · Transparent appeal review',
    vectorType: 'moderation',
  },
];

const IDENTITY_VECTORS = [
  {
    label: 'Gay',
    caption: 'Men loving Men',
    colors: ['#078d70', '#26ceaa', '#98e8c1', '#ffffff', '#7bade2', '#5049cc'],
  },
  {
    label: 'Lesbian',
    caption: 'Women loving Women',
    colors: ['#d52d00', '#ff9a56', '#ffffff', '#d362a4', '#a30262'],
  },
  {
    label: 'Bisexual',
    caption: 'Multi-gender attraction',
    colors: ['#d60270', '#d60270', '#9b4f96', '#0038a8', '#0038a8'],
  },
  {
    label: 'Trans',
    caption: 'Authentic identity',
    colors: ['#5bcefa', '#f5a9b8', '#ffffff', '#f5a9b8', '#5bcefa'],
  },
  {
    label: 'Queer',
    caption: 'Undefined & free',
    colors: ['#e40303', '#ff8c00', '#ffed00', '#008026', '#24408e', '#732982'],
  },
];

function RuleVectorGraphic({ type }: { type: RuleItem['vectorType'] }) {
  if (type === 'identity') {
    return (
      <svg viewBox="0 0 64 48" className="w-12 h-9" aria-hidden="true">
        <rect x="4" y="6" width="56" height="36" rx="4" fill="#131722" stroke="#2d3448" strokeWidth="1.5" />
        <circle cx="21" cy="24" r="7" fill="none" stroke="#fb8a55" strokeWidth="1.75" />
        <path d="M35 19h17M35 25h12M35 31h15" stroke="#94a3b8" strokeWidth="1.75" strokeLinecap="round" />
        <path d="M18.5 24l1.8 1.8 3.6-3.6" fill="none" stroke="#fb8a55" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (type === 'isolation') {
    return (
      <svg viewBox="0 0 64 48" className="w-12 h-9" aria-hidden="true">
        <rect x="5" y="8" width="24" height="32" rx="3" fill="#131722" stroke="#2d3448" strokeWidth="1.5" />
        <rect x="35" y="8" width="24" height="32" rx="3" fill="#131722" stroke="#fb8a55" strokeWidth="1.5" />
        <line x1="32" y1="4" x2="32" y2="44" stroke="#475569" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="17" cy="24" r="4" fill="#64748b" />
        <circle cx="47" cy="24" r="4" fill="#fb8a55" />
      </svg>
    );
  }
  if (type === 'tickets') {
    return (
      <svg viewBox="0 0 64 48" className="w-12 h-9" aria-hidden="true">
        <path
          d="M8 12h48v8a4 4 0 0 0 0 8v8H8v-8a4 4 0 0 0 0-8v-8z"
          fill="#131722"
          stroke="#fb8a55"
          strokeWidth="1.5"
        />
        <line x1="24" y1="13" x2="24" y2="35" stroke="#2d3448" strokeWidth="1.5" strokeDasharray="3 3" />
        <path d="M32 28l6-7 5 4 7-9" fill="none" stroke="#e2e8f0" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 48" className="w-12 h-9" aria-hidden="true">
      <path d="M32 6l18 7v11c0 10.5-7.6 16.9-18 20-10.4-3.1-18-9.5-18-20V13l18-7z" fill="#131722" stroke="#2d3448" strokeWidth="1.5" />
      <path d="M25 24l4.5 4.5L39 19" fill="none" stroke="#fb8a55" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ImageWithFallback({
  src,
  alt,
  className,
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#161b28] via-[#10131d] to-[#1e1714] flex flex-col items-center justify-center p-4 text-center ${className || ''}`}
      >
        <Ticket size={24} className="text-[#fb8a55] mb-2" />
        {fallbackTitle && (
          <span className="text-xs font-semibold text-slate-300">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('tickets');
  const [activeTierIndex, setActiveTierIndex] = useState<number>(2);
  const [carouselIndex, setCarouselIndex] = useState<number>(0);
  const [selectedModePreview, setSelectedModePreview] = useState<'dating' | 'naughty'>('dating');
  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [showSitemap, setShowSitemap] = useState(false);

  const structuredData = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'LuciSin',
      url: 'https://lucisin.com',
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://lucisin.com/search?q={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    }),
    []
  );

  useSEO(
    'LuciSin - Explore Content, Ticket Pools & Creator Reach',
    'Discover creators across video, live, photos, comics, and collections. Back Ticket Pools to expand creator reach across Dating and Naughty modes.',
    ['explore content', 'ticket pools', 'creator reach', 'streaming', 'lucisin'],
    landingHeroCards,
    'website',
    structuredData
  );

  const activeCategory = useMemo(
    () => EXPLORE_CATEGORIES.find((c) => c.id === selectedCategoryId) || EXPLORE_CATEGORIES[0],
    [selectedCategoryId]
  );

  const activeTier = TICKET_TIERS[activeTierIndex] || TICKET_TIERS[0];
  const activeFeatured = FEATURED_CAROUSEL_ITEMS[carouselIndex] || FEATURED_CAROUSEL_ITEMS[0];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(`/search?category=${encodeURIComponent(activeCategory.id)}`);
    }
  };

  const handleSpinPool = () => {
    setActiveTierIndex((prev) => (prev + 1) % TICKET_TIERS.length);
  };

  const scrollToSection = (sectionId: string) => {
    setMobileRailOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const sidebarSections = [
    {
      heading: 'Explore Content',
      items: [
        { label: 'Explore Hub', icon: Compass, path: '/search' },
        { label: 'Videos & Shorts', icon: Video, path: '/videos' },
        { label: 'Live Streams', icon: Radio, path: '/live' },
        { label: 'Photo Sets', icon: ImageIcon, path: '/photos' },
        { label: 'Visual Comics', icon: BookOpen, path: '/comics' },
        { label: 'Collections', icon: ShoppingBag, path: '/collection' },
      ],
    },
    {
      heading: 'Tickets & Reach',
      items: [
        { label: 'Ticket Pools', icon: Ticket, path: '/home' },
        { label: 'Arcade Games', icon: Gamepad2, path: '/arcade' },
        { label: 'Random Cam', icon: Shuffle, path: '/random-cam' },
        { label: 'Leaderboard', icon: Trophy, path: '/leaderboard' },
        { label: 'Intimacy Circles', icon: Users, path: '/intimacy' },
      ],
    },
    {
      heading: 'Rules & Help',
      items: [
        { label: 'Platform Rules', icon: ShieldCheck, section: 'platform-rules' },
        { label: 'Help Center', icon: Globe, path: '/support' },
        { label: 'Privacy Policy', icon: Lock, path: '/privacy' },
      ],
    },
  ];

  const sitemapData = [
    {
      title: 'Explore Content',
      links: [
        { label: 'Discover All', path: '/search' },
        { label: 'Videos & Shorts', path: '/videos' },
        { label: 'Live Streams', path: '/live' },
        { label: 'Photo Sets', path: '/photos' },
        { label: 'Visual Comics', path: '/comics' },
      ],
    },
    {
      title: 'Tickets & Economy',
      links: [
        { label: 'Ticket Pool Feed', path: '/home' },
        { label: 'Arcade Games', path: '/arcade' },
        { label: 'Collections', path: '/collection' },
        { label: 'Earnings Pool', path: '/earnings' },
        { label: 'Membership Plans', path: '/subscriptions' },
      ],
    },
    {
      title: 'Community Modes',
      links: [
        { label: 'Dating Sanctuary', path: '/auth' },
        { label: 'Naughty Mode', path: '/auth' },
        { label: 'Intimacy Circles', path: '/intimacy' },
        { label: 'Random Cam', path: '/random-cam' },
        { label: 'Leaderboard', path: '/leaderboard' },
      ],
    },
    {
      title: 'Rules & Support',
      links: [
        { label: 'About LuciSin', path: '/about' },
        { label: 'Platform Rules', path: '/terms' },
        { label: 'Privacy Policy', path: '/privacy' },
        { label: 'Help Center', path: '/support' },
        { label: 'Start Creating', path: '/start-creating' },
      ],
    },
  ];

  return (
    <div
      className="min-h-screen bg-[#0a0c12] text-[#e8eaed] selection:bg-[#fb8a55]/30 selection:text-white"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* Top Bar: Strict 3-Zone Contract */}
      <header className="fixed top-0 left-0 right-0 z-40 h-16 bg-[#0b0e16]/95 backdrop-blur-md border-b border-white/10 px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileRailOpen((prev) => !prev)}
            className="xl:hidden p-2 -ml-2 text-slate-300 hover:text-white rounded-[4px] transition-colors"
            aria-label="Toggle navigation drawer"
          >
            {mobileRailOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            LuciSin
          </a>
        </div>

        {/* Zone 2: 5 single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          <button
            type="button"
            onClick={() => scrollToSection('explore-hub')}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Explore
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('ticket-wheel')}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Ticket Pools
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('user-reach')}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            User Reach
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('platform-rules')}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Rules
          </button>
          <button
            type="button"
            onClick={() => navigate('/auth/login')}
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Sign In
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => navigate('/auth')}
            className="bg-[#fb8a55] hover:bg-[#e57036] text-[#090b10] font-bold text-xs px-4 py-2 rounded-[4px] transition-colors whitespace-nowrap shrink-0"
          >
            Join Now
          </button>
        </div>
      </header>

      {/* Desktop Left Navigation Rail (inspired by video layout) */}
      <aside className="hidden xl:flex flex-col justify-between fixed top-16 bottom-0 left-0 w-60 bg-[#0d1018] border-r border-white/10 z-30 py-5 px-4 overflow-y-auto no-scrollbar">
        <div className="space-y-6">
          {sidebarSections.map((group) => (
            <div key={group.heading}>
              <div className="px-2.5 mb-2 text-[11px] font-semibold text-slate-500 tracking-wide">
                {group.heading}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() =>
                        'section' in item && item.section
                          ? scrollToSection(item.section)
                          : navigate(item.path!)
                      }
                      className="w-full flex items-center gap-3 px-2.5 py-2 rounded-[4px] text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors text-left"
                    >
                      <Icon size={16} className="text-slate-400 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={() => navigate('/auth/login')}
            className="w-full py-2 px-3 rounded-[4px] border border-white/10 text-xs font-semibold text-slate-200 hover:bg-white/5 transition-colors whitespace-nowrap"
          >
            Member Sign In
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileRailOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileRailOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full bg-[#0d1018] border-r border-white/10 p-5 overflow-y-auto flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span
                  className="text-lg font-bold text-white"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  LuciSin
                </span>
                <button
                  type="button"
                  onClick={() => setMobileRailOpen(false)}
                  className="p-2 text-slate-400 hover:text-white"
                  aria-label="Close navigation drawer"
                >
                  <X size={18} />
                </button>
              </div>
              {sidebarSections.map((group) => (
                <div key={group.heading}>
                  <div className="px-2 mb-2 text-[11px] font-semibold text-slate-500">
                    {group.heading}
                  </div>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            setMobileRailOpen(false);
                            if ('section' in item && item.section) {
                              scrollToSection(item.section);
                            } else if (item.path) {
                              navigate(item.path);
                            }
                          }}
                          className="w-full flex items-center gap-3 px-2.5 py-2.5 rounded-[4px] text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors text-left"
                        >
                          <Icon size={16} className="text-slate-400 shrink-0" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-white/10 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileRailOpen(false);
                  navigate('/auth/login');
                }}
                className="flex-1 py-2.5 px-3 rounded-[4px] border border-white/10 text-xs font-semibold text-white"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileRailOpen(false);
                  navigate('/auth');
                }}
                className="flex-1 py-2.5 px-3 rounded-[4px] bg-[#fb8a55] text-[#090b10] text-xs font-bold"
              >
                Join Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Canvas */}
      <main className="pt-16 xl:pl-60">
        {/* 1. HERO STAGE & EXPLORE LAUNCHER (Video 00:05–00:10) */}
        <section id="explore-hub" className="relative overflow-hidden border-b border-white/10">
          <div className="relative max-w-[1200px] mx-auto px-6 py-14 lg:py-20">
            {/* Hero Visual Container */}
            <div className="relative rounded-[6px] border border-white/10 overflow-hidden bg-[#0e121b]">
              <div className="absolute inset-0">
                <ImageWithFallback
                  src={landingHeroCards}
                  alt="LuciSin studio creator passes and translucent content frames"
                  className="w-full h-full object-cover opacity-55"
                  fallbackTitle="LuciSin Studio"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#090b11]/70 via-[#090b11]/80 to-[#090b11]" />
              </div>

              <div className="relative z-10 px-6 py-14 md:px-12 md:py-20 text-center max-w-3xl mx-auto">
                {/* Inline Vector Card & Ticket Emblem */}
                <div className="flex justify-center mb-6">
                  <svg viewBox="0 0 180 56" className="w-40 h-12" aria-hidden="true">
                    <rect x="26" y="10" width="40" height="36" rx="4" transform="rotate(-10 46 28)" fill="#141926" stroke="#334155" strokeWidth="1.5" />
                    <rect x="70" y="6" width="40" height="40" rx="4" fill="#181d2b" stroke="#fb8a55" strokeWidth="1.75" />
                    <rect x="114" y="10" width="40" height="36" rx="4" transform="rotate(10 134 28)" fill="#141926" stroke="#334155" strokeWidth="1.5" />
                    <circle cx="90" cy="26" r="8" fill="none" stroke="#fb8a55" strokeWidth="1.5" />
                    <path d="M87 26h6M90 23v6" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>

                <h1
                  className="font-extrabold text-white tracking-tight leading-[1.08] mb-5 mx-auto max-w-2xl"
                  style={{
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontSize: 'clamp(2.25rem, 4vw, 3.6rem)',
                    textWrap: 'balance',
                  }}
                >
                  Explore Content and Ticket Pools Built for User Reach
                </h1>

                <p className="text-base md:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto mb-8">
                  Discover videos, live rooms, visual comics, and photo collections. Commit creator tickets from 0 LSC free variety up to 25x pools to elevate reach across partitioned feeds.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('/auth')}
                    className="bg-[#fb8a55] hover:bg-[#e57036] text-[#090b10] font-bold text-sm px-6 py-3 rounded-[4px] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    Start Creating Free <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('ticket-wheel')}
                    className="bg-[#141824] hover:bg-[#1b2030] border border-white/15 text-white font-semibold text-sm px-6 py-3 rounded-[4px] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    Preview Ticket Pools
                  </button>
                </div>
              </div>
            </div>

            {/* Video-inspired Inline Search & Explore Category Selector Bar */}
            <div className="mt-6 bg-[#10141e] border border-white/10 rounded-[6px] p-4 md:p-5 space-y-4">
              <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search creators, content formats, tags, or open ticket pools..."
                    className="w-full bg-[#090b11] border border-white/10 rounded-[4px] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#fb8a55]"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-white hover:bg-slate-200 text-[#090b10] font-bold text-xs px-5 py-2.5 rounded-[4px] transition-colors whitespace-nowrap shrink-0"
                >
                  Search Explore
                </button>
              </form>

              {/* Category Format Tabs */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {EXPLORE_CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = cat.id === selectedCategoryId;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategoryId(cat.id)}
                      className={`flex items-center gap-2 px-3.5 py-2 rounded-[4px] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                        isActive
                          ? 'bg-[#fb8a55] text-[#090b10] border-[#fb8a55]'
                          : 'bg-[#0b0e16] text-slate-300 border-white/10 hover:text-white hover:border-white/25'
                      }`}
                    >
                      <Icon size={14} />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Category Live Preview Bar */}
              <div className="pt-3 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-white">{activeCategory.label}</div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span>{activeCategory.subtitle}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-slate-200">{activeCategory.reachMetric}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-[#fb8a55]">{activeCategory.poolCount}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(activeCategory.path)}
                  className="self-start md:self-auto text-xs font-semibold text-white hover:text-[#fb8a55] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  Open {activeCategory.label} <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 2. INTERACTIVE TICKET POOL ARC (Adapted from Video Spin Wheel 00:12–00:15) */}
        <section id="ticket-wheel" className="border-b border-white/10 bg-[#0b0e16]">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2
                className="text-2xl md:text-4xl font-bold text-white tracking-tight mb-3"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", textWrap: 'balance' }}
              >
                Cycle Ticket Pool Tiers and Reach Multipliers
              </h2>
              <p className="text-sm md:text-base text-slate-400">
                Select any multiplier card or spin the arc to inspect entry requirements, estimated pool returns, and discovery lift.
              </p>
            </div>

            {/* 5-Card Radial Arc Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 items-end mb-8">
              {TICKET_TIERS.map((tier, idx) => {
                const isSelected = idx === activeTierIndex;
                const arcOffset =
                  idx === 0 || idx === 4
                    ? 'lg:translate-y-4'
                    : idx === 1 || idx === 3
                    ? 'lg:translate-y-1.5'
                    : 'lg:-translate-y-2';

                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setActiveTierIndex(idx)}
                    className={`group text-left rounded-[6px] border overflow-hidden transition-transform duration-200 ${arcOffset} ${
                      isSelected
                        ? 'bg-[#161b29] border-[#fb8a55] scale-[1.02]'
                        : 'bg-[#10141e] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="aspect-[4/3] relative overflow-hidden bg-[#090b11]">
                      <ImageWithFallback
                        src={tier.image}
                        alt={tier.title}
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                        fallbackTitle={tier.multiplier}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0d1018] via-black/30 to-transparent" />
                      <div
                        className="absolute bottom-2.5 left-3 font-mono text-lg font-bold tabular-nums text-white"
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {tier.multiplier}
                      </div>
                    </div>
                    <div className="p-3.5 space-y-1">
                      <div className="text-xs font-semibold text-white truncate">{tier.title}</div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-400">
                        {tier.entryCost} · {tier.reachBoost}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Pool Breakdown & Spin Action */}
            <div className="bg-[#111521] border border-white/10 rounded-[6px] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-semibold text-[#fb8a55]">{activeTier.multiplier} Pool Tier</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeTier.visibility}</span>
                </div>
                <h3
                  className="text-xl font-bold text-white"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  {activeTier.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">{activeTier.description}</p>
              </div>

              <div className="grid grid-cols-3 gap-6 border-t lg:border-t-0 lg:border-l border-white/10 pt-4 lg:pt-0 lg:pl-6 shrink-0">
                <div>
                  <div className="text-xs text-slate-400 mb-1">Entry Fee</div>
                  <div
                    className="text-base font-bold text-white tabular-nums"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {activeTier.entryCost}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Est. Return</div>
                  <div
                    className="text-base font-bold text-[#fb8a55] tabular-nums"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {activeTier.estReturn}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">User Reach</div>
                  <div
                    className="text-base font-bold text-white tabular-nums"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {activeTier.reachBoost}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleSpinPool}
                  className="px-4 py-2.5 rounded-[4px] border border-white/15 bg-[#0b0e16] hover:bg-white/5 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCw size={14} /> Cycle Tier
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/home')}
                  className="px-5 py-2.5 rounded-[4px] bg-[#fb8a55] hover:bg-[#e57036] text-[#090b10] text-xs font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  Enter Ticket Pools
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 3. LIVE TICKET POOL PAYOUTS & REACH STRIP (Video 00:16–00:17) */}
        <section className="border-b border-white/10 bg-[#090b11]">
          <div className="max-w-[1200px] mx-auto px-6 py-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-white">Recent Pool Distributions & Reach Impact</h2>
              <button
                type="button"
                onClick={() => navigate('/leaderboard')}
                className="text-xs font-medium text-slate-400 hover:text-white transition-colors whitespace-nowrap"
              >
                View Leaderboard
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {LIVE_POOL_ACTIVITY.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => navigate('/home')}
                  className="flex items-center justify-between gap-3 p-3 rounded-[4px] bg-[#10141e] border border-white/10 hover:border-white/25 transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-[2px] overflow-hidden bg-[#181d2b] shrink-0">
                      <ImageWithFallback
                        src={entry.avatar}
                        alt={entry.handle}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">{entry.handle}</div>
                      <div className="text-[11px] text-slate-400 truncate">{entry.format}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className="text-xs font-bold text-[#fb8a55] tabular-nums"
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {entry.payout}
                    </div>
                    <div
                      className="text-[11px] text-slate-400 tabular-nums"
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {entry.reach}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 4. ASYMMETRIC BENTO GRID: EXPLORE + TICKETS -> USER REACH (Video 00:18–00:25) */}
        <section id="user-reach" className="border-b border-white/10 bg-[#0a0c12]">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
            <div className="max-w-2xl mb-10">
              <h2
                className="text-2xl md:text-4xl font-bold text-white tracking-tight mb-3"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", textWrap: 'balance' }}
              >
                Built to Turn Discovery Into Measurable User Reach
              </h2>
              <p className="text-sm md:text-base text-slate-400 leading-relaxed">
                Unused discovery paths across Explore Content and Ticket Pools connect directly to creator visibility, revenue shares, and partitioned community feeds.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Tall Left Marquee Card (col-span-1 row-span-2) */}
              <div className="lg:row-span-2 rounded-[6px] border border-white/10 bg-[#10141e] overflow-hidden flex flex-col justify-between group">
                <div className="relative h-72 lg:h-[380px] overflow-hidden bg-[#090b11]">
                  <ImageWithFallback
                    src={landingExploreBox}
                    alt="Layered creator archive representing unified Explore Content formats"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    fallbackTitle="Unified Explore"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#10141e] via-transparent to-transparent" />
                </div>
                <div className="p-6 space-y-4">
                  <div className="text-xs font-medium text-slate-400">01. Unified Explore Graph</div>
                  <h3
                    className="text-2xl font-bold text-white leading-snug"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    Every Format Indexed Without Algorithmic Dead Zones
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Multi-tag search, category cross-filtering, and Trending sorting bring Videos, Shorts, Live rooms, Visual Comics, Commissions, and Knowledge Book resources into one clear stream.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/search')}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#fb8a55] hover:text-white transition-colors"
                  >
                    Open Explore Search <ArrowRight size={14} />
                  </button>
                </div>
              </div>

              {/* Top Right Wide Card (col-span-2) */}
              <div className="lg:col-span-2 rounded-[6px] border border-white/10 bg-[#10141e] overflow-hidden grid grid-cols-1 md:grid-cols-2 items-stretch">
                <div className="p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="text-xs font-medium text-slate-400">02. Farmable Ticket Pools</div>
                    <h3
                      className="text-xl font-bold text-white"
                      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                    >
                      Direct Pool Backing With Transparent Return Multipliers
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      Farm 1x, 5x, 10x, or 25x pool entries inline without leaving your feed position, or participate in 0 LSC free variety drops to boost creator reach immediately.
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-slate-300 pt-2 border-t border-white/10">
                    <span>Presets: 1x / 5x / 10x / 25x</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#fb8a55]">0 LSC Free Tier</span>
                  </div>
                </div>
                <div className="relative min-h-[220px] bg-[#090b11]">
                  <ImageWithFallback
                    src={landingTicketsPool}
                    alt="Precision-milled reward tokens and matte ticket passes"
                    className="w-full h-full object-cover"
                    fallbackTitle="Ticket Pools"
                  />
                </div>
              </div>

              {/* Bottom Middle Card — Vector Reach Diagram */}
              <div className="rounded-[6px] border border-white/10 bg-[#10141e] p-6 flex flex-col justify-between space-y-5">
                <div className="bg-[#090b11] border border-white/5 rounded-[4px] p-4 flex items-center justify-center">
                  <svg viewBox="0 0 240 100" className="w-full h-24" aria-hidden="true">
                    <circle cx="48" cy="50" r="18" fill="#141824" stroke="#fb8a55" strokeWidth="1.5" />
                    <path d="M41 50h14M48 43v14" stroke="#fb8a55" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M72 50h40" stroke="#475569" strokeWidth="1.5" strokeDasharray="3 3" />
                    <rect x="116" y="34" width="38" height="32" rx="4" fill="#141824" stroke="#64748b" strokeWidth="1.5" />
                    <text x="135" y="54" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontFamily="monospace">LSC</text>
                    <path d="M158 50h24M176 44l7 6-7 6" fill="none" stroke="#fb8a55" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="204" cy="50" r="22" fill="none" stroke="#fb8a55" strokeOpacity="0.35" strokeWidth="1.2" />
                    <circle cx="204" cy="50" r="14" fill="none" stroke="#fb8a55" strokeOpacity="0.6" strokeWidth="1.2" />
                    <circle cx="204" cy="50" r="6" fill="#fb8a55" />
                  </svg>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-medium text-slate-400">03. Instant LSC Settlement</div>
                  <h3
                    className="text-lg font-bold text-white"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    Real-Time Pool Balance Updates
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Every ticket contribution dynamically updates pool totals, wallet balance, and creator reach velocity in real time.
                  </p>
                </div>
              </div>

              {/* Bottom Right Card — Mode Partition Vector */}
              <div className="rounded-[6px] border border-white/10 bg-[#10141e] p-6 flex flex-col justify-between space-y-5">
                <div className="bg-[#090b11] border border-white/5 rounded-[4px] p-4 flex items-center justify-center">
                  <svg viewBox="0 0 240 100" className="w-full h-24" aria-hidden="true">
                    <rect x="20" y="16" width="84" height="68" rx="4" fill="#141824" stroke="#475569" strokeWidth="1.5" />
                    <circle cx="62" cy="40" r="10" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
                    <text x="62" y="68" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="sans-serif">DATING</text>
                    <line x1="120" y1="12" x2="120" y2="88" stroke="#334155" strokeWidth="1.5" strokeDasharray="4 4" />
                    <rect x="136" y="16" width="84" height="68" rx="4" fill="#181214" stroke="#fb8a55" strokeWidth="1.5" />
                    <polygon points="178,28 188,48 168,48" fill="none" stroke="#fb8a55" strokeWidth="1.5" />
                    <text x="178" y="68" textAnchor="middle" fill="#fb8a55" fontSize="10" fontFamily="sans-serif">NAUGHTY</text>
                  </svg>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-medium text-slate-400">04. Dual-Mode Audience Graph</div>
                  <h3
                    className="text-lg font-bold text-white"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    Targeted Reach Without Cross-Mode Leaks
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Match audiences in Dating or explore uncensored creator spaces in Naughty under separated privacy controls.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. FEATURED POOLS CAROUSEL + 3:4 EXPLORE FORMATS STRIP (Video 00:26–00:33) */}
        <section className="border-b border-white/10 bg-[#0b0e16]">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-16">
            {/* Split Interactive Carousel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-5">
                <div className="text-xs font-medium text-[#fb8a55]">{activeFeatured.kicker}</div>
                <h2
                  className="text-2xl md:text-3xl font-bold text-white tracking-tight leading-snug"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", textWrap: 'balance' }}
                >
                  {activeFeatured.title}
                </h2>
                <p className="text-sm text-slate-400 leading-relaxed">{activeFeatured.summary}</p>
                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-slate-400">{activeFeatured.metricLabel}</span>
                  <span className="font-mono font-semibold text-white">{activeFeatured.metricValue}</span>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate(activeFeatured.route)}
                    className="bg-white hover:bg-slate-200 text-[#090b10] font-bold text-xs px-5 py-2.5 rounded-[4px] transition-colors whitespace-nowrap shrink-0"
                  >
                    {activeFeatured.cta}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCarouselIndex(
                        (prev) => (prev - 1 + FEATURED_CAROUSEL_ITEMS.length) % FEATURED_CAROUSEL_ITEMS.length
                      )
                    }
                    className="p-2.5 rounded-[4px] border border-white/15 text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
                    aria-label="Previous featured spotlight"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCarouselIndex((prev) => (prev + 1) % FEATURED_CAROUSEL_ITEMS.length)
                    }
                    className="p-2.5 rounded-[4px] border border-white/15 text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
                    aria-label="Next featured spotlight"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {/* 3-Card Stacked Showcase */}
              <div className="lg:col-span-7 grid grid-cols-3 gap-4 items-center">
                {FEATURED_CAROUSEL_ITEMS.map((item, idx) => {
                  const isActive = idx === carouselIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCarouselIndex(idx)}
                      className={`relative aspect-[3/4] rounded-[6px] overflow-hidden border text-left transition-transform duration-200 ${
                        isActive
                          ? 'border-[#fb8a55] scale-[1.03] z-10'
                          : 'border-white/10 opacity-65 hover:opacity-90'
                      }`}
                    >
                      <ImageWithFallback
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                        fallbackTitle={item.kicker}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3">
                        <div className="text-[11px] font-medium text-[#fb8a55] mb-0.5 truncate">
                          {item.kicker}
                        </div>
                        <div className="text-xs font-bold text-white line-clamp-2">{item.title}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Horizontal 3:4 Portrait Grid ("New Drops & Explore Formats" from Video 00:30–00:33) */}
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h3
                    className="text-xl md:text-2xl font-bold text-white"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    Explore Content Channels
                  </h3>
                  <p className="text-sm text-slate-400">
                    Every content format includes tag discovery, creator attribution, and pool eligibility.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/search')}
                  className="text-xs font-semibold text-white hover:text-[#fb8a55] inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                >
                  View All Channels <ChevronRight size={14} />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {EXPLORE_CATEGORIES.slice(0, 6).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => navigate(cat.path)}
                    className="group relative aspect-[3/4] rounded-[6px] overflow-hidden border border-white/10 hover:border-[#fb8a55] transition-colors text-left bg-[#10141e]"
                  >
                    <ImageWithFallback
                      src={cat.image}
                      alt={cat.label}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      fallbackTitle={cat.label}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 space-y-1">
                      <div className="text-sm font-bold text-white">{cat.label}</div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-300 truncate">
                        {cat.poolCount}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. CREATOR REACH BANNER & DEFINED RULES CHECK (Video 00:34–00:41) */}
        <section className="border-b border-white/10 bg-[#090b11]">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-16">
            {/* Full-Width Studio Banner */}
            <div className="relative rounded-[6px] border border-white/10 overflow-hidden bg-[#10141e]">
              <div className="absolute inset-0">
                <ImageWithFallback
                  src={landingCreatorReach}
                  alt="Concentric geometric reach waves on matte obsidian stage"
                  className="w-full h-full object-cover opacity-65"
                  fallbackTitle="Creator Reach"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#090b11] via-[#090b11]/85 to-transparent" />
              </div>

              <div className="relative z-10 p-8 md:p-12 max-w-xl space-y-5">
                <h2
                  className="text-2xl md:text-4xl font-bold text-white tracking-tight leading-tight"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", textWrap: 'balance' }}
                >
                  Launch Your First Ticket Pool and Scale Audience Reach
                </h2>
                <p className="text-sm md:text-base text-slate-300 leading-relaxed">
                  Combine Dating or Naughty creator channels with direct LSC ticket pools, live streaming, and Intimacy Circle subscriptions.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/start-creating')}
                    className="bg-[#fb8a55] hover:bg-[#e57036] text-[#090b10] font-bold text-xs px-5 py-3 rounded-[4px] transition-colors whitespace-nowrap shrink-0"
                  >
                    Start Creating
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/subscriptions')}
                    className="bg-[#141824] hover:bg-[#1c2132] border border-white/15 text-white font-semibold text-xs px-5 py-3 rounded-[4px] transition-colors whitespace-nowrap shrink-0"
                  >
                    Compare Creator Tiers
                  </button>
                </div>
              </div>
            </div>

            {/* Interactive Mode Preview + Defined Rules Verification */}
            <div id="platform-rules" className="space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <h2
                    className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-2"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                  >
                    Defined Platform Rules & Safety Architecture
                  </h2>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Every Explore feed, Ticket Pool payout, and community interaction follows explicit verification, consent, and mode-isolation rules.
                  </p>
                </div>

                {/* Mode Switch Preview Control */}
                <div className="flex items-center gap-1 p-1 bg-[#10141e] border border-white/10 rounded-[4px] self-start">
                  <button
                    type="button"
                    onClick={() => setSelectedModePreview('dating')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-[3px] transition-colors whitespace-nowrap cursor-pointer ${
                      selectedModePreview === 'dating'
                        ? 'bg-[#fb8a55] text-[#090b10]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Dating Sanctuary Rules
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedModePreview('naughty')}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-[3px] transition-colors whitespace-nowrap cursor-pointer ${
                      selectedModePreview === 'naughty'
                        ? 'bg-red-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Naughty Mode Rules
                  </button>
                </div>
              </div>

              {/* Active Mode Rule Callout with Mode Visual */}
              <div className="relative overflow-hidden bg-[#10141e] border border-white/10 rounded-[6px] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <img
                  src={selectedModePreview === 'dating' ? datingSanctuaryBanner : naughtyRedBanner}
                  alt={selectedModePreview === 'dating' ? 'Dating Sanctuary Backdrop' : 'Naughty Red Backdrop'}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
                />
                <div
                  className={`absolute inset-0 pointer-events-none ${
                    selectedModePreview === 'dating'
                      ? 'bg-gradient-to-r from-[#10141e]/95 via-[#10141e]/85 to-amber-950/35'
                      : 'bg-gradient-to-r from-[#10141e]/95 via-red-950/60 to-red-900/35'
                  }`}
                />
                <div className="relative z-10 flex items-center gap-3">
                  <img
                    src={selectedModePreview === 'dating' ? datingSanctuaryBanner : naughtyRedBanner}
                    alt={selectedModePreview === 'dating' ? 'Dating Sanctuary' : 'Naughty Mode'}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-[4px] object-cover shrink-0"
                  />
                  <div>
                    <div className="text-sm font-semibold text-white flex items-center gap-2">
                      {selectedModePreview === 'dating' ? (
                        <>
                          <Heart size={15} className="text-[#fb8a55] shrink-0" />
                          <span>Dating Sanctuary Partition</span>
                        </>
                      ) : (
                        <>
                          <Flame size={15} className="text-red-400 shrink-0" />
                          <span>Naughty Crimson Vault Partition</span>
                        </>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {selectedModePreview === 'dating'
                        ? 'Strict SFW filtering inside the Dating Sanctuary across Search, Home Feed, and Explore previews. Cross-mode notifications remain disabled unless explicitly enabled.'
                        : 'Age-gated crimson creator workspace with biometric verification, watermarking options, and isolated vault protection for adult media and ticket pools.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/terms')}
                  className={`relative z-10 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedModePreview === 'dating'
                      ? 'text-[#fb8a55] hover:text-white'
                      : 'text-red-400 hover:text-white'
                  }`}
                >
                  Read Full Rules
                </button>
              </div>

              {/* 4 Defined Rule Cards with Custom SVG Vectors */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {PLATFORM_RULES.map((rule) => (
                  <div
                    key={rule.number}
                    className="bg-[#10141e] border border-white/10 rounded-[6px] p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-slate-500">{rule.number}.</span>
                        <RuleVectorGraphic type={rule.vectorType} />
                      </div>
                      <h3
                        className="text-base font-bold text-white"
                        style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                      >
                        {rule.title}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">{rule.summary}</p>
                    </div>
                    <div className="pt-3 border-t border-white/10 text-[11px] text-slate-300">
                      {rule.requirement}
                    </div>
                  </div>
                ))}
              </div>

              {/* Inclusive Identity Vector Row (replaces broken external flag URLs with crisp SVG geometry) */}
              <div className="pt-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <div className="text-sm font-semibold text-white">
                    Every Identity Supported With Equal Protection
                  </div>
                  <div className="text-xs text-slate-400">
                    LGBTQIA+ & Women-safe creator standards
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {IDENTITY_VECTORS.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-[6px] border border-white/10 bg-[#10141e] overflow-hidden"
                    >
                      <svg viewBox="0 0 120 36" className="w-full h-9 block" aria-hidden="true">
                        {item.colors.map((hex, bandIdx) => {
                          const bandHeight = 36 / item.colors.length;
                          return (
                            <rect
                              key={bandIdx}
                              x="0"
                              y={bandIdx * bandHeight}
                              width="120"
                              height={bandHeight + 0.5}
                              fill={hex}
                            />
                          );
                        })}
                      </svg>
                      <div className="p-3">
                        <div className="text-xs font-bold text-white">{item.label}</div>
                        <div className="text-[11px] text-slate-400 truncate">{item.caption}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Supported Economy Methods Strip (Video 00:40–00:41) */}
            <div className="bg-[#10141e] border border-white/10 rounded-[6px] p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h3 className="text-base font-bold text-white mb-1">Payout & Pool Settlement Rails</h3>
                <p className="text-xs text-slate-400">
                  Instant LSC wallet accounting paired with verified creator cashout rails.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-6 text-xs font-semibold text-slate-200">
                <span className="inline-flex items-center gap-2">
                  <CreditCard size={15} className="text-slate-400" /> Stripe Connect
                </span>
                <span className="inline-flex items-center gap-2">
                  <Ticket size={15} className="text-[#fb8a55]" /> LSC Pool Balance
                </span>
                <span className="inline-flex items-center gap-2">
                  <TrendingUp size={15} className="text-slate-400" /> Instant Tips & PPV
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck size={15} className="text-slate-400" /> Biometric Verification
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 7. FINAL CONVERSION & QUIET FOOTER (Video 00:45–00:49) */}
        <section className="bg-[#080a0f]">
          <div className="max-w-[1200px] mx-auto px-6 py-16 text-center space-y-5">
            <h2
              className="text-2xl md:text-4xl font-bold text-white tracking-tight"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", textWrap: 'balance' }}
            >
              Join LuciSin and Reach Your Audience Directly
            </h2>
            <p className="text-sm md:text-base text-slate-400 max-w-xl mx-auto">
              Create your account to explore all eight content channels, launch Ticket Pools, and grow inside a transparent creator network.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate('/auth')}
                className="bg-[#fb8a55] hover:bg-[#e57036] text-[#090b10] font-bold text-sm px-6 py-3 rounded-[4px] transition-colors whitespace-nowrap shrink-0"
              >
                Create Free Account
              </button>
              <button
                type="button"
                onClick={() => navigate('/auth/login')}
                className="border border-white/15 bg-[#10141e] hover:bg-white/5 text-white font-semibold text-sm px-6 py-3 rounded-[4px] transition-colors whitespace-nowrap shrink-0"
              >
                Member Sign In
              </button>
            </div>
          </div>
        </section>

        <footer className="bg-[#06080d] border-t border-white/10">
          <div className="max-w-[1200px] mx-auto px-6 py-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
              <div className="col-span-2 md:col-span-1 space-y-3">
                <div
                  className="text-lg font-bold text-white"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  LuciSin
                </div>
                <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
                  Explore Content, Ticket Pools, and creator discovery built for real audience reach.
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-white mb-4">Explore</h4>
                <ul className="space-y-2.5 text-xs text-slate-400">
                  <li>
                    <button type="button" onClick={() => navigate('/search')} className="hover:text-white transition-colors">
                      Explore Search
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => navigate('/videos')} className="hover:text-white transition-colors">
                      Videos & Shorts
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => navigate('/live')} className="hover:text-white transition-colors">
                      Live Streams
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => navigate('/comics')} className="hover:text-white transition-colors">
                      Visual Comics
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-white mb-4">Tickets & Creators</h4>
                <ul className="space-y-2.5 text-xs text-slate-400">
                  <li>
                    <button type="button" onClick={() => navigate('/home')} className="hover:text-white transition-colors">
                      Ticket Pools
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => navigate('/start-creating')} className="hover:text-white transition-colors">
                      Start Creating
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => navigate('/leaderboard')} className="hover:text-white transition-colors">
                      Leaderboard
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => navigate('/subscriptions')} className="hover:text-white transition-colors">
                      Plans & Tiers
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-white mb-4">Rules & Support</h4>
                <ul className="space-y-2.5 text-xs text-slate-400">
                  <li>
                    <button type="button" onClick={() => navigate('/about')} className="hover:text-white transition-colors">
                      About LuciSin
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => navigate('/support')} className="hover:text-white transition-colors">
                      Help Center
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => navigate('/terms')} className="hover:text-white transition-colors">
                      Terms & Rules
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => navigate('/privacy')} className="hover:text-white transition-colors">
                      Privacy Policy
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
              <p>&copy; 2026 LuciSin. All rights reserved.</p>
              <div className="flex items-center gap-6">
                <button
                  type="button"
                  onClick={() => setShowSitemap(true)}
                  className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
                >
                  <Map size={13} /> Site Map
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/privacy')}
                  className="hover:text-white transition-colors"
                >
                  Privacy
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/terms')}
                  className="hover:text-white transition-colors"
                >
                  Rules
                </button>
              </div>
            </div>
          </div>
        </footer>
      </main>

      {/* Sitemap Modal */}
      {showSitemap && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-black/85 backdrop-blur-sm"
            onClick={() => setShowSitemap(false)}
          />
          <div className="relative w-full max-w-4xl bg-[#0e121b] border border-white/10 rounded-[6px] overflow-hidden">
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <div>
                <h2
                  className="text-xl font-bold text-white"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  LuciSin Site Map
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Direct navigation across Explore Content, Ticket Pools, and platform rules
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSitemap(false)}
                className="w-9 h-9 rounded-[4px] bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                aria-label="Close site map"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {sitemapData.map((section) => (
                <div key={section.title}>
                  <h4 className="text-xs font-semibold text-[#fb8a55] mb-4 pb-2 border-b border-white/10">
                    {section.title}
                  </h4>
                  <ul className="space-y-3">
                    {section.links.map((link) => (
                      <li key={link.label}>
                        <button
                          type="button"
                          onClick={() => {
                            navigate(link.path);
                            setShowSitemap(false);
                          }}
                          className="flex items-center justify-between w-full group text-left text-xs text-slate-300 hover:text-white transition-colors"
                        >
                          <span>{link.label}</span>
                          <ChevronRight size={12} className="text-slate-600 group-hover:text-[#fb8a55] transition-colors" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
