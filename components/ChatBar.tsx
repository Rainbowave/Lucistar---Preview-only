import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Send,
  Minus,
  Maximize2,
  MessageCircle,
  ChevronUp,
  ChevronDown,
  Heart,
  Plus,
} from 'lucide-react';
import { getShatterAvatar, resolveSafeAvatarUrl } from '../utils/shatterMedia';

interface ChatBarProps {
  user?: any;
  currentMode?: 'dating' | 'adult';
  onModeChange?: (mode: 'dating' | 'adult') => void;
  onLogout?: () => void;
}

interface OnlineContact {
  id: string;
  name: string;
  username: string;
  avatar: string;
  status: 'online' | 'busy';
  unread?: number;
  lastMsg: string;
  category: 'message' | 'intimacy';
}

const DEFAULT_ONLINE_CONTACTS: OnlineContact[] = [
  {
    id: 'maya_lin',
    name: 'Maya Lin',
    username: 'mayalin_art',
    avatar: getShatterAvatar('mayalin_art'),
    status: 'online',
    unread: 2,
    lastMsg: 'Loved your latest drop! Open for a collab?',
    category: 'message',
  },
  {
    id: 'kenji_sato',
    name: 'Kenji Sato',
    username: 'kenjiverse',
    avatar: getShatterAvatar('kenjiverse'),
    status: 'online',
    lastMsg: 'Just queued a 5x ticket pool in Arcade!',
    category: 'message',
  },
  {
    id: 'sarah_noir',
    name: 'Sarah Noir',
    username: 'sarahnoir',
    avatar: getShatterAvatar('sarahnoir'),
    status: 'online',
    unread: 1,
    lastMsg: 'Are you joining the sanctuary stream tonight?',
    category: 'intimacy',
  },
  {
    id: 'elena_sound',
    name: 'Elena Rostova',
    username: 'elena_sound',
    avatar: getShatterAvatar('elena_sound'),
    status: 'busy',
    lastMsg: 'Mixing soundscapes for the Intimacy Circle.',
    category: 'intimacy',
  },
  {
    id: 'neon_rider',
    name: 'Neon Rider',
    username: 'neon_rider',
    avatar: getShatterAvatar('neon_rider'),
    status: 'online',
    lastMsg: 'Nice pull on the collector card!',
    category: 'message',
  },
  {
    id: 'mira_synth',
    name: 'Mira Synth',
    username: 'mira_synth',
    avatar: getShatterAvatar('mira_synth'),
    status: 'online',
    lastMsg: 'Let me know when your commissions open.',
    category: 'intimacy',
  },
  {
    id: 'velvet_echo',
    name: 'Velvet Echo',
    username: 'velvet_echo',
    avatar: getShatterAvatar('velvet_echo'),
    status: 'online',
    lastMsg: 'Thanks for backing the room pool!',
    category: 'intimacy',
  },
  {
    id: 'ink_chronicle',
    name: 'Ink Chronicle',
    username: 'ink_chronicle',
    avatar: getShatterAvatar('ink_chronicle'),
    status: 'busy',
    lastMsg: 'Chapter 4 comic frames are uploaded.',
    category: 'message',
  },
  {
    id: 'aurora_k',
    name: 'Aurora K',
    username: 'aurora_k',
    avatar: getShatterAvatar('aurora_k'),
    status: 'online',
    lastMsg: 'Uploaded the new studio photo pack!',
    category: 'message',
  },
  {
    id: 'nadia_sky',
    name: 'Nadia Sky',
    username: 'nadiasky',
    avatar: getShatterAvatar('nadiasky'),
    status: 'online',
    lastMsg: 'Live circle room opens in 10 mins.',
    category: 'intimacy',
  },
  {
    id: 'kai_neon',
    name: 'Kai Neon',
    username: 'kaineon',
    avatar: getShatterAvatar('kaineon'),
    status: 'online',
    lastMsg: 'Down for a co-op arcade run later?',
    category: 'message',
  },
  {
    id: 'claire_void',
    name: 'Claire Void',
    username: 'claire_void',
    avatar: getShatterAvatar('claire_void'),
    status: 'busy',
    lastMsg: 'Finishing a commission sketch right now.',
    category: 'message',
  },
  {
    id: 'lucas_wave',
    name: 'Lucas Wave',
    username: 'lucas_wave',
    avatar: getShatterAvatar('lucas_wave'),
    status: 'online',
    lastMsg: 'Thanks for the support on tonight stream.',
    category: 'intimacy',
  },
  {
    id: 'sora_flux',
    name: 'Sora Flux',
    username: 'soraflux',
    avatar: getShatterAvatar('soraflux'),
    status: 'online',
    lastMsg: 'Saw your latest work, looks incredible!',
    category: 'message',
  },
  {
    id: 'jade_prism',
    name: 'Jade Prism',
    username: 'jade_prism',
    avatar: getShatterAvatar('jade_prism'),
    status: 'online',
    lastMsg: 'Circle gallery updated with 6 new frames.',
    category: 'intimacy',
  },
  {
    id: 'kuro_blade',
    name: 'Kuro Blade',
    username: 'kuro_blade',
    avatar: getShatterAvatar('kuro_blade'),
    status: 'online',
    lastMsg: 'New comic chapter live in Explore.',
    category: 'message',
  },
];

