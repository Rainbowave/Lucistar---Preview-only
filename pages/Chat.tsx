
import React, { useState, useEffect, useRef } from 'react';
import { 
    Send, Image, Smile, MoreVertical, Search, Phone, Video, Info, 
    Flame, Heart, MessageCircle, DollarSign, Clock, Gift, LayoutGrid,
    UserMinus, Ban, Flag, Trash2, CheckCircle, Lock, Users, Shield, ArrowLeft, UserPlus,
    Globe, Gamepad2, Palette, Calendar, Sparkles, ShoppingBag, Coffee, Coins, Film, StickyNote, X,
    ClipboardList, CheckSquare, Square, Package, Upload, UserCheck
} from 'lucide-react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { authService } from '../services/authService';
import { db } from '../services/db';
import { api } from '../services/api';
import { getShatterAvatar, resolveSafeAvatarUrl } from '../utils/shatterMedia';
import { commissionsService, CommissionOrderDeliverable } from '../services/commissionsService';

interface Contact {
    id: number;
    name: string;
    avatar: string;
    lastMessage: string;
    time: string;
    unread: number;
    online: boolean;
    type: 'private' | 'circles';
    members?: number; // For circles
    isVerified?: boolean;
    category?: string; // For circle filtering
}

interface Message {
    id: number;
    text: string;
    sender: 'me' | 'them';
    time: string;
    type: 'text' | 'image' | 'paid' | 'gift' | 'content_share';
    price?: string;
    expiresIn?: string;
    isLocked?: boolean;
    senderName?: string; // For group chats
    avatar?: string;
    attachmentUrl?: string;
}

interface CommissionOrderPrompt {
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
    personaApplied?: boolean;
    sentContent?: CommissionOrderDeliverable[];
}

