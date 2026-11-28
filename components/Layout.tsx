
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  Video, Camera, Gamepad2, 
  BookOpen, User, Settings, Bell, Search, Plus, 
  MessageCircle,
  Shuffle, Image as ImageIcon,
  Zap, CircleDot,
  Heart, ChevronDown,
  ShoppingBag, FileText,
  LayoutGrid, LayoutList, Flame, Activity,
  BarChart2, X, ShieldAlert, Lock, Crown, UploadCloud, Smartphone, Target, Palette, Radio, Film, PlusCircle, Ticket, Sparkles,
  Sun, Moon, LogOut, HelpCircle, Circle, EyeOff
} from 'lucide-react';
import { CreatePostModal, PostType, TicketVariant } from './CreatePostModal';
import { BottomNav } from './mobile/BottomNav';
import { CartDrawer } from './cart/CartDrawer';
import { ChatBar } from './ChatBar';
import { authService } from '../services/authService';
import { getShatterImage, SHATTER_IMAGES, resolveSafeAvatarUrl, getShatterAvatar } from '../utils/shatterMedia';
import { INITIAL_NOTIFICATIONS } from '../services/notificationService';
import { useEquippedLuciStyle } from '../services/lucistyleService';
import { getUserBannerTheme } from './UserBannerStrip';