export const ChatBar: React.FC<ChatBarProps> = () => {
  const navigate = useNavigate();
  const [activeChats, setActiveChats] = useState<any[]>([]);
  const [isTrayOpen, setIsTrayOpen] = useState(false);
  const [barFilter, setBarFilter] = useState<'all' | 'intimacy'>('all');

  useEffect(() => {
    const handleOpenChat = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && customEvent.detail.user) {
        const u = customEvent.detail.user;
        const formattedUser = {
          id: u.id || Date.now().toString(),
          name: u.displayName || u.username || 'User',
          username: u.username || 'user',
          avatar: resolveSafeAvatarUrl(u.avatar || u.avatarUrl, u.username || u.id),
          lastMsg: u.lastMsg || 'Hey! I saw your latest work, it looks great.',
          type: 'message',
        };
        setActiveChats((prev) => {
          const exists = prev.some((c) => c.id === formattedUser.id);
          if (exists) return prev;
          return [...prev.slice(-1), formattedUser];
        });
      }
    };

    window.addEventListener('openChat', handleOpenChat);
    return () => {
      window.removeEventListener('openChat', handleOpenChat);
    };
  }, []);

  const visibleContacts = useMemo(() => {
    if (barFilter === 'intimacy') {
      return DEFAULT_ONLINE_CONTACTS.filter((c) => c.category === 'intimacy');
    }
    return DEFAULT_ONLINE_CONTACTS;
  }, [barFilter]);

  const openContactChat = (contact: OnlineContact) => {
    setActiveChats((prev) => {
      const exists = prev.some((c) => c.id === contact.id);
      if (exists) return prev.filter((c) => c.id !== contact.id).concat(contact);
      return [...prev.slice(-1), contact];
    });
    setIsTrayOpen(false);
  };

  const closeChat = (userId: string) => {
    setActiveChats((prev) => prev.filter((c) => c.id !== userId));
  };

  const totalUnread = useMemo(
    () => DEFAULT_ONLINE_CONTACTS.reduce((sum, c) => sum + (c.unread || 0), 0),
    []
  );

  return (
    <>
      {/* Docked Chat Popups above the Chat Bar */}
      {activeChats.length > 0 && (
        <div className="fixed bottom-20 md:bottom-14 right-4 md:right-6 flex items-end gap-3 z-[60] pointer-events-none">
          {activeChats.map((chat) => (
            <div key={chat.id} className="pointer-events-auto">
              <ChatWindow user={chat} onClose={() => closeChat(chat.id)} />
            </div>
          ))}
        </div>
      )}

      {/* Full-Line Desktop Bottom Chat Bar: Half tucked at bottom at rest, smoothly unfolds on hover */}
      <div
        className={`group/chatbar hidden md:flex fixed bottom-0 left-0 right-0 w-full h-12 bg-[#161922]/95 backdrop-blur-xl border-t border-white/10 z-[55] px-3 items-center gap-3 shadow-[0_-10px_30px_rgba(0,0,0,0.45)] transition-all duration-300 ease-out ${
          isTrayOpen ? 'translate-y-0' : 'translate-y-6 hover:translate-y-0'
        }`}
      >
        {/* Left & Center Whole-Line Users Dock with Plus Icon */}
        <div className="flex-1 min-w-0 flex items-center gap-2 overflow-hidden">
          <button
            type="button"
            onClick={() => setIsTrayOpen((prev) => !prev)}
            className="w-8 h-8 rounded-[4px] bg-[#232836] hover:bg-[#fb8a55] text-gray-200 hover:text-[#14161e] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            title="Start New Chat"
            aria-label="Add Chat"
          >
            <Plus size={16} />
          </button>

          <div className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            {visibleContacts.map((contact) => {
              const isOpen = activeChats.some((c) => c.id === contact.id);
              return (
                <button
                  key={contact.id}
                  type="button"
                  onClick={() => openContactChat(contact)}
                  className={`relative group shrink-0 w-8 h-8 rounded-[4px] overflow-visible transition-transform cursor-pointer ${
                    isOpen ? 'ring-2 ring-[#fb8a55] -translate-y-0.5' : 'hover:-translate-y-0.5'
                  }`}
                  title={`${contact.name} (@${contact.username}) — Click to chat`}
                >
                  <img
                    src={contact.avatar}
                    alt={contact.name}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-[4px] object-cover"
                  />
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-[#161922] ${
                      contact.category === 'intimacy' && barFilter === 'intimacy'
                        ? 'bg-pink-500'
                        : contact.status === 'online'
                          ? 'bg-emerald-500'
                          : 'bg-amber-400'
                    }`}
                  />
                  {contact.unread && contact.unread > 0 && !isOpen && (
                    <span className="absolute -top-1 -right-1 px-1 min-w-[14px] h-[14px] rounded-[3px] bg-[#fb8a55] text-[#14161e] text-[8px] font-black flex items-center justify-center tabular-nums">
                      {contact.unread}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Controls: Chat + Intimacy + Full Width Chat */}
        <div className="relative flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setBarFilter('all');
              setIsTrayOpen((prev) => !prev);
            }}
            className={`h-8 px-3 rounded-[4px] text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              barFilter === 'all' || isTrayOpen
                ? 'bg-[#fb8a55] text-[#14161e]'
                : 'bg-[#232836] hover:bg-[#2d3345] text-white'
            }`}
            title="Toggle Quick Chat"
          >
            <MessageCircle size={13} />
            <span>Chat</span>
            {totalUnread > 0 && (
              <span className="px-1.5 py-0.5 rounded-[3px] bg-[#151820]/25 text-[9px] font-black tabular-nums leading-none">
                {totalUnread}
              </span>
            )}
            {isTrayOpen ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
          </button>

          <button
            type="button"
            onClick={() => {
              setBarFilter((prev) => (prev === 'intimacy' ? 'all' : 'intimacy'));
              setIsTrayOpen(true);
            }}
            className={`h-8 px-3 rounded-[4px] text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              barFilter === 'intimacy'
                ? 'bg-pink-500 text-white'
                : 'bg-[#232836] hover:bg-pink-500/20 text-pink-300 hover:text-white'
            }`}
            title="Intimacy Circles Chat"
          >
            <Heart size={13} fill={barFilter === 'intimacy' ? 'currentColor' : 'none'} />
            <span>Intimacy</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/chat')}
            className="h-8 px-2.5 rounded-[4px] bg-[#232836] hover:bg-[#fb8a55] text-gray-200 hover:text-[#14161e] flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
            title="Full Width Chat"
            aria-label="Open Full Width Chat"
          >
            <Maximize2 size={13} />
          </button>

          {isTrayOpen && (
            <div className="absolute bottom-full right-0 mb-2 w-80 bg-[#1a1e28] border border-white/10 rounded-[6px] shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-150">
              <div className="px-3 py-2.5 bg-[#151820] border-b border-white/10 flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-white flex items-center gap-1.5">
                  {barFilter === 'intimacy' ? (
                    <>
                      <Heart size={12} className="text-pink-400" fill="currentColor" /> Intimacy Mode
                    </>
                  ) : (
                    <>
                      <MessageCircle size={12} className="text-[#fb8a55]" /> Chat Messages
                    </>
                  )}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setBarFilter('all')}
                    className={`px-2 py-0.5 rounded-[3px] text-[9px] font-black uppercase cursor-pointer ${
                      barFilter === 'all' ? 'bg-[#fb8a55] text-[#14161e]' : 'bg-[#232836] text-gray-300'
                    }`}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    onClick={() => setBarFilter('intimacy')}
                    className={`px-2 py-0.5 rounded-[3px] text-[9px] font-black uppercase cursor-pointer ${
                      barFilter === 'intimacy' ? 'bg-pink-500 text-white' : 'bg-[#232836] text-pink-300'
                    }`}
                  >
                    Intimacy
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsTrayOpen(false)}
                    className="p-1 rounded-[4px] text-gray-400 hover:text-white hover:bg-white/5 cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>
              <div className="max-h-64 overflow-y-auto no-scrollbar divide-y divide-white/5">
                {visibleContacts.map((contact) => (
                  <button
                    key={contact.id}
                    type="button"
                    onClick={() => openContactChat(contact)}
                    className="w-full px-3 py-2.5 flex items-center gap-2.5 hover:bg-white/[0.04] transition-colors text-left cursor-pointer"
                  >
                    <div className="relative shrink-0">
                      <img
                        src={contact.avatar}
                        alt={contact.name}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-[4px] object-cover"
                      />
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-[#1a1e28] ${
                          contact.category === 'intimacy'
                            ? 'bg-pink-500'
                            : contact.status === 'online'
                              ? 'bg-emerald-500'
                              : 'bg-amber-400'
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white truncate">{contact.name}</span>
                        {contact.unread && contact.unread > 0 && (
                          <span className="px-1.5 py-0.5 rounded-[3px] bg-[#fb8a55] text-[#14161e] text-[9px] font-black tabular-nums leading-none">
                            {contact.unread}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-gray-400 truncate">{contact.lastMsg}</p>
                    </div>
                  </button>
                ))}
              </div>
              <div className="p-2 bg-[#151820] border-t border-white/10 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsTrayOpen(false);
                    navigate('/intimacy');
                  }}
                  className="py-2 rounded-[4px] bg-pink-500/20 hover:bg-pink-500 text-pink-200 hover:text-white text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                >
                  Intimacy Circles
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsTrayOpen(false);
                    navigate('/chat');
                  }}
                  className="py-2 rounded-[4px] bg-[#232836] hover:bg-[#fb8a55] text-white hover:text-[#14161e] text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                >
                  Full Width Chat
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

interface ChatWindowProps {
  user: any;
  onClose: () => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ user, onClose }) => {
  const navigate = useNavigate();
  const [isMinimized, setIsMinimized] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, text: user.lastMsg || 'Hey! I saw your latest work, it looks great.', time: '10:42 AM', isMine: false },
    { id: 2, text: 'Thank you! Really appreciate the feedback.', time: '10:45 AM', isMine: true },
  ]);

  const quickReplies = ['Hello!', 'Great work', 'Commissions open?', 'Sounds good!'];

  const handleSend = (textToSend?: string) => {
    const text = (textToSend || message).trim();
    if (!text) return;

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMine: true,
      },
    ]);

    setMessage('');
  };

  const handleProfileDirect = () => {
    const username = user.username || user.name.toLowerCase().replace(/\s+/g, '');
    navigate(`/profile/${username}`);
  };

  return (
    <div
      className={`relative group bg-[#151820] border border-white/10 rounded-[6px] shadow-[0_20px_60px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden animate-in slide-in-from-bottom-3 duration-200 pointer-events-auto transition-all ${
        isMinimized ? 'w-72 h-12' : 'w-80 h-[390px]'
      }`}
    >
      <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between bg-[#1a1e28] select-none">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            onClick={handleProfileDirect}
            className="relative cursor-pointer group/avatar shrink-0"
            title={`View ${user.name} profile`}
          >
            <img
              src={user.avatar}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-[4px] object-cover"
              alt={user.name}
            />
            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 ring-2 ring-[#1a1e28] rounded-full" />
          </div>
          <div className="min-w-0">
            <h4
              onClick={handleProfileDirect}
              className="text-xs font-bold text-white tracking-tight leading-none truncate hover:text-[#fb8a55] cursor-pointer transition-colors"
              title={`View ${user.name} profile`}
            >
              {user.name}
            </h4>
            <span className="text-[9px] text-emerald-400 font-normal tracking-tight block mt-0.5">
              Active Now
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 rounded-[3px] text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title={isMinimized ? 'Restore chat' : 'Minimize chat'}
          >
            <Minus size={13} />
          </button>
          <button
            type="button"
            onClick={() => navigate('/chat')}
            className="p-1 rounded-[3px] text-gray-400 hover:text-[#fb8a55] hover:bg-white/10 transition-colors cursor-pointer"
            title="Open Full Messenger"
          >
            <Maximize2 size={13} />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-[3px] text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Close chat"
          >
            <X size={13} />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[#151820] text-xs">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.isMine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-[5px] px-3 py-2 ${
                    msg.isMine
                      ? 'bg-[#fb8a55]/20 text-white border border-[#fb8a55]/30'
                      : 'bg-[#1a1e28] text-gray-200 border border-white/5'
                  }`}
                >
                  <p className="leading-relaxed font-normal">{msg.text}</p>
                  <div className={`flex mt-1 ${msg.isMine ? 'justify-end' : 'justify-start'}`}>
                    <span className="text-[8px] text-gray-400 font-mono tabular-nums">{msg.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="px-3 py-1.5 bg-[#1a1e28] border-t border-white/5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {quickReplies.map((reply, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSend(reply)}
                className="px-2 py-0.5 rounded-[3px] bg-white/5 hover:bg-white/10 text-[9px] text-gray-300 font-normal whitespace-nowrap transition-colors cursor-pointer"
              >
                {reply}
              </button>
            ))}
          </div>

          <div className="p-2.5 bg-[#1a1e28] border-t border-white/10">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2 bg-[#151820] border border-white/10 rounded-[5px] px-2.5 py-1.5 focus-within:border-[#fb8a55]/60"
            >
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 bg-transparent border-none text-xs text-white focus:outline-none placeholder:text-gray-500 font-normal"
              />
              <button
                type="submit"
                disabled={!message.trim()}
                className="p-1.5 bg-[#fb8a55] hover:bg-[#fb8a55]/80 disabled:opacity-40 text-[#14161e] rounded-[3px] transition-all cursor-pointer"
                title="Send message"
              >
                <Send size={12} />
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
};