const Chat = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [activeChat, setActiveChat] = useState<Contact | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<'messages' | 'intimacy'>('messages');
    const [pendingCommissionOrder, setPendingCommissionOrder] = useState<CommissionOrderPrompt | null>(null);
    const [checkedReqs, setCheckedReqs] = useState<Record<number, boolean>>({});
    const [acceptedOrderIds, setAcceptedOrderIds] = useState<Record<string, boolean>>({});
    const [safetyNotice, setSafetyNotice] = useState<string | null>(null);
    const [sentDeliverables, setSentDeliverables] = useState<CommissionOrderDeliverable[]>([]);
    const [personaAppliedBanner, setPersonaAppliedBanner] = useState(false);
    
    // UI State
    const [isContextOpen, setIsContextOpen] = useState(false);
    const [showPaidConfig, setShowPaidConfig] = useState(false);
    const [msgPrice, setMsgPrice] = useState('');
    const [msgDuration, setMsgDuration] = useState('24h');
    const [isMobileListVisible, setIsMobileListVisible] = useState(true);

    // Content Picker State
    const [showContentPicker, setShowContentPicker] = useState(false);
    const [pickerTab, setPickerTab] = useState<'photos'|'videos'|'gifs'>('photos');
    const [pickerSearch, setPickerSearch] = useState('');
    const [contentResults, setContentResults] = useState<any[]>([]);
    const [isSearchingContent, setIsSearchingContent] = useState(false);
    const [isGlowing, setIsGlowing] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const currentUser = authService.getCurrentUser();
    const isNaughtyMode = currentUser?.contentPreference === 'adult';
    const accentColor = isNaughtyMode ? 'text-brand-500' : 'text-brand-second';
    const bgAccent = isNaughtyMode ? 'bg-brand-500' : 'bg-brand-second';
    const borderAccent = isNaughtyMode ? 'border-brand-500' : 'border-brand-second';

    useEffect(() => {
        // Load contacts and mock mixture of DMs and Circles
        const loadedContacts: Contact[] = [
            // Private Chats
            { id: 1, name: "Sarah_Noir", avatar: getShatterAvatar('comm_artist_1'), lastMessage: "Please review requirements before accepting.", time: "10m", unread: 2, online: true, type: 'private', isVerified: true },
            { id: 2, name: "GamerKing", avatar: getShatterAvatar('chat_2'), lastMessage: "Are you streaming tonight?", time: "1h", unread: 0, online: false, type: 'private', isVerified: false },
            { id: 3, name: "Velvet_Vixen", avatar: getShatterAvatar('chat_3'), lastMessage: "Sent you a tip!", time: "2h", unread: 0, online: true, type: 'private', isVerified: true },
            
            // New Default Circles
            { id: 100, name: "All Users", avatar: getShatterAvatar('chat_100'), lastMessage: "System: Welcome to the global chat.", time: "Now", unread: 0, online: true, type: 'circles', members: 15000, category: 'General' },
            { id: 101, name: "Gay", avatar: getShatterAvatar('chat_101'), lastMessage: "New events posted!", time: "5m", unread: 5, online: true, type: 'circles', members: 4500, category: 'Identity' },
            { id: 102, name: "Lesbian", avatar: getShatterAvatar('chat_102'), lastMessage: "Anyone going to the meetup?", time: "1h", unread: 2, online: true, type: 'circles', members: 3800, category: 'Identity' },
            { id: 103, name: "Bisexual", avatar: getShatterAvatar('chat_103'), lastMessage: "Check out this article.", time: "30m", unread: 0, online: true, type: 'circles', members: 4200, category: 'Identity' },
            { id: 104, name: "Trans", avatar: getShatterAvatar('chat_104'), lastMessage: "Support group meeting at 8.", time: "2h", unread: 8, online: true, type: 'circles', members: 2900, category: 'Identity' },
            { id: 105, name: "Queer", avatar: getShatterAvatar('chat_105'), lastMessage: "Happy Pride Month!", time: "1d", unread: 0, online: true, type: 'circles', members: 5100, category: 'Identity' },
        ];

        const navState = location.state as { commissionOrder?: CommissionOrderPrompt; orderPrompt?: string } | null;
        const paramCommissionId = searchParams.get('commissionId');
        let resolvedOrder: CommissionOrderPrompt | null = navState?.commissionOrder || null;

        if (!resolvedOrder && paramCommissionId) {
            const match = commissionsService.getCommissionById(paramCommissionId);
            if (match) {
                resolvedOrder = {
                    commissionId: match.id,
                    title: match.title,
                    artist: match.artist,
                    packageTier: 'Standard',
                    price: match.price,
                    deliveryTime: match.deliveryTime,
                    image: match.image,
                    requirements: match.requirements,
                };
            }
        }

        if (resolvedOrder) {
            const existing = loadedContacts.find(
                (c) => c.type === 'private' && c.name.toLowerCase() === resolvedOrder!.artist.username.toLowerCase()
            );
            const targetContact: Contact = existing || {
                id: 500 + resolvedOrder.commissionId,
                name: resolvedOrder.artist.username,
                avatar: resolvedOrder.artist.avatar,
                lastMessage: `Commission Requirements: ${resolvedOrder.title}`,
                time: "Now",
                unread: 1,
                online: true,
                type: 'private',
                isVerified: true,
            };
            const updatedContacts = existing
                ? loadedContacts
                : [targetContact, ...loadedContacts];

            setContacts(updatedContacts);
            const matchedStored = resolvedOrder.orderId
                ? commissionsService.getOrders().find((o) => o.orderId === resolvedOrder!.orderId)
                : undefined;
            setPendingCommissionOrder({
                ...resolvedOrder,
                provideAsPersona: resolvedOrder.provideAsPersona ?? matchedStored?.provideAsPersona ?? false,
                personaApplied: matchedStored?.personaApplied ?? resolvedOrder.personaApplied ?? false,
                sentContent: matchedStored?.sentContent ?? resolvedOrder.sentContent ?? [],
            });
            setSentDeliverables(matchedStored?.sentContent ?? resolvedOrder.sentContent ?? []);
            setPersonaAppliedBanner(Boolean(matchedStored?.personaApplied ?? resolvedOrder.personaApplied));
            if (matchedStored?.acceptedInChat) {
                const key = `${resolvedOrder.commissionId}_${resolvedOrder.orderId || 'new'}`;
                setAcceptedOrderIds((prev) => ({ ...prev, [key]: true }));
            }
            const defaultChecks: Record<number, boolean> = {};
            resolvedOrder.requirements.forEach((_, idx) => { defaultChecks[idx] = false; });
            setCheckedReqs(defaultChecks);
            setActiveTab('messages');
            setActiveChat(targetContact);
            setIsMobileListVisible(false);
        } else {
            setContacts(loadedContacts);
        }
    }, [location.state, searchParams]);

    useEffect(() => {
        if (activeChat) {
            const isOrderChat =
                pendingCommissionOrder &&
                pendingCommissionOrder.artist.username.toLowerCase() === activeChat.name.toLowerCase();

            const initialMessages: Message[] = isOrderChat
                ? [
                    {
                        id: 1,
                        text: `Hi! Thanks for reaching out about "${pendingCommissionOrder.title}" (${pendingCommissionOrder.packageTier} · $${pendingCommissionOrder.price}). Please review my artist requirements below and accept the order to get started.`,
                        sender: 'them',
                        senderName: activeChat.name,
                        time: 'Just now',
                        type: 'text',
                        avatar: activeChat.avatar,
                    },
                ]
                : [
                    { id: 1, text: activeChat.type === 'circles' ? "Welcome to the circle!" : "Hey! How's it going?", sender: 'them', senderName: activeChat.type === 'circles' ? 'Mod' : activeChat.name, time: '10:30 AM', type: 'text', avatar: activeChat.avatar },
                    { id: 2, text: "Thanks for having me.", sender: 'me', time: '10:32 AM', type: 'text' },
                    { id: 3, text: activeChat.lastMessage, sender: 'them', senderName: activeChat.type === 'circles' ? 'Alex' : activeChat.name, time: activeChat.time, type: 'text', avatar: activeChat.avatar }
                ];

            setMessages(initialMessages);
            setIsContextOpen(false);
            setShowPaidConfig(false);
            setShowContentPicker(false);
            setIsMobileListVisible(false); // Hide list on mobile when chat selected
        }
    }, [activeChat, pendingCommissionOrder]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Content Picker API Logic
    useEffect(() => {
        if (showContentPicker) {
            const fetchContent = async () => {
                setIsSearchingContent(true);
                try {
                    // Use new dedicated content search endpoint
                    let typeParam = 'PHOTO';
                    if (pickerTab === 'videos') typeParam = 'VIDEO';
                    if (pickerTab === 'gifs') typeParam = 'GIF'; 

                    const res = await api.get<{items: any[]}>(`/content/search?limit=20&type=${typeParam}&q=${encodeURIComponent(pickerSearch)}`);
                    let results = (res && res.items) ? res.items : [];
                    
                    setContentResults(results);
                } catch (e) {
                    console.error("Content fetch failed", e);
                } finally {
                    setIsSearchingContent(false);
                }
            };
            
            // Debounce search
            const timer = setTimeout(fetchContent, 300);
            return () => clearTimeout(timer);
        }
    }, [showContentPicker, pickerTab, pickerSearch]);



    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputValue.trim() && !showPaidConfig) return;

        const newMessage: Message = {
            id: Date.now(),
            text: inputValue,
            sender: 'me',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: showPaidConfig ? 'paid' : 'text',
            price: showPaidConfig ? msgPrice : undefined,
            expiresIn: showPaidConfig ? msgDuration : undefined,
            isLocked: showPaidConfig
        };

        setMessages([...messages, newMessage]);
        setInputValue('');
        setShowPaidConfig(false);
        setMsgPrice('');

        setIsGlowing(true);
        setTimeout(() => setIsGlowing(false), 1000);
        
        // Logic to simulate incoming response
        setTimeout(() => {
            const responseMessage: Message = {
                id: Date.now() + 1,
                text: "That's interesting! Tell me more.",
                sender: 'them',
                senderName: activeChat?.name || 'Them',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                type: 'text',
                avatar: activeChat?.avatar
            };
            setMessages(prev => [...prev, responseMessage]);
        }, 1500);
    };

    const handleShareContent = (item: any) => {
        const newMessage: Message = {
            id: Date.now(),
            text: "",
            sender: 'me',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: 'content_share',
            attachmentUrl: item.thumbnailUrl || item.url,
            isLocked: false
        };
        setMessages([...messages, newMessage]);
        setShowContentPicker(false);
    };

    const handleSafetyAction = (action: 'block' | 'unpride' | 'remove') => {
        if (!activeChat) return;
        const actionText = action === 'block' ? 'Blocked' : action === 'unpride' ? 'Removed from Pride' : 'Removed Conversation';
        setSafetyNotice(`${activeChat.name}: ${actionText}`);
        setTimeout(() => setSafetyNotice(null), 3000);
        setIsContextOpen(false);
        if (action === 'remove' || action === 'block') {
             setContacts(prev => prev.filter(c => c.id !== activeChat.id));
             setActiveChat(null);
             setIsMobileListVisible(true);
        }
    };

    const handleAcceptCommissionOrder = () => {
        if (!pendingCommissionOrder) return;
        const key = `${pendingCommissionOrder.commissionId}_${pendingCommissionOrder.orderId || 'new'}`;
        if (acceptedOrderIds[key]) return;

        const saved = commissionsService.acceptOrder({
            orderId: pendingCommissionOrder.orderId,
            commissionId: pendingCommissionOrder.commissionId,
            title: pendingCommissionOrder.title,
            artist: pendingCommissionOrder.artist,
            packageTier: pendingCommissionOrder.packageTier,
            price: pendingCommissionOrder.price,
            deliveryTime: pendingCommissionOrder.deliveryTime,
            coverImage: pendingCommissionOrder.image,
            requirements: pendingCommissionOrder.requirements,
            provideAsPersona: pendingCommissionOrder.provideAsPersona,
        });

        setPendingCommissionOrder((prev) => (prev ? { ...prev, orderId: saved.orderId } : prev));
        setAcceptedOrderIds((prev) => ({ ...prev, [key]: true, [`${saved.commissionId}_${saved.orderId}`]: true }));
        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setMessages((prev) => [
            ...prev,
            {
                id: Date.now(),
                text: `Order accepted (${saved.orderId}) for "${saved.title}" (${saved.packageTier} · $${saved.price}). I have reviewed the artist requirements!`,
                sender: 'me',
                time: nowStr,
                type: 'text',
            },
            {
                id: Date.now() + 1,
                text: `Confirmed! Your order ${saved.orderId} is now Active. Upload or review sent deliverables here anytime.`,
                sender: 'them',
                senderName: pendingCommissionOrder.artist.username,
                time: nowStr,
                type: 'text',
                avatar: pendingCommissionOrder.artist.avatar,
            },
        ]);
    };

    const handleUploadDeliverableInChat = (file: File) => {
        const reader = new FileReader();
        reader.onload = () => {
            const dataUrl = typeof reader.result === 'string' ? reader.result : '';
            if (!dataUrl) return;
            const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const newDeliverable: CommissionOrderDeliverable = {
                id: `del-${Date.now()}`,
                name: file.name,
                previewUrl: dataUrl,
                uploadedAt: nowStr,
            };

            if (pendingCommissionOrder?.orderId) {
                const updated = commissionsService.addOrderDeliverable(pendingCommissionOrder.orderId, {
                    name: file.name,
                    previewUrl: dataUrl,
                });
                const refreshed = updated.find((o) => o.orderId === pendingCommissionOrder.orderId);
                if (refreshed?.sentContent) {
                    setSentDeliverables(refreshed.sentContent);
                } else {
                    setSentDeliverables((prev) => [newDeliverable, ...prev]);
                }
            } else {
                setSentDeliverables((prev) => [newDeliverable, ...prev]);
            }

            setMessages((prev) => [
                ...prev,
                {
                    id: Date.now(),
                    text: `Uploaded sent content: ${file.name}`,
                    sender: 'me',
                    time: nowStr,
                    type: 'content_share',
                    attachmentUrl: dataUrl,
                    isLocked: false,
                },
            ]);
            setSafetyNotice(`Uploaded "${file.name}" to conversation.`);
            setTimeout(() => setSafetyNotice(null), 3000);
        };
        reader.readAsDataURL(file);
    };

    const handleProvideAsPersona = () => {
        if (!pendingCommissionOrder) return;
        let targetOrderId = pendingCommissionOrder.orderId;
        if (!targetOrderId) {
            const saved = commissionsService.acceptOrder({
                commissionId: pendingCommissionOrder.commissionId,
                title: pendingCommissionOrder.title,
                artist: pendingCommissionOrder.artist,
                packageTier: pendingCommissionOrder.packageTier,
                price: pendingCommissionOrder.price,
                deliveryTime: pendingCommissionOrder.deliveryTime,
                coverImage: pendingCommissionOrder.image,
                requirements: pendingCommissionOrder.requirements,
                provideAsPersona: true,
            });
            targetOrderId = saved.orderId;
            setPendingCommissionOrder((prev) => (prev ? { ...prev, orderId: saved.orderId, provideAsPersona: true } : prev));
        }

        const customPreview = sentDeliverables[0]?.previewUrl || pendingCommissionOrder.image;
        commissionsService.applyOrderAsPersona(targetOrderId, customPreview);
        setPersonaAppliedBanner(true);
        setSafetyNotice(`"${pendingCommissionOrder.title}" is now active as your Persona!`);
        setTimeout(() => setSafetyNotice(null), 3500);
    };

    const filteredContacts = contacts.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        (activeTab === 'messages' ? c.type === 'private' : c.type === 'circles')
    );

    return (
        <div className="flex h-[calc(100vh-75px)] min-h-0 bg-[#151820] overflow-hidden pb-16 md:pb-0">
            {/* Sidebar */}
            <div className={`${isMobileListVisible ? 'flex' : 'hidden'} md:flex w-full md:w-80 shrink-0 min-h-0 flex-col bg-[#1a1e28]`}>
                 <div className="p-4 md:p-5 pb-2 shrink-0">
                    <div className="flex bg-[#232836] p-1 rounded-xl mb-4">
                        <button 
                            type="button"
                            onClick={() => setActiveTab('messages')}
                            className={`flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all cursor-pointer ${activeTab === 'messages' ? 'bg-[#fb8a55] text-black shadow-lg' : 'text-gray-400 hover:text-white'}`}
                        >
                            Messages
                        </button>
                        <button 
                            type="button"
                            onClick={() => setActiveTab('intimacy')}
                            className={`flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all cursor-pointer ${activeTab === 'intimacy' ? 'bg-pink-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                        >
                            Intimacy
                        </button>
                    </div>
                    <div className="relative mb-3">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                        <input 
                            type="text" 
                            placeholder="Search..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-[#232836] rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-[#fb8a55]/50 transition-all placeholder:text-gray-500 font-medium"
                        />
                    </div>
                 </div>

                 <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar">
                     {filteredContacts.length === 0 ? (
                         <div className="p-8 text-center opacity-40">
                             <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">No contacts found.</p>
                         </div>
                     ) : (
                         filteredContacts.map(contact => (
                             <div 
                                key={contact.id} 
                                onClick={() => setActiveChat(contact)}
                                className={`flex items-center gap-4 p-4 hover:bg-white/5 cursor-pointer transition-colors border-l-2 ${activeChat?.id === contact.id ? `${borderAccent} bg-white/[0.04]` : 'border-transparent'}`}
                             >
                                 <div className="relative shrink-0">
                                     <img src={contact.avatar} referrerPolicy="no-referrer" className="w-12 h-12 rounded-full object-cover" alt={contact.name} />
                                     {contact.type === 'private' && contact.online && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-[#1a1e28] rounded-full"></div>}
                                     {contact.type === 'circles' && (
                                         <div className="absolute -bottom-1 -right-1 bg-[#232836] rounded-full p-0.5">
                                             <Users size={10} className="text-pink-400" />
                                         </div>
                                     )}
                                 </div>
                                 <div className="flex-1 min-w-0">
                                     <div className="flex justify-between items-baseline mb-0.5">
                                         <h4 className={`font-bold text-sm truncate ${activeChat?.id === contact.id ? 'text-white' : 'text-gray-300'}`}>{contact.name}</h4>
                                         <span className="text-[10px] text-gray-500 font-medium uppercase shrink-0 ml-2">{contact.time}</span>
                                     </div>
                                     <div className="flex justify-between items-center">
                                         <p className="text-xs text-gray-400 truncate pr-2 w-32">{contact.lastMessage}</p>
                                         {contact.unread > 0 && (
                                             <span className={`min-w-[18px] h-[18px] flex items-center justify-center text-[9px] font-bold text-white rounded-full px-1 ${bgAccent}`}>
                                                 {contact.unread}
                                             </span>
                                         )}
                                     </div>
                                 </div>
                             </div>
                         ))
                     )}
                 </div>
            </div>
            
            {/* Chat Area */}
            {activeChat ? (
                <div className={`${isMobileListVisible ? 'hidden' : 'flex'} flex-1 min-w-0 min-h-0 flex-col bg-[#151820] transition-all duration-500 ${isGlowing ? 'shadow-[inset_0_0_50px_rgba(251,138,85,0.12)]' : ''}`}>
                    {/* Chat Header */}
                    <div className="h-18 py-3 shrink-0 flex items-center justify-between px-4 md:px-6 bg-[#1a1e28]/95 backdrop-blur-md relative z-20">
                        <div className="flex items-center gap-4 min-w-0">
                            <button type="button" onClick={() => { setActiveChat(null); setIsMobileListVisible(true); }} className="md:hidden p-2 -ml-2 text-gray-400 hover:text-white cursor-pointer"><ArrowLeft size={20}/></button>
                            <div className="relative shrink-0" onClick={() => navigate(activeChat.type === 'circles' ? `/intimacy` : `/profile/${activeChat.name}`)}>
                                <img src={activeChat.avatar} referrerPolicy="no-referrer" className="w-10 h-10 rounded-full object-cover cursor-pointer" alt="" />
                                {activeChat.type === 'private' && activeChat.online && <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-[#1a1e28] rounded-full"></div>}
                            </div>
                            <div className="min-w-0">
                                <h3 className="font-bold text-white text-base leading-tight flex items-center gap-2 cursor-pointer hover:underline truncate" onClick={() => navigate(activeChat.type === 'circles' ? `/intimacy` : `/profile/${activeChat.name}`)}>
                                    <span className="truncate">{activeChat.name}</span>
                                    {activeChat.isVerified && <Shield size={12} className="text-[#fb8a55] shrink-0" fill="currentColor"/>}
                                    {activeChat.type === 'circles' && <span className="text-[9px] text-pink-400 bg-pink-500/15 px-1.5 py-0.5 rounded uppercase tracking-wider font-black shrink-0">Circle</span>}
                                </h3>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest truncate">
                                    {activeChat.type === 'circles' 
                                        ? `${activeChat.members?.toLocaleString()} Members • ${activeChat.category || 'General'}` 
                                        : (activeChat.online ? 'Active Now' : 'Offline')}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 md:gap-3 relative shrink-0">
                             {activeChat.type === 'private' && (
                                 <>
                                     <button type="button" className="p-2 text-gray-400 hover:text-white transition-colors hover:bg-white/10 rounded-full hidden md:block cursor-pointer"><Phone size={18} /></button>
                                     <button type="button" className="p-2 text-gray-400 hover:text-white transition-colors hover:bg-white/10 rounded-full hidden md:block cursor-pointer"><Video size={18} /></button>
                                 </>
                             )}
                             <button 
                                type="button"
                                onClick={() => setIsContextOpen(!isContextOpen)}
                                className={`p-2 transition-colors hover:bg-white/10 rounded-full cursor-pointer ${isContextOpen ? 'text-white bg-white/15' : 'text-gray-400 hover:text-white'}`}
                             >
                                 <MoreVertical size={18} />
                             </button>

                             {/* Safety / Action Menu */}
                             {isContextOpen && (
                                 <div className="absolute top-12 right-0 w-48 bg-[#232836] rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 origin-top-right">
                                     <button type="button" onClick={() => handleSafetyAction('remove')} className="w-full text-left px-4 py-3 text-xs font-bold text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-2 cursor-pointer">
                                         <Trash2 size={14}/> Remove Chat
                                     </button>
                                     {activeChat.type === 'circles' ? (
                                         <button type="button" onClick={() => handleSafetyAction('unpride')} className="w-full text-left px-4 py-3 text-xs font-bold text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-2 cursor-pointer">
                                             <UserMinus size={14}/> Leave Circle
                                         </button>
                                     ) : (
                                         <>
                                             <button type="button" onClick={() => navigate(`/profile/${activeChat.name}`)} className="w-full text-left px-4 py-3 text-xs font-bold text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-2 cursor-pointer">
                                                 <UserPlus size={14}/> View Profile
                                             </button>
                                             <button type="button" onClick={() => handleSafetyAction('block')} className="w-full text-left px-4 py-3 text-xs font-bold text-rose-400 hover:bg-rose-500/15 flex items-center gap-2 cursor-pointer">
                                                 <Ban size={14}/> Block User
                                             </button>
                                         </>
                                     )}
                                     <button type="button" className="w-full text-left px-4 py-3 text-xs font-bold text-gray-400 hover:text-white hover:bg-white/5 flex items-center gap-2 cursor-pointer">
                                         <Flag size={14}/> Report
                                     </button>
                                 </div>
                             )}
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 min-h-0 overflow-y-auto p-4 md:p-6 space-y-5 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-[#1a1e28]/40 [&::-webkit-scrollbar-thumb]:bg-[#fb8a55]/35 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-[#fb8a55]/80 transition-all">
                        {safetyNotice && (
                            <div className="px-4 py-2 rounded-[5px] bg-[#fb8a55]/15 text-xs font-bold text-[#fb8a55]">
                                {safetyNotice}
                            </div>
                        )}

                        {pendingCommissionOrder &&
                            pendingCommissionOrder.artist.username.toLowerCase() === activeChat.name.toLowerCase() && (() => {
                                const orderKey = `${pendingCommissionOrder.commissionId}_${pendingCommissionOrder.orderId || 'new'}`;
                                const isAccepted = Boolean(acceptedOrderIds[orderKey]);
                                return (
                                    <div className="rounded-[8px] bg-[#1a1e28] p-4 sm:p-5 space-y-4 shadow-xl">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <img
                                                    src={pendingCommissionOrder.image}
                                                    alt={pendingCommissionOrder.title}
                                                    referrerPolicy="no-referrer"
                                                    className="w-14 h-12 rounded-[4px] object-cover border border-white/15 shrink-0"
                                                />
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-[#fb8a55]">
                                                        <Package size={12} />
                                                        <span>
                                                            {pendingCommissionOrder.isReorder
                                                                ? 'Commission Reorder Request'
                                                                : 'Commission Order Acceptance'}
                                                        </span>
                                                    </div>
                                                    <h4 className="text-sm sm:text-base font-black text-white truncate">
                                                        {pendingCommissionOrder.title}
                                                    </h4>
                                                    <p className="text-[11px] font-semibold text-gray-400 tabular-nums">
                                                        {pendingCommissionOrder.packageTier} Package · ${pendingCommissionOrder.price} · {pendingCommissionOrder.deliveryTime}
                                                    </p>
                                                </div>
                                            </div>
                                            {isAccepted ? (
                                                <span className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase tracking-wider shrink-0">
                                                    <CheckCircle size={13} /> Order Accepted
                                                </span>
                                            ) : (
                                                <span className="self-start sm:self-center px-2.5 py-1 rounded-[4px] bg-[#fb8a55]/15 border border-[#fb8a55]/40 text-[#fb8a55] text-[10px] font-black uppercase tracking-wider shrink-0">
                                                    Action Required
                                                </span>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-gray-200">
                                                    <ClipboardList size={14} className="text-[#fb8a55]" />
                                                    <span>Artist Requirements</span>
                                                </div>
                                                {pendingCommissionOrder.provideAsPersona && (
                                                    <span className="px-2 py-0.5 rounded-[4px] bg-pink-500/15 text-pink-300 text-[10px] font-black uppercase tracking-wider">
                                                        Persona Option Selected
                                                    </span>
                                                )}
                                            </div>
                                            <div className="space-y-1.5">
                                                {pendingCommissionOrder.requirements.map((req, rIdx) => {
                                                    const checked = Boolean(checkedReqs[rIdx]);
                                                    return (
                                                        <button
                                                            key={rIdx}
                                                            type="button"
                                                            onClick={() =>
                                                                setCheckedReqs((prev) => ({
                                                                    ...prev,
                                                                    [rIdx]: !prev[rIdx],
                                                                }))
                                                            }
                                                            className="w-full text-left flex items-start gap-2.5 p-2.5 rounded-[5px] bg-[#232836] hover:bg-[#2a3041] transition-colors cursor-pointer"
                                                        >
                                                            {checked ? (
                                                                <CheckSquare size={15} className="text-[#fb8a55] shrink-0 mt-0.5" />
                                                            ) : (
                                                                <Square size={15} className="text-gray-500 shrink-0 mt-0.5" />
                                                            )}
                                                            <span className={`text-xs ${checked ? 'text-white font-semibold' : 'text-gray-300'}`}>
                                                                {req}
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {sentDeliverables.length > 0 && (
                                            <div className="space-y-2">
                                                <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                                                    Uploaded Sent Content ({sentDeliverables.length})
                                                </span>
                                                <div className="flex flex-wrap gap-2">
                                                    {sentDeliverables.map((del) => (
                                                        <div key={del.id} className="w-20 rounded-[5px] overflow-hidden bg-[#232836] p-1">
                                                            <img src={del.previewUrl} alt={del.name} className="w-full h-14 object-cover rounded-[4px]" />
                                                            <p className="text-[9px] text-gray-300 truncate mt-1 px-0.5">{del.name}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex flex-wrap items-center justify-between gap-2 pt-3">
                                            <p className="text-[11px] text-gray-400">
                                                {isAccepted
                                                    ? 'Moved to Active Orders. Upload sent deliverables or apply as Persona.'
                                                    : 'Review requirements and accept to start the order.'}
                                            </p>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <label className="px-3 py-2 rounded-[5px] bg-[#232836] hover:bg-[#2d3345] text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap">
                                                    <Upload size={12} className="text-[#fb8a55]" />
                                                    <span>Upload Sent</span>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                        onChange={(e) => {
                                                            const f = e.target.files?.[0];
                                                            if (f) handleUploadDeliverableInChat(f);
                                                            e.target.value = '';
                                                        }}
                                                    />
                                                </label>

                                                {(pendingCommissionOrder.provideAsPersona || sentDeliverables.length > 0 || isAccepted) && (
                                                    <button
                                                        type="button"
                                                        onClick={handleProvideAsPersona}
                                                        className={`px-3 py-2 rounded-[5px] text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                                                            personaAppliedBanner
                                                                ? 'bg-emerald-500/20 text-emerald-300'
                                                                : 'bg-pink-500 hover:bg-pink-400 text-white'
                                                        }`}
                                                    >
                                                        {personaAppliedBanner ? <UserCheck size={13} /> : <Sparkles size={13} />}
                                                        <span>{personaAppliedBanner ? 'Applied as Persona' : 'Provide as Persona'}</span>
                                                    </button>
                                                )}

                                                {isAccepted ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => navigate('/commissions/orders')}
                                                        className="px-4 py-2 rounded-[5px] bg-white/10 hover:bg-white/15 text-white text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                                                    >
                                                        View Orders
                                                    </button>
                                                ) : (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => setInputValue('Hi! Could we adjust one of the requirements before I accept? ')}
                                                            className="px-3.5 py-2 rounded-[5px] bg-[#232836] hover:bg-[#2d3345] text-gray-300 text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                                                        >
                                                            Discuss Brief
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={handleAcceptCommissionOrder}
                                                            className="px-4 py-2 rounded-[5px] bg-[#fb8a55] hover:bg-[#ffa57a] text-black text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer shadow-lg shadow-[#fb8a55]/25 whitespace-nowrap"
                                                        >
                                                            <CheckCircle size={13} /> Accept Order
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })()}

                        {messages.map((msg, idx) => {
                            const isMe = msg.sender === 'me';
                            return (
                                <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                                    {/* Avatar */}
                                    <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 mt-auto border border-white/10 cursor-pointer" onClick={() => !isMe && navigate(`/profile/${msg.senderName}`)}>
                                        <img 
                                            src={isMe ? resolveSafeAvatarUrl(currentUser?.avatarUrl, 'me') : resolveSafeAvatarUrl(msg.avatar || activeChat.avatar, msg.senderName)} 
                                            referrerPolicy="no-referrer"
                                            alt={isMe ? 'Me' : msg.senderName}
                                            className="w-full h-full object-cover" 
                                        />
                                    </div>

                                    <div className={`max-w-[80%] md:max-w-[60%] ${isMe ? 'items-end' : 'items-start'}`}>
                                        {/* Sender Name in Group Chat */}
                                        {!isMe && activeChat.type === 'circles' && (
                                            <span className="text-[10px] font-bold text-gray-500 mb-1 ml-1 block">{msg.senderName}</span>
                                        )}
                                        
                                        <div className={`px-5 py-3 rounded-2xl text-sm font-medium relative ${isMe ? 'bg-brand-500 text-white rounded-tr-sm' : 'bg-white/5 text-gray-200 border border-white/5 rounded-tl-sm'} ${msg.type === 'paid' ? 'border-2 border-yellow-500 bg-yellow-900/20' : ''}`}>
                                            {msg.type === 'paid' && (
                                                <div className="flex justify-between items-center mb-2 border-b border-yellow-500/30 pb-2 gap-4">
                                                    <span className="text-[10px] font-black text-yellow-500 uppercase tracking-widest flex items-center gap-1"><Lock size={10}/> Paid Message</span>
                                                    <span className="text-yellow-400 font-black text-xs">{msg.price} LSC</span>
                                                </div>
                                            )}
                                            
                                            {/* Render Attachments */}
                                            {msg.attachmentUrl && (
                                                 <div className="mb-2 rounded-lg overflow-hidden border border-white/10 max-h-48">
                                                     <img src={msg.attachmentUrl} className="w-full h-full object-cover" alt="attachment" />
                                                 </div>
                                            )}

                                            {msg.text}
                                            
                                            {msg.type === 'paid' && (
                                                <div className="mt-2 text-[9px] font-bold text-yellow-500/70 uppercase tracking-widest flex items-center gap-1">
                                                    <Clock size={10}/> Expires: {msg.expiresIn}
                                                </div>
                                            )}
                                        </div>
                                        <span className="text-[9px] text-gray-600 mt-1.5 font-bold uppercase tracking-widest mx-1 block">{msg.time}</span>
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Paid Message Config Popover */}
                    {showPaidConfig && (
                        <div className="px-4 md:px-6 pb-2 shrink-0 animate-in slide-in-from-bottom-4">
                            <div className="bg-[#1a1e28] rounded-xl p-4 flex items-center gap-4">
                                <div>
                                    <label className="text-[9px] font-black text-yellow-500 uppercase tracking-widest block mb-1">Price</label>
                                    <div className="relative">
                                        <input 
                                            type="number" 
                                            value={msgPrice}
                                            onChange={(e) => setMsgPrice(e.target.value)}
                                            placeholder="0"
                                            className="w-24 bg-[#232836] rounded-lg px-2 py-1.5 text-xs text-white font-bold outline-none focus:ring-1 focus:ring-yellow-500"
                                        />
                                        <span className="absolute right-2 top-1.5 text-[9px] text-gray-500 font-bold">LSC</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-1">Duration</label>
                                    <select 
                                        value={msgDuration}
                                        onChange={(e) => setMsgDuration(e.target.value)}
                                        className="bg-[#232836] rounded-lg px-2 py-1.5 text-xs text-white font-bold outline-none"
                                    >
                                        <option value="1h">1 Hour</option>
                                        <option value="24h">24 Hours</option>
                                        <option value="7d">7 Days</option>
                                        <option value="forever">Forever</option>
                                    </select>
                                </div>
                                <div className="flex-1 text-[10px] text-gray-400 pl-4">
                                    Recipient must pay to unlock view. Revenue adds to your wallet instantly.
                                </div>
                                <button type="button" onClick={() => setShowPaidConfig(false)} className="p-1.5 hover:bg-white/10 rounded text-gray-400 cursor-pointer"><Trash2 size={14}/></button>
                            </div>
                        </div>
                    )}
                    
                    {/* Content Picker Popover */}
                    {showContentPicker && (
                         <div className="px-4 md:px-6 pb-2 shrink-0 animate-in slide-in-from-bottom-4">
                             <div className="bg-[#1a1e28] rounded-2xl p-4 shadow-2xl h-[340px] flex flex-col">
                                 {/* Picker Header */}
                                 <div className="flex items-center gap-3 mb-4">
                                     <div className="relative flex-1">
                                         <input 
                                            type="text" 
                                            value={pickerSearch} 
                                            onChange={(e) => setPickerSearch(e.target.value)} 
                                            placeholder="Search Content..."
                                            className="w-full bg-[#232836] rounded-lg py-2 pl-3 pr-3 text-xs text-white focus:ring-1 focus:ring-[#fb8a55] outline-none"
                                         />
                                     </div>
                                     
                                     {/* Type Toggles */}
                                     <div className="flex bg-[#232836] rounded-lg p-0.5 shrink-0">
                                         <button type="button" onClick={() => setPickerTab('photos')} className={`px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${pickerTab === 'photos' ? 'bg-[#fb8a55] text-black' : 'text-gray-400 hover:text-white'}`}>Photos</button>
                                         <button type="button" onClick={() => setPickerTab('videos')} className={`px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${pickerTab === 'videos' ? 'bg-[#fb8a55] text-black' : 'text-gray-400 hover:text-white'}`}>Videos</button>
                                         <button type="button" onClick={() => setPickerTab('gifs')} className={`px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${pickerTab === 'gifs' ? 'bg-[#fb8a55] text-black' : 'text-gray-400 hover:text-white'}`}>GIFs</button>
                                     </div>

                                     <button type="button" onClick={() => setShowContentPicker(false)} className="p-1.5 bg-[#232836] rounded-lg text-gray-400 hover:text-white cursor-pointer"><X size={16} /></button>
                                 </div>

                                 {/* Grid */}
                                 <div className="flex-1 overflow-y-auto custom-scrollbar">
                                     {isSearchingContent ? (
                                         <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-[#fb8a55] border-t-transparent rounded-full animate-spin"></div></div>
                                     ) : (
                                         <div className="flex flex-wrap gap-2">
                                             {contentResults.map((item: any) => (
                                                 <div 
                                                    key={item.id} 
                                                    className="h-[140px] relative rounded-lg overflow-hidden cursor-pointer hover:opacity-80 shrink-0"
                                                    onClick={() => handleShareContent(item)}
                                                 >
                                                     <img src={item.thumbnailUrl || item.url} referrerPolicy="no-referrer" className="h-full w-auto object-cover min-w-[100px]" alt="" />
                                                     {item.type === 'VIDEO' && <div className="absolute top-1 right-1"><Film size={10} className="text-white"/></div>}
                                                 </div>
                                             ))}
                                         </div>
                                     )}
                                     {!isSearchingContent && contentResults.length === 0 && (
                                         <div className="text-center text-[10px] text-gray-500 uppercase py-10 font-bold">No content found</div>
                                     )}
                                 </div>
                             </div>
                         </div>
                    )}

                    {/* Bottom Send Container (always anchored & visible) */}
                    <div className="shrink-0 p-3 md:p-4 bg-[#1a1e28]">
                        <form onSubmit={handleSendMessage} className="flex items-center gap-2 md:gap-3 bg-[#232836] p-2 rounded-2xl transition-colors">
                            <button 
                                type="button" 
                                onClick={() => { setShowContentPicker(!showContentPicker); setShowPaidConfig(false); }}
                                className={`p-2 transition-colors rounded-full cursor-pointer shrink-0 ${showContentPicker ? 'text-[#fb8a55] bg-[#fb8a55]/15' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                                title="Content Search"
                            >
                                <Globe size={18} />
                            </button>
                            
                            <label
                                className="p-2 transition-colors rounded-full text-gray-400 hover:text-white hover:bg-white/5 cursor-pointer shrink-0"
                                title="Upload Image"
                            >
                                <Image size={18} />
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                        const f = e.target.files?.[0];
                                        if (f) handleUploadDeliverableInChat(f);
                                        e.target.value = '';
                                    }}
                                />
                            </label>

                            <button 
                                type="button" 
                                onClick={() => { setShowPaidConfig(!showPaidConfig); setShowContentPicker(false); }}
                                className={`p-2 transition-colors rounded-full cursor-pointer shrink-0 ${showPaidConfig ? 'text-yellow-500 bg-yellow-500/15' : 'text-yellow-500/80 hover:text-yellow-400 hover:bg-white/5'}`} 
                                title="Paid Message"
                            >
                                <Coins size={18} className="fill-current" />
                            </button>
                            
                            <input 
                                type="text" 
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                placeholder={showPaidConfig ? "Type locked message content..." : "Type a message..."}
                                className="flex-1 min-w-0 bg-transparent border-none focus:outline-none text-white text-sm font-medium placeholder-gray-400 px-1"
                            />
                            
                            <button type="button" className="hidden sm:inline-flex p-2 text-gray-400 hover:text-white transition-colors hover:bg-white/5 rounded-full cursor-pointer shrink-0"><Smile size={18} /></button>
                            <button type="button" className="hidden sm:inline-flex p-2 text-gray-400 hover:text-yellow-400 transition-colors hover:bg-white/5 rounded-full cursor-pointer shrink-0" title="Send Tip"><Gift size={18} /></button>
                            
                            <button 
                                type="submit" 
                                disabled={!inputValue.trim()}
                                className={`w-10 h-10 shrink-0 flex items-center justify-center rounded-full transition-all shadow-lg cursor-pointer ${inputValue.trim() ? 'bg-[#fb8a55] text-black hover:bg-[#ffa57a] active:scale-95 shadow-[#fb8a55]/30' : 'bg-white/5 text-gray-500 disabled:opacity-50'}`}
                            >
                                <Send size={17} className="ml-0.5" />
                            </button>
                        </form>
                    </div>
                </div>
            ) : (
                <div className="hidden md:flex flex-1 items-center justify-center flex-col bg-[#151820] p-8">
                    <div className="text-center opacity-40">
                        <MessageCircle size={48} className="mx-auto mb-4 text-gray-500" />
                        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Select a conversation to start chatting</p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Chat;