interface LayoutProps {
  children: React.ReactNode;
  user: any;
  onLogout: () => void;
  onUserUpdate?: (user: any) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, onUserUpdate }) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createModalType, setCreateModalType] = useState<PostType | undefined>(undefined);
  const [createTicketType, setCreateTicketType] = useState<TicketVariant | undefined>(undefined);
  const [createContext, setCreateContext] = useState<'general' | 'intimacy'>('general');
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  // Naughty Gate State
  const [isNaughtyGateOpen, setIsNaughtyGateOpen] = useState(false);
  const [gateProcessing, setGateProcessing] = useState(false);

  // Header Navigation State
  const [isContentOpen, setIsContentOpen] = useState(false);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  // Right Menu State
  const [isPostMenuOpen, setIsPostMenuOpen] = useState(false);
  const [createMenuSection, setCreateMenuSection] = useState<'content' | 'intimacy'>('content');
  const [selectedAddTarget, setSelectedAddTarget] = useState<string>('POST');
  const [selectedIntimacyCircle, setSelectedIntimacyCircle] = useState<string>('c1');
  const [isTicketDropdownOpen, setIsTicketDropdownOpen] = useState(false);
  const [createInitialCircleId, setCreateInitialCircleId] = useState<string>('c1');
  
  // Split Notification, Header Edge Settings & Status State
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isHeaderSettingsOpen, setIsHeaderSettingsOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'light' ? 'light' : 'dark';
  });
  const [chatStatus, setChatStatus] = useState<'online' | 'busy' | 'hidden'>(() => {
    const saved = localStorage.getItem('chat_status');
    return saved === 'busy' || saved === 'hidden' ? saved : 'online';
  });

  const { getSlotItem } = useEquippedLuciStyle();
  const equippedHeaderBanner = getSlotItem('Profile Banner');
  const headerBannerTheme = getUserBannerTheme(
    equippedHeaderBanner?.id || user.username || 'creator',
    equippedHeaderBanner?.bannerId
  );

  // Refs
  const contentRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const postMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const headerSettingsRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();
  const location = useLocation();

  const currentMode = user.contentPreference || 'dating';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (contentRef.current && !contentRef.current.contains(event.target as Node)) setIsContentOpen(false);
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) setIsSearchFocused(false);
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) setIsNotificationsOpen(false);
      if (headerSettingsRef.current && !headerSettingsRef.current.contains(event.target as Node)) setIsHeaderSettingsOpen(false);
      if (postMenuRef.current && !postMenuRef.current.contains(event.target as Node)) setIsPostMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleStatusChange = (status: 'online' | 'busy' | 'hidden') => {
    setChatStatus(status);
    localStorage.setItem('chat_status', status);
    window.dispatchEvent(new CustomEvent('chat_status_updated', { detail: { status } }));
  };

  useEffect(() => {
    const handleStatusSync = (e: any) => {
      const next = e.detail?.status;
      if (next === 'online' || next === 'busy' || next === 'hidden') {
        setChatStatus(next);
      }
    };
    window.addEventListener('chat_status_updated', handleStatusSync);
    return () => window.removeEventListener('chat_status_updated', handleStatusSync);
  }, []);

  useEffect(() => {
    const handleBalanceUpdate = (e: any) => {
      if (onUserUpdate && e.detail?.newBalance !== undefined) {
        onUserUpdate({ ...user, walletBalance: e.detail.newBalance, coins: e.detail.newBalance });
      }
    };
    window.addEventListener('balance_updated', handleBalanceUpdate);
    return () => window.removeEventListener('balance_updated', handleBalanceUpdate);
  }, [user, onUserUpdate]);

  const handleMainCreateClick = () => {
    const path = location.pathname;
    setCreateContext('general');
    setCreateTicketType(undefined);
    if (path.includes('/videos')) setCreateModalType('SHORT');
    else if (path.includes('/photos')) setCreateModalType('PHOTO');
    else if (path.includes('/comics')) setCreateModalType('COMIC');
    else if (path.includes('/collection')) setCreateModalType('COLLECTION');
    else if (path.includes('/knowledge-book')) setCreateModalType('RESOURCE');
    else setCreateModalType(undefined);
    setIsCreateModalOpen(true);
  };

  const handleOpenCreator = (type: PostType, ticketVariant?: TicketVariant) => {
    setCreateContext('general');
    setCreateModalType(type);
    setCreateTicketType(ticketVariant);
    setIsCreateModalOpen(true);
    setIsPostMenuOpen(false);
  };
  
  const handleIntimacyPost = (type: PostType = 'PHOTO', ticketVariant?: TicketVariant, circleOverride?: string) => {
      const targetCircle = circleOverride || selectedIntimacyCircle || 'c1';
      setSelectedIntimacyCircle(targetCircle);
      setCreateInitialCircleId(targetCircle);
      setCreateModalType(type);
      setCreateTicketType(ticketVariant);
      setCreateContext('intimacy');
      setIsCreateModalOpen(true);
      setIsPostMenuOpen(false);
      setIsTicketDropdownOpen(false);
  };

  const handleStartSelectedPublishing = () => {
    if (createMenuSection === 'intimacy' || selectedAddTarget.startsWith('intimacy:')) {
      const parts = selectedAddTarget.startsWith('intimacy:')
        ? selectedAddTarget.split(':')
        : ['intimacy', selectedAddTarget.startsWith('POLL:') ? 'POLL' : selectedAddTarget];
      const pType = (parts[1] || 'PHOTO') as PostType;
      const tVar = (parts[2] || (selectedAddTarget.startsWith('POLL:') ? selectedAddTarget.split(':')[1] : undefined)) as TicketVariant | undefined;
      handleIntimacyPost(pType, tVar, selectedIntimacyCircle);
      return;
    }
    if (selectedAddTarget.startsWith('POLL:')) {
      const variant = selectedAddTarget.split(':')[1] as TicketVariant;
      handleOpenCreator('POLL', variant);
      return;
    }
    handleOpenCreator((selectedAddTarget || 'POST') as PostType);
  };

  const INTIMACY_CIRCLES = [
    { id: 'c1', name: 'Neon Nights', members: '1.2K' },
    { id: 'c2', name: 'Creators Hub', members: '840' },
    { id: 'c3', name: 'VIP Lounge', members: '390' },
    { id: 'c4', name: 'Close Friends', members: '64' },
  ];

  const handleModeChange = (mode: 'dating' | 'adult') => {
    if (mode === 'adult' && user.contentPreference !== 'adult') {
        setIsNaughtyGateOpen(true);
        return;
    }
    
    authService.updateContentPreference(mode);
    if (onUserUpdate) {
        onUserUpdate({ ...user, contentPreference: mode });
    }
    navigate('/home');
  };

  const handleConfirmNaughty = async () => {
      setGateProcessing(true);
      // Simulate transaction processing
      await new Promise(r => setTimeout(r, 1200));
      
      // Update preference
      authService.updateContentPreference('adult');
      if (onUserUpdate) {
          onUserUpdate({ ...user, contentPreference: 'adult' });
      }
      
      setGateProcessing(false);
      setIsNaughtyGateOpen(false);
      navigate('/home');
      window.scrollTo(0, 0);
  };

  const trendingSearchCatalog = useMemo(() => {
    const profileLikes = (user?.interestProfile?.likes || []).map((t: string) => ({
      label: t.startsWith('#') ? t : `#${t}`,
      heat: 'For You',
      isInterest: true,
    }));
    const baseTrending = [
      { label: '#Cyberpunk', heat: '42.8K', isInterest: false },
      { label: '#Cosplay', heat: '38.1K', isInterest: false },
      { label: '#TicketPool', heat: '29.4K', isInterest: false },
      { label: '#NeonNoir', heat: '24.7K', isInterest: false },
      { label: '#DigitalArt', heat: '21.3K', isInterest: false },
      { label: '#Photography', heat: '19.8K', isInterest: false },
      { label: '#LiveSession', heat: '16.5K', isInterest: false },
      { label: '#ArcadeDrops', heat: '14.2K', isInterest: false },
      { label: '#Shibuya', heat: '11.9K', isInterest: false },
      { label: '@SarahNoir', heat: 'Creator', isInterest: false },
      { label: '@NeonRider', heat: 'Creator', isInterest: false },
    ];
    const seen = new Set<string>();
    const combined: { label: string; heat: string; isInterest: boolean }[] = [];
    [...profileLikes, ...baseTrending].forEach((entry) => {
      const k = entry.label.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        combined.push(entry);
      }
    });
    return combined;
  }, [user]);

  const filteredTrendingTags = useMemo(() => {
    const tokens = searchQuery.split(',');
    const activeToken = (tokens[tokens.length - 1] || '').trim().replace(/^#/, '').toLowerCase();
    if (!activeToken) return trendingSearchCatalog.slice(0, 9);
    return trendingSearchCatalog
      .filter((item) => item.label.toLowerCase().includes(activeToken))
      .slice(0, 9);
  }, [searchQuery, trendingSearchCatalog]);

  const toggleHeaderInterest = (label: string) => {
    setSelectedInterests((prev) =>
      prev.includes(label) ? prev.filter((t) => t !== label) : [...prev, label]
    );
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const rawTerms = [
        ...selectedInterests,
        ...searchQuery
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      ];
      const uniqueTerms = Array.from(new Set(rawTerms));
      if (uniqueTerms.length > 0) {
          navigate(`/search?q=${encodeURIComponent(uniqueTerms.join(','))}`);
          setIsSearchFocused(false);
          setSearchQuery('');
      }
  };

  // Activity Hub Feed including Prided-User Heat/Upload Recommendations & Intimacy Notifications
  const notificationFeed = INITIAL_NOTIFICATIONS;
  const unreadNotifs = notificationFeed.filter((n) => !n.read).length;

  // Main Content Items (Videos & Shorts unified)
  const mainContentItems = [
      { label: 'Videos & Shorts', path: '/videos', icon: Video, badge: 'Videos + Shorts' },
      { label: 'Live', path: '/live', icon: Radio, badge: 'LIVE NOW', isLive: true },
      { label: 'Photos', path: '/photos', icon: ImageIcon },
      { label: 'Comics', path: '/comics', icon: BookOpen },
      { label: 'Commission', path: '/commissions', icon: Palette, badge: 'Custom' },
      { label: 'Collection', path: '/collection', icon: ShoppingBag },
      { label: 'LuciStyle', path: '/lucistyle', icon: Sparkles, badge: 'Utilities' },
      { label: 'Knowledge Book', path: '/knowledge-book', icon: FileText },
  ];

  // Interactive Hub Items (Aside of other pages)
  const interactiveItems = [
      { label: 'Arcade', path: '/arcade', icon: Gamepad2, badge: 'Play' },
      { label: 'Random Cam', path: '/random-cam', icon: Shuffle, badge: 'Chat' }
  ];

  const getNotifIconInfo = (type: string) => {
      switch(type) {
          case 'recommendation': return { icon: Sparkles, color: 'text-[#fb8a55]', bg: 'bg-[#fb8a55]/10', border: 'border-[#fb8a55]/30' };
          case 'intimacy': return { icon: Heart, color: 'text-pink-400', bg: 'bg-pink-500/10', border: 'border-pink-500/30' };
          case 'like': return { icon: Flame, color: 'text-yellow-500', bg: 'bg-transparent', border: 'border-transparent' };
          case 'subscription': return { icon: Crown, color: 'text-brand-500', bg: 'bg-transparent', border: 'border-transparent' };
          case 'comment': return { icon: MessageCircle, color: 'text-blue-500', bg: 'bg-transparent', border: 'border-transparent' };
          case 'upload': return { icon: UploadCloud, color: 'text-emerald-500', bg: 'bg-transparent', border: 'border-transparent' };
          case 'reach': return { icon: BarChart2, color: 'text-purple-500', bg: 'bg-transparent', border: 'border-transparent' };
          case 'gift': return { icon: Zap, color: 'text-orange-500', bg: 'bg-transparent', border: 'border-transparent' };
          case 'system': return { icon: Settings, color: 'text-gray-400', bg: 'bg-transparent', border: 'border-transparent' };
          default: return { icon: Bell, color: 'text-gray-500', bg: 'bg-transparent', border: 'border-transparent' };
      }
  };

  return (
    <div className="flex h-screen text-gray-100 font-sans bg-background overflow-hidden">
      
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Naughty Gate Modal */}
      {isNaughtyGateOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
              <div className="w-full max-w-md bg-[#181b24] border border-white/10 rounded-[5px] p-8 relative overflow-hidden shadow-2xl">
                  <div className="flex flex-col items-center text-center space-y-6">
                      <div className="w-16 h-16 bg-red-600/15 rounded-full flex items-center justify-center text-red-400 shadow-lg">
                          <ShieldAlert size={32} />
                      </div>
                      
                      <div>
                          <h2 className="text-2xl font-black text-white uppercase tracking-tighter mb-2">Restricted Access</h2>
                          <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">18+ Content • Naughty Mode</p>
                      </div>

                      <div className="bg-[#202430] p-4 rounded-[5px] w-full">
                          <div className="flex justify-between items-center mb-1">
                              <span className="text-[10px] font-black text-red-400 uppercase tracking-widest">Entry Fee</span>
                              <span className="text-lg font-black text-white flex items-center gap-1 tabular-nums"><Lock size={14} className="text-red-400"/> 500 LSC</span>
                          </div>
                          <p className="text-[10px] text-gray-400 text-left">Unlocks uncensored feed, exclusive superiority content, and private circles.</p>
                      </div>

                      <div className="flex gap-3 w-full">
                          <button 
                              onClick={() => setIsNaughtyGateOpen(false)}
                              className="flex-1 py-3.5 rounded-[5px] bg-[#242936] text-xs font-bold text-gray-300 hover:text-white hover:bg-[#2d3342] transition-all uppercase tracking-widest cursor-pointer"
                          >
                              Cancel
                          </button>
                          <button 
                              onClick={handleConfirmNaughty}
                              disabled={gateProcessing}
                              className="flex-1 py-3.5 rounded-[5px] bg-red-600 hover:bg-red-500 text-white text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                          >
                              {gateProcessing ? 'Verifying...' : 'Confirm'}
                          </button>
                      </div>
                      
                      <p className="text-[9px] text-gray-500 font-medium">
                          By confirming, you verify that you are 18 years of age or older.
                      </p>
                  </div>
              </div>
          </div>
      )}

      <CreatePostModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
        userAvatar={resolveSafeAvatarUrl(user.avatarUrl, user.username || 'creator')}
        userId={user.id}
        isPremium={user.isPremium}
        contentPreference={user.contentPreference}
        initialType={createModalType}
        initialTicketType={createTicketType}
        initialCircleId={createInitialCircleId}
        context={createContext}
        userRole={user.role} 
      />

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />      {/* --- HEADER --- */}
      <header className="h-[75px] bg-[#161922]/95 backdrop-blur-xl sticky top-0 z-50 px-4 md:pl-6 md:pr-0 flex items-center justify-between gap-4">
         
         {/* Left Side: Logo, Content, Explore, Search */}
         <div className="flex items-center gap-3 md:gap-5 h-full flex-1 min-w-0">
             <div onClick={() => navigate('/home')} className="flex items-center gap-3 cursor-pointer group shrink-0">
                <div className="w-10 h-10 bg-brand-mixed rounded-[5px] flex items-center justify-center font-bold text-white transition-transform group-hover:scale-105 shadow-lg">L</div>
                <span className="hidden lg:block text-xl font-black tracking-tighter text-gray-100 uppercase">LuciSin</span>
             </div>

             {/* Content (Home Timeline) Button - Hidden on Mobile */}
             <button 
                onClick={() => navigate('/home')}
                className={`hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-[5px] text-[10px] font-bold uppercase tracking-wide transition-all shrink-0 cursor-pointer ${location.pathname === '/home' ? 'text-[#fb8a55]' : 'text-gray-400 hover:text-[#fb8a55] hover:bg-white/5'}`}
             >
                 <LayoutList size={17} />
                 <span>Content</span>
             </button>

             {/* Search Bar Container + Separate Add Content Container */}
             <div className="flex items-center gap-2.5 flex-1 min-w-[210px] max-w-2xl">
             <div ref={searchRef as any} className="relative flex items-center flex-1 min-w-0">
               <form
                 onSubmit={handleSearchSubmit}
                 className="flex items-center flex-1 min-w-0"
               >
                 <div
                   className={`flex items-center w-full h-10 bg-[#1d212c] border rounded-[5px] pl-1.5 pr-2 gap-2 transition-colors ${
                     isSearchFocused || isContentOpen ? 'border-[#fb8a55]' : 'border-white/10 hover:border-white/20'
                   }`}
                 >
                   {/* Explore Button Embedded Inside Search Field Container */}
                   <div className="relative shrink-0" ref={contentRef}>
                     <button
                       type="button"
                       onClick={() => {
                         setIsContentOpen(!isContentOpen);
                         setIsSearchFocused(false);
                         setIsPostMenuOpen(false);
                       }}
                       className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-[3px] text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                         isContentOpen
                           ? 'bg-[#fb8a55]/20 text-[#fb8a55]'
                           : 'bg-[#262b38] text-gray-200 hover:bg-[#2f3545] hover:text-white'
                       }`}
                       title="Explore Content"
                     >
                       <LayoutGrid size={13} />
                       <span className="hidden sm:inline">Explore</span>
                       <ChevronDown size={11} className={`transition-transform duration-200 ${isContentOpen ? 'rotate-180' : ''}`} />
                     </button>
                     {isContentOpen && (
                       <div className="fixed left-4 right-4 top-[78px] md:absolute md:top-full md:left-0 md:right-auto md:mt-3 md:w-[660px] bg-[#17191d]/95 backdrop-blur-2xl border border-white/15 rounded-[5px] shadow-2xl p-4 z-50 animate-in slide-in-from-top-4 duration-300 origin-top-left">
                         <div className="flex flex-col md:flex-row gap-4 items-stretch divide-y md:divide-y-0 md:divide-x divide-white/15">
                           {/* Main Content Pages */}
                           <div className="flex-1 min-w-0">
                             <div className="text-[10px] font-black uppercase tracking-wider text-gray-300 pb-2 border-b border-white/15 flex items-center justify-between">
                               <span>Main Sections</span>
                               <span className="text-[8px] text-gray-400 font-mono">{mainContentItems.length} Pages</span>
                             </div>
                             <div className="grid grid-cols-1 sm:grid-cols-2 divide-y divide-white/15">
                               {mainContentItems.map((item) => (
                                 <button
                                   key={item.label}
                                   type="button"
                                   onClick={() => { navigate(item.path); setIsContentOpen(false); }}
                                   className="flex items-center justify-between py-2.5 px-2 bg-transparent hover:bg-white/[0.04] transition-all group text-left"
                                 >
                                   <div className="flex items-center gap-2.5 min-w-0">
                                     <div className="w-7 h-7 flex items-center justify-center shrink-0">
                                       <item.icon size={16} className="text-gray-300 group-hover:text-brand-main transition-colors" />
                                     </div>
                                     <div className="truncate">
                                       <span className="text-[11px] font-black text-gray-100 uppercase tracking-wider block group-hover:text-white transition-colors truncate">
                                         {item.label}
                                       </span>
                                     </div>
                                   </div>
                                   {item.badge && (
                                     <span className={`ml-2 text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-[3px] shrink-0 border ${
                                       item.isLive
                                         ? 'text-red-400 border-red-500/40'
                                         : 'text-gray-300 border-white/15 group-hover:border-brand-main/40 group-hover:text-brand-main'
                                     }`}>
                                       {item.badge}
                                     </span>
                                   )}
                                 </button>
                               ))}
                             </div>
                           </div>

                           {/* Aside: Interactive Hub */}
                           <aside className="md:w-[220px] shrink-0 pt-3 md:pt-0 md:pl-4 flex flex-col justify-start">
                             <div>
                               <div className="text-[10px] font-black uppercase tracking-wider text-gray-300 pb-2 border-b border-white/15 flex items-center justify-between">
                                 <span>Interactive Hub</span>
                                 <span className="text-[8px] font-bold text-brand-main uppercase tracking-widest">Aside</span>
                               </div>
                               <div className="flex flex-col divide-y divide-white/15">
                                 {interactiveItems.map((item) => (
                                   <button
                                     key={item.label}
                                     type="button"
                                     onClick={() => { navigate(item.path); setIsContentOpen(false); }}
                                     className="flex items-center justify-between py-2.5 px-2 bg-transparent hover:bg-white/[0.04] transition-all group text-left"
                                   >
                                     <div className="flex items-center gap-2.5 min-w-0">
                                       <div className="w-7 h-7 flex items-center justify-center shrink-0">
                                         <item.icon size={16} className="text-gray-300 group-hover:text-brand-main transition-colors" />
                                       </div>
                                       <div className="truncate">
                                         <span className="text-[11px] font-black text-gray-100 uppercase tracking-wider block group-hover:text-white transition-colors truncate">
                                           {item.label}
                                         </span>
                                       </div>
                                     </div>
                                     {item.badge && (
                                       <span className="ml-2 text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-[3px] shrink-0 border border-brand-main/40 text-brand-main">
                                         {item.badge}
                                       </span>
                                     )}
                                   </button>
                                 ))}
                               </div>
                             </div>
                           </aside>
                         </div>
                       </div>
                     )}
                   </div>

                   <input
                     type="text"
                     value={searchQuery}
                     onChange={(e) => setSearchQuery(e.target.value)}
                     onFocus={() => {
                       setIsSearchFocused(true);
                       setIsContentOpen(false);
                     }}
                     placeholder="Search creators, content, tags..."
                     className="w-full bg-transparent text-xs text-white placeholder-gray-500 outline-none min-w-0 pl-1"
                   />
                   {searchQuery && (
                     <button
                       type="button"
                       onClick={() => setSearchQuery('')}
                       className="text-gray-500 hover:text-white transition-colors shrink-0"
                       title="Clear search"
                     >
                       <X size={12} />
                     </button>
                   )}

                   <button
                     type="submit"
                     className="p-1.5 rounded-[3px] text-gray-400 hover:text-[#fb8a55] hover:bg-white/5 transition-colors shrink-0"
                     title="Search"
                   >
                     <Search size={14} />
                   </button>
                 </div>
               </form>

               {/* Dynamic Multi-Select Trending Tags Search Dropdown */}
               {isSearchFocused && !isContentOpen && !isPostMenuOpen && (
                 <div className="absolute top-full left-0 right-0 mt-2 bg-[#17191d]/95 backdrop-blur-2xl border border-white/15 rounded-[6px] shadow-2xl z-40 overflow-hidden divide-y divide-white/10">
                   <div className="px-3 py-2 flex items-center justify-between gap-2 text-[9px] font-black uppercase tracking-widest text-gray-300">
                     <span>
                       {searchQuery.trim()
                         ? `Matching Trending Tags (${filteredTrendingTags.length})`
                         : 'Trending Tags For Your Interests'}
                     </span>
                     {selectedInterests.length > 0 ? (
                       <button
                         type="button"
                         onClick={() => setSelectedInterests([])}
                         className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                       >
                         Clear ({selectedInterests.length})
                       </button>
                     ) : (
                       <span className="text-[#fb8a55]">Multi-Select</span>
                     )}
                   </div>

                   {selectedInterests.length > 0 && (
                     <div className="px-2.5 py-2 bg-[#21232a] flex flex-wrap items-center gap-1.5">
                       {selectedInterests.map((tag) => (
                         <button
                           key={tag}
                           type="button"
                           onClick={() => toggleHeaderInterest(tag)}
                           className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] bg-[#fb8a55] text-black text-[10px] font-black uppercase tracking-tight cursor-pointer"
                         >
                           <span>{tag}</span>
                           <X size={10} />
                         </button>
                       ))}
                     </div>
                   )}

                   <div className="p-2 flex flex-wrap gap-1.5 max-h-48 overflow-y-auto">
                     {filteredTrendingTags.map((item) => {
                       const isSelected = selectedInterests.includes(item.label);
                       return (
                         <button
                           key={item.label}
                           type="button"
                           onClick={() => toggleHeaderInterest(item.label)}
                           className={`px-2.5 py-1 text-[10px] font-bold border rounded-[4px] transition-all flex items-center gap-1.5 cursor-pointer ${
                             isSelected
                               ? 'bg-[#fb8a55]/20 border-[#fb8a55] text-[#fb8a55]'
                               : 'bg-[#21232a] text-gray-200 hover:text-white border-white/15 hover:border-[#fb8a55]/50'
                           }`}
                         >
                           {item.isInterest && <Sparkles size={10} className="text-[#fb8a55] shrink-0" />}
                           <span>{item.label}</span>
                           <span className="text-[8px] font-mono text-gray-400 tabular-nums">
                             {item.heat}
                           </span>
                         </button>
                       );
                     })}

                     {searchQuery.trim() &&
                       !filteredTrendingTags.some(
                         (t) =>
                           t.label.replace(/^#/, '').toLowerCase() ===
                           searchQuery.trim().replace(/^#/, '').toLowerCase()
                       ) && (
                         <button
                           type="button"
                           onClick={() => {
                             const val = searchQuery.trim();
                             const formatted = val.startsWith('#') || val.startsWith('@') ? val : `#${val}`;
                             toggleHeaderInterest(formatted);
                             setSearchQuery('');
                           }}
                           className="px-2.5 py-1 text-[10px] font-black border border-dashed border-[#fb8a55]/60 text-[#fb8a55] hover:bg-[#fb8a55]/15 rounded-[4px] transition-colors flex items-center gap-1 cursor-pointer"
                         >
                           <Plus size={10} /> Add #{searchQuery.trim().replace(/^#/, '')}
                         </button>
                       )}
                   </div>

                   {(selectedInterests.length > 0 || searchQuery.trim()) && (
                     <div className="px-3 py-2 bg-[#121316] flex items-center justify-between gap-2">
                       <span className="text-[10px] text-gray-400 font-bold tabular-nums">
                         {selectedInterests.length > 0
                           ? `${selectedInterests.length} interest${selectedInterests.length > 1 ? 's' : ''} queued`
                           : 'Press Enter or click Search'}
                       </span>
                       <button
                         type="button"
                         onClick={() => {
                           const combined = Array.from(
                             new Set([
                               ...selectedInterests,
                               ...searchQuery
                                 .split(',')
                                 .map((s) => s.trim())
                                 .filter(Boolean),
                             ])
                           );
                           if (combined.length > 0) {
                             navigate(`/search?q=${encodeURIComponent(combined.join(','))}`);
                             setIsSearchFocused(false);
                             setSearchQuery('');
                           }
                         }}
                         className="px-3 py-1 rounded-[4px] bg-[#fb8a55] hover:bg-[#ffa57a] text-black text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                       >
                         Apply & Search
                       </button>
                     </div>
                   )}
                 </div>
               )}
             </div>

             {/* Separate Add Content (+) Trigger Without Background Container */}
             <div className="relative shrink-0" ref={postMenuRef}>
               <button
                 type="button"
                 onClick={() => {
                   setIsPostMenuOpen(!isPostMenuOpen);
                   setIsContentOpen(false);
                   setIsNotificationsOpen(false);
                   setIsSearchFocused(false);
                 }}
                 className={`h-10 px-2 rounded-[5px] bg-transparent transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                   isPostMenuOpen
                     ? 'text-[#fb8a55]'
                     : 'text-gray-200 hover:text-[#fb8a55] hover:bg-white/[0.06]'
                 }`}
                 title="Add Content"
               >
                 <Plus size={19} />
                 <ChevronDown size={11} className={`transition-transform duration-200 ${isPostMenuOpen ? 'rotate-180' : ''}`} />
               </button>

               {isPostMenuOpen && (
                 <div className="fixed left-4 right-4 top-[78px] md:absolute md:top-full md:left-auto md:right-0 md:mt-3 md:w-[440px] bg-[#1a1e28] border border-white/10 rounded-[6px] shadow-[0_24px_60px_rgba(0,0,0,0.75)] overflow-hidden z-50 animate-in fade-in zoom-in-95 origin-top-right divide-y divide-white/10">
                   {/* Menu Header */}
                   <div className="flex items-center justify-between px-4 py-3 bg-[#151820]">
                     <div>
                       <span className="text-[11px] font-black text-white uppercase tracking-widest block">Add Content</span>
                       <span className="text-[10px] text-gray-400">Select format or Intimacy in drop menu & start publishing</span>
                     </div>
                     <button
                       type="button"
                       onClick={() => {
                         setIsPostMenuOpen(false);
                         setIsTicketDropdownOpen(false);
                       }}
                       className="p-1 rounded-[4px] text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                     >
                       <X size={14} />
                     </button>
                   </div>

                   {/* 2-Button Primary Mode Switch: 1) Post Content  2) Intimacy */}
                   <div className="p-2.5 grid grid-cols-2 gap-2 bg-[#151820]">
                     <button
                       type="button"
                       onClick={() => {
                         setCreateMenuSection('content');
                         if (selectedAddTarget.startsWith('intimacy:')) {
                           setSelectedAddTarget('POST');
                         }
                         setIsTicketDropdownOpen(false);
                       }}
                       className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-[5px] text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                         createMenuSection === 'content'
                           ? 'bg-[#fb8a55] text-[#14161e] shadow-md shadow-[#fb8a55]/25'
                           : 'bg-[#232836] text-gray-300 hover:text-white'
                       }`}
                     >
                       <PlusCircle size={13} />
                       <span>Post Content</span>
                     </button>
                     <button
                       type="button"
                       onClick={() => {
                         setCreateMenuSection('intimacy');
                         if (!selectedAddTarget.startsWith('intimacy:')) {
                           setSelectedAddTarget('intimacy:PHOTO');
                         }
                         setIsTicketDropdownOpen(false);
                       }}
                       className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-[5px] text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                         createMenuSection === 'intimacy'
                           ? 'bg-pink-500 text-white shadow-md shadow-pink-500/25'
                           : 'bg-[#232836] text-pink-300 hover:bg-pink-500/15'
                       }`}
                     >
                       <Heart size={13} fill={createMenuSection === 'intimacy' ? 'currentColor' : 'none'} />
                       <span>Intimacy</span>
                     </button>
                   </div>

                   {/* Drop Menu with Contextual Intimacy Circle Selector + Publishing CTA */}
                   <div className="p-3 bg-[#1a1e28] space-y-2.5">
                     <div className="flex items-center justify-between gap-2">
                       <label htmlFor="add-content-target-select" className="text-[9px] font-black uppercase tracking-widest text-gray-400">
                         {createMenuSection === 'intimacy' ? 'Intimacy Format & Circle' : 'Content Drop Menu'}
                       </label>
                       <span className={`text-[9px] font-black uppercase tracking-wider ${createMenuSection === 'intimacy' ? 'text-pink-400' : 'text-[#fb8a55]'}`}>
                         {createMenuSection === 'intimacy'
                           ? INTIMACY_CIRCLES.find((c) => c.id === selectedIntimacyCircle)?.name || 'Select Circle'
                           : 'Public / Unlocks'}
                       </span>
                     </div>

                     <div className="relative">
                       <select
                         id="add-content-target-select"
                         value={selectedAddTarget}
                         onChange={(e) => {
                           const val = e.target.value;
                           setSelectedAddTarget(val);
                           setCreateMenuSection(val.startsWith('intimacy:') ? 'intimacy' : 'content');
                         }}
                         className="w-full bg-[#232836] border border-white/10 hover:border-[#fb8a55]/60 focus:border-[#fb8a55] rounded-[5px] py-2.5 pl-3 pr-8 text-xs font-black text-white outline-none appearance-none cursor-pointer transition-colors"
                       >
                         {createMenuSection === 'content' ? (
                           <>
                             <option value="POST">Standard Post — Text & updates</option>
                             <option value="PHOTO">Photo Set — Gallery & shots</option>
                             <option value="VIDEO">Video Upload — HD long-form</option>
                             <option value="SHORT">Shorts — Vertical clips</option>
                             <option value="COMIC">Comic Strip — Multi-panel</option>
                             <option value="COLLECTION">Collection — Store & packs</option>
                             <option value="POLL:pointer_ticket">Ticket — Pointer Ticket</option>
                             <option value="POLL:ticket_pool">Ticket — Ticket Pool</option>
                             <option value="POLL:standard">Ticket — Standard Poll</option>
                             <option value="RESOURCE">Knowledge Book — Resource</option>
                           </>
                         ) : (
                           <>
                             <option value="intimacy:PHOTO">Intimacy — Circle Photo</option>
                             <option value="intimacy:VIDEO">Intimacy — Circle Video</option>
                             <option value="intimacy:SHORT">Intimacy — Circle Short</option>
                             <option value="intimacy:POST">Intimacy — Circle Note</option>
                             <option value="intimacy:POLL:pointer_ticket">Intimacy — Pointer Ticket</option>
                             <option value="intimacy:POLL:ticket_pool">Intimacy — Ticket Pool</option>
                           </>
                         )}
                       </select>
                       <ChevronDown size={14} className={`absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none ${createMenuSection === 'intimacy' ? 'text-pink-400' : 'text-[#fb8a55]'}`} />
                     </div>

                     {/* Interactive Intimacy Selection when Intimacy Button is Active */}
                     {createMenuSection === 'intimacy' && (
                       <div className="rounded-[5px] bg-[#151820] border border-pink-500/35 p-2.5 space-y-2 animate-in fade-in duration-150">
                         <div className="flex items-center justify-between gap-2">
                           <span className="text-[9px] font-black uppercase tracking-widest text-pink-300 flex items-center gap-1.5">
                             <CircleDot size={11} /> Select Intimacy Circle
                           </span>
                           <span className="text-[9px] font-bold text-gray-400">Required for Intimacy drop</span>
                         </div>
                         <div className="grid grid-cols-2 gap-1.5">
                           {INTIMACY_CIRCLES.map((circle) => {
                             const active = selectedIntimacyCircle === circle.id;
                             return (
                               <button
                                 key={circle.id}
                                 type="button"
                                 onClick={() => setSelectedIntimacyCircle(circle.id)}
                                 className={`px-2.5 py-2 rounded-[4px] text-left transition-all flex items-center justify-between gap-1.5 cursor-pointer ${
                                   active
                                     ? 'bg-pink-500/25 text-white'
                                     : 'bg-[#1a1e28] text-gray-300 hover:bg-pink-500/15 hover:text-white'
                                 }`}
                               >
                                 <span className="text-[10px] font-black truncate">{circle.name}</span>
                                 <span className="text-[8px] font-mono text-pink-300 shrink-0 tabular-nums">{circle.members}</span>
                               </button>
                             );
                           })}
                         </div>
                       </div>
                     )}

                     <button
                       type="button"
                       onClick={handleStartSelectedPublishing}
                       className={`w-full py-2.5 px-4 rounded-[5px] text-[11px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer whitespace-nowrap ${
                         createMenuSection === 'intimacy'
                           ? 'bg-pink-500 hover:bg-pink-400 text-white shadow-pink-500/20'
                           : 'bg-[#fb8a55] hover:bg-[#ffa57a] text-[#14161e] shadow-[#fb8a55]/20'
                       }`}
                     >
                       {createMenuSection === 'intimacy' ? <Heart size={14} fill="currentColor" /> : <PlusCircle size={14} />}
                       <span>
                         {createMenuSection === 'intimacy'
                           ? `Start Publishing · ${INTIMACY_CIRCLES.find((c) => c.id === selectedIntimacyCircle)?.name || 'Circle'}`
                           : 'Start Post Publishing'}
                       </span>
                     </button>
                   </div>

                   {createMenuSection === 'content' ? (
                     <>
                       {/* Section 1: Post Content Formats */}
                       <div className="p-3 space-y-2">
                         <div className="px-1 text-[9px] font-black uppercase tracking-widest text-gray-400">
                           Quick Format Picks
                         </div>
                         <div className="grid grid-cols-2 gap-1.5">
                           {[
                             { type: 'POST' as PostType, label: 'Standard Post', desc: 'Updates & text', icon: FileText },
                             { type: 'PHOTO' as PostType, label: 'Photo Set', desc: 'Gallery & shots', icon: ImageIcon },
                             { type: 'VIDEO' as PostType, label: 'Video Upload', desc: 'HD long-form', icon: Film },
                             { type: 'SHORT' as PostType, label: 'Shorts', desc: 'Vertical clips', icon: Smartphone },
                             { type: 'COMIC' as PostType, label: 'Comic Strip', desc: 'Multi-panel', icon: BookOpen },
                             { type: 'COLLECTION' as PostType, label: 'Collection', desc: 'Store & packs', icon: ShoppingBag },
                           ].map((item) => {
                             const isHighlighted = selectedAddTarget === item.type;
                             return (
                               <button
                                 key={item.type}
                                 type="button"
                                 onClick={() => {
                                   setSelectedAddTarget(item.type);
                                   handleOpenCreator(item.type);
                                 }}
                                 className={`flex items-center gap-2.5 p-2 rounded-[4px] transition-all text-left group cursor-pointer ${
                                   isHighlighted
                                     ? 'bg-[#2a3040]'
                                     : 'bg-[#232836]/75 hover:bg-[#232836]'
                                 }`}
                               >
                                 <div className="w-7 h-7 rounded-[4px] bg-[#151820] flex items-center justify-center text-gray-300 group-hover:text-[#fb8a55] shrink-0 transition-colors">
                                   <item.icon size={14} />
                                 </div>
                                 <div className="min-w-0">
                                   <span className="text-[11px] font-bold text-white block leading-tight truncate">{item.label}</span>
                                   <span className="text-[9px] text-gray-400 block truncate">{item.desc}</span>
                                 </div>
                               </button>
                             );
                           })}
                         </div>
                       </div>

                       {/* Unified Single-Button Ticket Drop Menu */}
                       <div className="p-3 space-y-2 bg-[#151820]">
                         <button
                           type="button"
                           onClick={() => setIsTicketDropdownOpen((prev) => !prev)}
                           aria-expanded={isTicketDropdownOpen}
                           className="w-full flex items-center justify-between gap-3 p-2.5 rounded-[5px] bg-[#fb8a55]/15 hover:bg-[#fb8a55]/25 transition-all text-left cursor-pointer"
                         >
                           <div className="flex items-center gap-2.5 min-w-0">
                             <div className="w-8 h-8 rounded-[4px] bg-[#fb8a55]/20 flex items-center justify-center text-[#fb8a55] shrink-0">
                               <Ticket size={15} />
                             </div>
                             <div className="min-w-0">
                               <span className="text-xs font-black text-white block leading-tight uppercase tracking-wide">
                                 Add Ticket
                               </span>
                               <span className="text-[10px] text-gray-300 block truncate">
                                 Pointer Ticket, Ticket Pool & Community Poll
                               </span>
                             </div>
                           </div>
                           <ChevronDown
                             size={15}
                             className={`text-[#fb8a55] shrink-0 transition-transform duration-200 ${
                               isTicketDropdownOpen ? 'rotate-180' : ''
                             }`}
                           />
                         </button>

                         {isTicketDropdownOpen && (
                           <div className="rounded-[5px] bg-[#1a1e28] divide-y divide-white/10 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
                             <button
                               type="button"
                               onClick={() => handleOpenCreator('POLL', 'pointer_ticket')}
                               className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 hover:bg-[#fb8a55]/10 transition-colors text-left cursor-pointer"
                             >
                               <div className="flex items-center gap-2.5 min-w-0">
                                 <Target size={14} className="text-[#fb8a55] shrink-0" />
                                 <div className="min-w-0">
                                   <span className="text-[11px] font-black text-white block">Pointer Ticket</span>
                                   <span className="text-[9px] text-gray-400 block truncate">Image pointer with head sections</span>
                                 </div>
                               </div>
                               <span className="text-[9px] font-black uppercase text-[#fb8a55]">Select</span>
                             </button>
                             <button
                               type="button"
                               onClick={() => handleOpenCreator('POLL', 'ticket_pool')}
                               className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 hover:bg-emerald-500/10 transition-colors text-left cursor-pointer"
                             >
                               <div className="flex items-center gap-2.5 min-w-0">
                                 <Ticket size={14} className="text-emerald-400 shrink-0" />
                                 <div className="min-w-0">
                                   <span className="text-[11px] font-bold text-white block">Ticket Pool</span>
                                   <span className="text-[9px] text-gray-400 block truncate">One-choice LSC pot</span>
                                 </div>
                               </div>
                               <span className="text-[9px] font-black uppercase text-emerald-400">Select</span>
                             </button>
                             <button
                               type="button"
                               onClick={() => handleOpenCreator('POLL', 'standard')}
                               className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 hover:bg-white/[0.06] transition-colors text-left cursor-pointer"
                             >
                               <div className="flex items-center gap-2.5 min-w-0">
                                 <BarChart2 size={14} className="text-gray-300 shrink-0" />
                                 <div className="min-w-0">
                                   <span className="text-[11px] font-bold text-white block">Standard Poll</span>
                                   <span className="text-[9px] text-gray-400 block truncate">Quick community vote</span>
                                 </div>
                               </div>
                               <span className="text-[9px] font-black uppercase text-gray-400">Select</span>
                             </button>
                           </div>
                         )}
                       </div>

                       {/* Quick Creator Workspace Footer */}
                       <div className="p-2.5 grid grid-cols-2 gap-1.5 bg-[#151820]">
                         <button
                           type="button"
                           onClick={() => handleOpenCreator('RESOURCE')}
                           className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-[4px] bg-[#232836] hover:bg-[#2a3040] text-gray-200 text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                         >
                           <BookOpen size={12} /> Knowledge
                         </button>
                         <button
                           type="button"
                           onClick={() => { navigate('/manage-content'); setIsPostMenuOpen(false); }}
                           className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-[4px] bg-[#232836] hover:bg-[#2a3040] text-gray-200 text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                         >
                           <LayoutGrid size={12} /> Studio
                         </button>
                       </div>
                     </>
                   ) : (
                     <>
                       {/* Intimacy Creation Section */}
                       <div className="p-3 space-y-2.5 bg-[#1a1e28]">
                         <div className="px-1 text-[9px] font-black uppercase tracking-widest text-pink-300">
                           Intimacy Circle Drops
                         </div>
                         <div className="grid grid-cols-2 gap-1.5">
                           {[
                             { type: 'PHOTO' as PostType, label: 'Intimacy Photo', desc: 'Circle gallery drop', icon: ImageIcon },
                             { type: 'VIDEO' as PostType, label: 'Intimacy Video', desc: 'Private HD session', icon: Film },
                             { type: 'SHORT' as PostType, label: 'Intimacy Short', desc: 'Vertical circle clip', icon: Smartphone },
                             { type: 'POST' as PostType, label: 'Circle Note', desc: 'Subscribers update', icon: Heart },
                           ].map((item) => (
                             <button
                               key={item.type}
                               type="button"
                               onClick={() => handleIntimacyPost(item.type)}
                               className="flex items-center gap-2.5 p-2 rounded-[4px] bg-[#232836] hover:bg-pink-500/20 transition-all text-left group cursor-pointer"
                             >
                               <div className="w-7 h-7 rounded-[4px] bg-[#151820] flex items-center justify-center text-pink-300 group-hover:text-white shrink-0 transition-colors">
                                 <item.icon size={14} />
                               </div>
                               <div className="min-w-0">
                                 <span className="text-[11px] font-bold text-white block leading-tight truncate">{item.label}</span>
                                 <span className="text-[9px] text-pink-200/70 block truncate">{item.desc}</span>
                               </div>
                             </button>
                           ))}
                         </div>

                         {/* Unified Add Ticket Drop Menu inside Intimacy as well */}
                         <button
                           type="button"
                           onClick={() => setIsTicketDropdownOpen((prev) => !prev)}
                           aria-expanded={isTicketDropdownOpen}
                           className="w-full flex items-center justify-between gap-3 p-2.5 rounded-[5px] bg-pink-500/15 hover:bg-pink-500/25 transition-all text-left cursor-pointer"
                         >
                           <div className="flex items-center gap-2.5 min-w-0">
                             <div className="w-8 h-8 rounded-[4px] bg-pink-500/20 flex items-center justify-center text-pink-300 shrink-0">
                               <Ticket size={15} />
                             </div>
                             <div className="min-w-0">
                               <span className="text-xs font-black text-white block leading-tight uppercase tracking-wide">
                                 Add Ticket
                               </span>
                               <span className="text-[10px] text-pink-200/80 block truncate">
                                 Intimacy Pointer, Ticket Pool & Poll
                               </span>
                             </div>
                           </div>
                           <ChevronDown
                             size={15}
                             className={`text-pink-300 shrink-0 transition-transform duration-200 ${
                               isTicketDropdownOpen ? 'rotate-180' : ''
                             }`}
                           />
                         </button>

                         {isTicketDropdownOpen && (
                           <div className="rounded-[5px] bg-[#151820] divide-y divide-white/10 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
                             <button
                               type="button"
                               onClick={() => handleIntimacyPost('POLL', 'pointer_ticket')}
                               className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 hover:bg-pink-500/10 transition-colors text-left cursor-pointer"
                             >
                               <div className="flex items-center gap-2.5 min-w-0">
                                 <Target size={14} className="text-pink-400 shrink-0" />
                                 <span className="text-[11px] font-black text-white">Intimacy Pointer Ticket</span>
                               </div>
                               <span className="text-[9px] font-black uppercase text-pink-300">Select</span>
                             </button>
                             <button
                               type="button"
                               onClick={() => handleIntimacyPost('POLL', 'ticket_pool')}
                               className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 hover:bg-pink-500/10 transition-colors text-left cursor-pointer"
                             >
                               <div className="flex items-center gap-2.5 min-w-0">
                                 <Ticket size={14} className="text-emerald-400 shrink-0" />
                                 <span className="text-[11px] font-bold text-white">Intimacy Ticket Pool</span>
                               </div>
                               <span className="text-[9px] font-black uppercase text-emerald-400">Select</span>
                             </button>
                             <button
                               type="button"
                               onClick={() => handleIntimacyPost('POLL', 'standard')}
                               className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 hover:bg-pink-500/10 transition-colors text-left cursor-pointer"
                             >
                               <div className="flex items-center gap-2.5 min-w-0">
                                 <BarChart2 size={14} className="text-gray-300 shrink-0" />
                                 <span className="text-[11px] font-bold text-white">Intimacy Poll</span>
                               </div>
                               <span className="text-[9px] font-black uppercase text-gray-300">Select</span>
                             </button>
                           </div>
                         )}
                       </div>

                       <div className="p-2.5 bg-[#121316]">
                         <button
                           type="button"
                           onClick={() => { navigate('/intimacy'); setIsPostMenuOpen(false); }}
                           className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-[4px] border border-pink-500/30 bg-[#21232a] hover:bg-pink-500/20 text-pink-200 text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                         >
                           <Heart size={12} /> Open Intimacy Circles
                         </button>
                       </div>
                     </>
                   )}
                 </div>
               )}
             </div>
             </div>
         </div>

         {/* Right Edge Top Container (20% Transparency): Profile Banner w/ LSC + Notifications + Edge Settings Drop Menu */}
         <div className="hidden md:flex items-center gap-2 h-full bg-black/20 backdrop-blur-md pl-3 pr-2 shrink-0 mr-0">
             <div className="relative flex items-center gap-1.5 bg-[#1c202a]/85 rounded-[4px] overflow-visible transition-all">
                 {/* Pattern Background clipped to banner + color-matched thin accent line */}
                 <div className="absolute inset-0 overflow-hidden rounded-[4px] pointer-events-none">
                     <div
                       className="absolute inset-0 opacity-65 bg-cover bg-center"
                       style={{
                         backgroundImage: `url(${headerBannerTheme.imageUrl}), url(${SHATTER_IMAGES.sidePattern})`,
                       }}
                     />
                     <div className="absolute inset-0 bg-[#151820]/55" />
                     <div
                       className="absolute inset-x-0 bottom-0 h-[1.5px]"
                       style={{
                         backgroundColor: headerBannerTheme.accent,
                         boxShadow: `0 0 8px ${headerBannerTheme.accent}66`,
                       }}
                     />
                 </div>

                 {/* Direct Profile Banner Navigation + LSC Replacing Profile Label (No Dropdown Menu) */}
                 <div className="relative z-10 flex items-center gap-2.5 pl-1.5 pr-2 py-1.5">
                     <button
                        type="button"
                        onClick={() => {
                          navigate(`/profile/${user.username}`);
                          setIsNotificationsOpen(false);
                          setIsHeaderSettingsOpen(false);
                        }}
                        className="relative shrink-0 cursor-pointer group"
                        title={`View ${user.displayName}'s Profile`}
                     >
                         <img
                            src={resolveSafeAvatarUrl(user.avatarUrl, user.username || user.displayName || 'creator')}
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = getShatterAvatar(user.username || 'creator');
                            }}
                            className="w-9 h-9 rounded-[3px] object-cover group-hover:ring-1 group-hover:ring-[#fb8a55] transition-all"
                            alt={user.displayName || user.username}
                            referrerPolicy="no-referrer"
                         />
                         <span
                            className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-[#1c202a] ${
                              chatStatus === 'online'
                                ? 'bg-emerald-500'
                                : chatStatus === 'busy'
                                  ? 'bg-amber-400'
                                  : 'bg-gray-500'
                            }`}
                          />
                     </button>

                     <div className="flex flex-col justify-center min-w-0">
                         <button
                            type="button"
                            onClick={() => {
                              navigate(`/profile/${user.username}`);
                              setIsNotificationsOpen(false);
                              setIsHeaderSettingsOpen(false);
                            }}
                            className="group flex items-center gap-1.5 min-w-0 text-left cursor-pointer"
                            title={`View ${user.displayName}'s Profile`}
                         >
                             <span className="text-[11px] font-black text-white uppercase tracking-tight leading-none truncate max-w-[115px] group-hover:text-[#fb8a55] transition-colors drop-shadow">
                                 {user.displayName}
                             </span>
                             <span className="px-1.5 py-[2px] bg-black/50 rounded-[2px] text-[8px] font-black text-gray-100 uppercase tracking-wider tabular-nums shrink-0 leading-none">
                                 LVL {user.level || 65}
                             </span>
                         </button>
                         <button
                           type="button"
                           onClick={(e) => {
                             e.stopPropagation();
                             navigate('/points');
                             setIsNotificationsOpen(false);
                             setIsHeaderSettingsOpen(false);
                           }}
                           className="mt-1 bg-transparent hover:opacity-80 transition-opacity flex items-center gap-1 self-start cursor-pointer whitespace-nowrap leading-none"
                           title="LSC Points, Agenda Missions & Profit Approval"
                         >
                           <Zap size={10} fill="currentColor" className="text-[#fb8a55] shrink-0" />
                           <span className="text-[10px] font-black text-[#fb8a55] tabular-nums">
                             {(user.walletBalance || 0).toLocaleString()} LSC
                           </span>
                         </button>
                     </div>
                 </div>

                 {/* Integrated Notification Button */}
                 <div className="relative z-10 pr-1" ref={notificationsRef}>
                     <button 
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsNotificationsOpen(!isNotificationsOpen);
                          setIsHeaderSettingsOpen(false);
                          setIsPostMenuOpen(false);
                          setIsContentOpen(false);
                        }} 
                        className={`p-2 rounded-[3px] transition-all relative cursor-pointer ${
                          isNotificationsOpen
                            ? 'bg-[#fb8a55] text-[#14161e]'
                            : 'text-gray-200 hover:text-white hover:bg-white/10'
                        }`}
                        title="Notifications"
                     >
                         <Bell size={16} />
                         {unreadNotifs > 0 && (
                             <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full ring-2 ring-[#1c202a]" />
                         )}
                     </button>
                     {isNotificationsOpen && (
                         <div className="absolute top-full right-0 mt-3 w-80 bg-[#1a1e28] rounded-[5px] shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 divide-y divide-white/10">
                             <div className="p-3 flex items-center gap-2 bg-[#151820]">
                                 <Activity size={14} className="text-[#fb8a55]"/>
                                 <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Recent Activity</h3>
                             </div>
                             <div className="max-h-80 overflow-y-auto no-scrollbar p-2 space-y-2">
                                {notificationFeed.map(n => {
                                    const { icon: Icon, color, bg } = getNotifIconInfo(n.type);
                                    const isUnread = !n.read;
                                    return (
                                        <div 
                                            key={n.id} 
                                            onClick={() => { navigate(n.targetPath || '/notifications'); setIsNotificationsOpen(false); }}
                                            className={`group flex items-start gap-3 p-3 rounded-[5px] transition-all cursor-pointer relative overflow-hidden hover:bg-[#242936] ${!isUnread ? 'bg-[#151820]' : 'bg-[#222634]'}`}
                                         >
                                             <div className="relative shrink-0 mt-1">
                                                 <div className={`w-10 h-10 rounded-[5px] flex items-center justify-center ${bg} bg-[#151820]`}>
                                                     <Icon size={18} className={color} />
                                                 </div>
                                             </div>
                                             
                                             <div className="flex-1 min-w-0 pt-0.5">
                                                 {n.reasonTag && (
                                                   <span className={`inline-block mb-1 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                                                     n.type === 'intimacy' ? 'bg-pink-500/20 text-pink-300' : 'bg-[#fb8a55]/20 text-[#fb8a55]'
                                                   }`}>
                                                     {n.reasonTag}
                                                   </span>
                                                 )}
                                                 <p className="text-[10px] text-gray-200 leading-snug font-medium mb-1">
                                                   {n.user && <span className="font-black text-white mr-1">@{n.user}</span>}
                                                   {n.content}
                                                 </p>
                                                 <p className="text-[8px] text-gray-500 font-bold uppercase tracking-widest">{n.time}</p>
                                             </div>

                                             <div className="shrink-0 w-10 h-10 rounded-[5px] overflow-hidden">
                                                 <img src={n.image || getShatterImage(`notif_${n.id}`)} referrerPolicy="no-referrer" className="w-full h-full object-cover" alt="" />
                                             </div>
                                         </div>
                                    );
                                })}
                             </div>
                             <button type="button" onClick={() => { navigate('/notifications'); setIsNotificationsOpen(false); }} className="w-full py-3 bg-[#151820] text-[10px] font-black uppercase text-white hover:text-[#fb8a55] transition-colors cursor-pointer">View All Hub</button>
                         </div>
                     )}
                 </div>
             </div>

             {/* Chat Bar Settings Drop Menu Moved to Header Edge Side (Old Preference Buttons) */}
             <div className="relative z-20 shrink-0" ref={headerSettingsRef}>
                 <button
                   type="button"
                   onClick={(e) => {
                     e.stopPropagation();
                     setIsHeaderSettingsOpen((prev) => !prev);
                     setIsNotificationsOpen(false);
                     setIsPostMenuOpen(false);
                     setIsContentOpen(false);
                   }}
                   className={`p-2 rounded-[4px] flex items-center justify-center transition-colors cursor-pointer ${
                     isHeaderSettingsOpen
                       ? 'bg-[#fb8a55] text-[#14161e]'
                       : 'bg-transparent text-gray-200 hover:text-[#fb8a55] hover:bg-white/10'
                   }`}
                   title="Preferences & Settings"
                   aria-expanded={isHeaderSettingsOpen}
                 >
                   <Settings size={16} />
                 </button>

                 {isHeaderSettingsOpen && (
                   <div className="absolute top-full right-0 mt-3 w-72 bg-[#1a1e28] rounded-[6px] shadow-[0_24px_60px_rgba(0,0,0,0.8)] z-50 overflow-hidden animate-in fade-in zoom-in-95 origin-top-right divide-y divide-white/10">
                     {/* Content Preference Buttons: Dating Sanctuary vs Naughty Mode */}
                     <div className="p-3 bg-[#151820] space-y-2">
                       <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 block">
                         Content Preference
                       </span>
                       <div className="grid grid-cols-2 gap-1.5">
                         <button
                           type="button"
                           onClick={() => {
                             handleModeChange('dating');
                             setIsHeaderSettingsOpen(false);
                           }}
                           className={`py-2 px-2.5 rounded-[4px] text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                             currentMode === 'dating'
                               ? 'bg-[#fb8a55] text-[#14161e]'
                               : 'bg-[#232836] text-gray-300 hover:text-white'
                           }`}
                         >
                           <Heart size={12} fill={currentMode === 'dating' ? 'currentColor' : 'none'} />
                           <span>Dating Sanctuary</span>
                         </button>
                         <button
                           type="button"
                           onClick={() => {
                             handleModeChange('adult');
                             setIsHeaderSettingsOpen(false);
                           }}
                           className={`py-2 px-2.5 rounded-[4px] text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                             currentMode === 'adult'
                               ? 'bg-red-600 text-white'
                               : 'bg-[#232836] text-gray-300 hover:text-red-300'
                           }`}
                         >
                           <Flame size={12} fill={currentMode === 'adult' ? 'currentColor' : 'none'} />
                           <span>Naughty</span>
                         </button>
                       </div>
                     </div>

                     {/* Online Status Preference Buttons */}
                     <div className="p-3 space-y-2">
                       <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 block">
                         Online Status
                       </span>
                       <div className="grid grid-cols-3 gap-1.5">
                         <button
                           type="button"
                           onClick={() => handleStatusChange('online')}
                           className={`py-1.5 px-2 rounded-[4px] text-[10px] font-black uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                             chatStatus === 'online'
                               ? 'bg-emerald-500 text-[#14161e]'
                               : 'bg-[#232836] text-gray-300 hover:text-white'
                           }`}
                         >
                           <Circle size={8} fill="currentColor" /> Online
                         </button>
                         <button
                           type="button"
                           onClick={() => handleStatusChange('busy')}
                           className={`py-1.5 px-2 rounded-[4px] text-[10px] font-black uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                             chatStatus === 'busy'
                               ? 'bg-amber-400 text-[#14161e]'
                               : 'bg-[#232836] text-gray-300 hover:text-white'
                           }`}
                         >
                           <Circle size={8} fill="currentColor" /> Busy
                         </button>
                         <button
                           type="button"
                           onClick={() => handleStatusChange('hidden')}
                           className={`py-1.5 px-2 rounded-[4px] text-[10px] font-black uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                             chatStatus === 'hidden'
                               ? 'bg-gray-300 text-[#14161e]'
                               : 'bg-[#232836] text-gray-300 hover:text-white'
                           }`}
                         >
                           <EyeOff size={10} /> Hidden
                         </button>
                       </div>
                     </div>

                     {/* Theme Preference Buttons */}
                     <div className="p-3 space-y-2">
                       <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 block">
                         Theme
                       </span>
                       <div className="grid grid-cols-2 gap-1.5">
                         <button
                           type="button"
                           onClick={() => setTheme('dark')}
                           className={`py-1.5 px-2.5 rounded-[4px] text-[10px] font-black uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                             theme === 'dark'
                               ? 'bg-white text-[#14161e]'
                               : 'bg-[#232836] text-gray-300 hover:text-white'
                           }`}
                         >
                           <Moon size={12} /> Dark
                         </button>
                         <button
                           type="button"
                           onClick={() => setTheme('light')}
                           className={`py-1.5 px-2.5 rounded-[4px] text-[10px] font-black uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                             theme === 'light'
                               ? 'bg-white text-[#14161e]'
                               : 'bg-[#232836] text-gray-300 hover:text-white'
                           }`}
                         >
                           <Sun size={12} /> Light
                         </button>
                       </div>
                     </div>

                     {/* Classic Quick Preferences & Navigation Links */}
                     <div className="p-2 space-y-1">
                       <button
                         type="button"
                         onClick={() => {
                           navigate(`/profile/${user.username}`);
                           setIsHeaderSettingsOpen(false);
                         }}
                         className="w-full px-3 py-2 rounded-[4px] bg-transparent hover:bg-[#232836] flex items-center gap-2.5 text-xs font-bold text-gray-200 transition-colors cursor-pointer"
                       >
                         <User size={14} className="text-[#fb8a55]" />
                         <span>View Profile</span>
                       </button>

                       <button
                         type="button"
                         onClick={() => {
                           navigate(`/profile/${user.username}/settings`);
                           setIsHeaderSettingsOpen(false);
                         }}
                         className="w-full px-3 py-2 rounded-[4px] bg-transparent hover:bg-[#232836] flex items-center gap-2.5 text-xs font-bold text-gray-200 transition-colors cursor-pointer"
                       >
                         <Settings size={14} className="text-gray-300" />
                         <span>Account Settings</span>
                       </button>

                       <button
                         type="button"
                         onClick={() => {
                           navigate('/points');
                           setIsHeaderSettingsOpen(false);
                         }}
                         className="w-full px-3 py-2 rounded-[4px] bg-transparent hover:bg-[#232836] flex items-center gap-2.5 text-xs font-bold text-gray-200 transition-colors cursor-pointer"
                       >
                         <Zap size={14} className="text-[#fb8a55]" />
                         <span>Points &amp; Agenda</span>
                       </button>

                       <button
                         type="button"
                         onClick={() => {
                           navigate('/support');
                           setIsHeaderSettingsOpen(false);
                         }}
                         className="w-full px-3 py-2 rounded-[4px] bg-transparent hover:bg-[#232836] flex items-center gap-2.5 text-xs font-bold text-gray-200 transition-colors cursor-pointer"
                       >
                         <HelpCircle size={14} className="text-cyan-400" />
                         <span>Help Center</span>
                       </button>
                     </div>

                     <div className="p-2 bg-[#151820]">
                       <button
                         type="button"
                         onClick={() => {
                           setIsHeaderSettingsOpen(false);
                           onLogout();
                         }}
                         className="w-full px-3 py-2 rounded-[4px] bg-red-600/15 hover:bg-red-600 text-red-300 hover:text-white flex items-center justify-center gap-2 text-[11px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                       >
                         <LogOut size={13} />
                         <span>Sign Out</span>
                       </button>
                     </div>
                   </div>
                 )}
             </div>
         </div>
      </header>

      {/* Main Content Area with Screen 2 side pattern gutters (disabled for full-screen Random Cam) */}
      <main
        id="main-content"
        className={`flex-1 overflow-y-auto overflow-x-hidden no-scrollbar relative bg-side-pattern ${
          !location.pathname.startsWith('/random-cam') ? 'main-side-gutters pb-20 md:pb-14' : ''
        }`}
        style={{
          backgroundColor: '#151820',
          backgroundImage:
            "linear-gradient(180deg, rgba(21, 24, 32, 0.72) 0%, rgba(23, 26, 36, 0.86) 100%), url('/assets/aistudio/Screenshot_20261112_160559_Pinterest_5aa7dfc7.jpg')",
          backgroundSize: '420px auto',
          backgroundRepeat: 'repeat',
          backgroundPosition: 'center top',
        }}
        ref={scrollContainerRef}
      >
        {children}
      </main>

      {!location.pathname.startsWith('/random-cam') && (
        <>
          <ChatBar
            user={user}
            currentMode={currentMode}
            onModeChange={handleModeChange}
            onLogout={onLogout}
          />
          <BottomNav onCreateClick={handleMainCreateClick} onMenuClick={() => navigate(`/profile/${user.username}/settings`)} username={user.username} />
        </>
      )}
      </div>
    </div>
  );
};
