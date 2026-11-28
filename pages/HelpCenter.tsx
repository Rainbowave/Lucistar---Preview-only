import React, { useState } from 'react';
import {
  Search,
  HelpCircle,
  ChevronDown,
  Clock,
  ShieldCheck,
  Smile,
  CheckCircle,
  LifeBuoy,
  ArrowLeft,
  MessageCircle,
  Coins,
  Scale,
  ArrowUpRight,
  ThumbsUp,
  Send,
  Plus,
  BookOpen,
  DollarSign,
  Gavel,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';

type HelpSection = 'site' | 'profit' | 'forum';

interface ForumThread {
  id: string;
  category: 'Appeals' | 'Policy Q&A' | 'Safety';
  title: string;
  author: string;
  timeAgo: string;
  summary: string;
  upvotes: number;
  replies: Array<{ id: string; author: string; role: string; text: string; timeAgo: string }>;
}

const INITIAL_FORUM_THREADS: ForumThread[] = [
  {
    id: 't-101',
    category: 'Policy Q&A',
    title: 'Clarification on Intimacy Circle visibility & watermark rules',
    author: 'Sarah_Noir',
    timeAgo: '2h ago',
    summary: 'Do private Intimacy Circle drops require watermarks if commercial resale is disabled in collection settings?',
    upvotes: 28,
    replies: [
      {
        id: 'r-1',
        author: 'Mod_Elena',
        role: 'Lead Moderator',
        text: 'Watermarks are optional inside verified Intimacy Circles, though keeping subtle creator attribution is recommended when sharing previews.',
        timeAgo: '1h ago',
      },
    ],
  },
  {
    id: 't-102',
    category: 'Appeals',
    title: 'How quickly are tag classification appeals reviewed?',
    author: 'Marcus_3D',
    timeAgo: '5h ago',
    summary: 'One of my cyberpunk renders was auto-tagged under Mature instead of Sci-Fi Concept. Looking for best way to request re-tagging.',
    upvotes: 19,
    replies: [
      {
        id: 'r-2',
        author: 'Mod_Kenji',
        role: 'Trust & Safety',
        text: 'Appeals submitted with post IDs are normally reclassified within 2–4 hours. You can also tag a category appeal right here.',
        timeAgo: '4h ago',
      },
    ],
  },
  {
    id: 't-103',
    category: 'Safety',
    title: 'Reporting impersonation in Commissions & Persona uploads',
    author: 'KiraStudio',
    timeAgo: '1d ago',
    summary: 'Tips for verifying artist briefs in chat before accepting an order and reporting duplicate shop listings.',
    upvotes: 42,
    replies: [],
  },
];

export default function HelpCenter() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSection = (searchParams.get('section') as HelpSection) || 'site';

  const [activeSection, setActiveSection] = useState<HelpSection>(
    ['site', 'profit', 'forum'].includes(initialSection) ? initialSection : 'site'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  // Moderation Forum State
  const [forumCategory, setForumCategory] = useState<'All' | 'Appeals' | 'Policy Q&A' | 'Safety'>('All');
  const [threads, setThreads] = useState<ForumThread[]>(INITIAL_FORUM_THREADS);
  const [expandedThreadId, setExpandedThreadId] = useState<string | null>('t-101');
  const [upvotedIds, setUpvotedIds] = useState<Record<string, boolean>>({});
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [newThreadTitle, setNewThreadTitle] = useState('');
  const [newThreadCategory, setNewThreadCategory] = useState<'Appeals' | 'Policy Q&A' | 'Safety'>('Policy Q&A');
  const [newThreadBody, setNewThreadBody] = useState('');
  const [showNewThreadForm, setShowNewThreadForm] = useState(false);

  const selectSection = (section: HelpSection) => {
    setActiveSection(section);
    setSearchParams({ section });
  };

  const siteFaqs = [
    {
      q: 'How do I verify my account?',
      a: 'Go to Settings > Verification Center. Generate your confirmation code and submit your creator check to unlock full badges and features.',
    },
    {
      q: 'What is the difference between memberships?',
      a: 'LuciStar removes ads and upgrades playback. LuciStar Premium adds 1080p streaming, lower marketplace fees, and priority support.',
    },
    {
      q: 'How do I start streaming or go live on Random Cam?',
      a: 'Open the top + Add Content menu or Live setup to configure your stream key, camera source, and live Arcade Bets integration.',
    },
    {
      q: 'How do Commissions & Provide as Persona work?',
      a: 'Purchase or contact an artist to open chat with their requirements, accept the order, receive uploaded artwork deliverables, and click Provide as Persona.',
    },
    {
      q: 'What content is allowed?',
      a: 'We support broad creative expression. Adult content belongs in Naughty mode with appropriate tags. Non-consensual or illegal content is prohibited.',
    },
  ];

  const profitFaqs = [
    {
      q: 'How do I get approved for Creator Profit?',
      a: 'Visit the Points > Profit Approval tab to verify your standing, minimum follower/heat criteria, and payout preferences for instant approval tracking.',
    },
    {
      q: 'How do LSC & Cash payouts work?',
      a: 'Approved creators receive up to 85% revenue share on unlocked posts, subscriptions, commissions, and Arcade pet yields. Withdrawals settle in 24–48h.',
    },
    {
      q: 'How do Agenda Missions generate extra LSC?',
      a: 'Complete creator missions inside the Points > Agenda tab based on publishing, engagement, and order criteria to earn redeemable LSC rewards.',
    },
    {
      q: 'Are there fees on Tip & Ticket Pool earnings?',
      a: 'Tips and Ticket Pools retain transparent platform fees (15% standard, 10% for LuciStar Premium), credited straight to your Profit Ledger.',
    },
  ];

  const activeFaqs = (activeSection === 'profit' ? profitFaqs : siteFaqs).filter(
    (f) =>
      f.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.a.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredThreads = threads.filter((t) => {
    const matchesCat = forumCategory === 'All' || t.category === forumCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQ =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.summary.toLowerCase().includes(q) ||
      t.author.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  const stats = [
    { label: 'Avg Response', value: '2h', icon: Clock, color: 'text-blue-400' },
    { label: 'Satisfaction', value: '99%', icon: Smile, color: 'text-emerald-400' },
    { label: 'Active Mods', value: '24', icon: ShieldCheck, color: 'text-[#fb8a55]' },
    { label: 'Resolved Today', value: '142', icon: CheckCircle, color: 'text-pink-400' },
  ];

  const handleToggleUpvote = (id: string) => {
    setUpvotedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddReply = (threadId: string) => {
    const text = (replyDrafts[threadId] || '').trim();
    if (!text) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              replies: [
                ...t.replies,
                {
                  id: `r-${Date.now()}`,
                  author: 'You',
                  role: 'Community Member',
                  text,
                  timeAgo: 'Just now',
                },
              ],
            }
          : t
      )
    );
    setReplyDrafts((prev) => ({ ...prev, [threadId]: '' }));
  };

  const handleCreateThread = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThreadTitle.trim() || !newThreadBody.trim()) return;
    const created: ForumThread = {
      id: `t-${Date.now()}`,
      category: newThreadCategory,
      title: newThreadTitle.trim(),
      author: 'You',
      timeAgo: 'Just now',
      summary: newThreadBody.trim(),
      upvotes: 1,
      replies: [],
    };
    setThreads((prev) => [created, ...prev]);
    setExpandedThreadId(created.id);
    setNewThreadTitle('');
    setNewThreadBody('');
    setShowNewThreadForm(false);
  };

  return (
    <div className="min-h-screen bg-[#151820] p-4 md:p-8 pb-32 animate-in fade-in">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-3 py-2 rounded-[6px] bg-[#1a1e28] text-gray-300 hover:text-white text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft size={15} /> Back
          </button>

          <button
            type="button"
            onClick={() => navigate('/support?view=suggestion')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#fb8a55]/15 hover:bg-[#fb8a55]/25 text-[#fb8a55] rounded-[6px] text-[10px] font-black uppercase tracking-widest transition-colors cursor-pointer whitespace-nowrap"
          >
            <MessageCircle size={14} /> Open Support Ticket
          </button>
        </div>

        {/* Hero Search */}
        <div className="rounded-[10px] bg-[#1a1e28] p-6 md:p-8 text-center space-y-5">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tighter">
              LuciSin <span className="text-[#fb8a55]">Help Center</span>
            </h1>
            <p className="text-xs md:text-sm text-gray-400 max-w-xl mx-auto">
              Choose a help destination below for platform guides, creator profit &amp; payout rules, or the live moderation forum.
            </p>
          </div>

          <div className="max-w-xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search site help, profit guidelines, or moderation discussions..."
              className="w-full bg-[#232836] rounded-[8px] py-3.5 pl-11 pr-4 text-sm text-white placeholder-gray-500 focus:ring-1 focus:ring-[#fb8a55] outline-none transition-all font-semibold"
            />
          </div>
        </div>

        {/* 3-Column Help Hub Grid: Site Help | Creator Profit | Moderation Forum */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => selectSection('site')}
            className={`text-left rounded-[10px] p-5 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
              activeSection === 'site'
                ? 'bg-[#232836] ring-2 ring-[#fb8a55]'
                : 'bg-[#1a1e28] hover:bg-[#212531]'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-[8px] bg-[#fb8a55]/15 text-[#fb8a55] flex items-center justify-center">
                  <BookOpen size={20} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#fb8a55]">
                  {siteFaqs.length} Guides
                </span>
              </div>
              <div>
                <h2 className="text-base font-black text-white uppercase tracking-tight">
                  Site Help &amp; Guides
                </h2>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Verification steps, streaming, Intimacy circles, commissions, and account settings.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-[#fb8a55]">
              <span>{activeSection === 'site' ? 'Viewing Guides' : 'Open Site Help'}</span>
              <ArrowUpRight size={14} />
            </div>
          </button>

          <button
            type="button"
            onClick={() => selectSection('profit')}
            className={`text-left rounded-[10px] p-5 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
              activeSection === 'profit'
                ? 'bg-[#232836] ring-2 ring-emerald-400'
                : 'bg-[#1a1e28] hover:bg-[#212531]'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-[8px] bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                  <DollarSign size={20} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                  85% Split
                </span>
              </div>
              <div>
                <h2 className="text-base font-black text-white uppercase tracking-tight">
                  Creator Profit Help
                </h2>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Payout schedules, LSC monetization rules, agenda missions, and profit approval criteria.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-emerald-400">
              <span>{activeSection === 'profit' ? 'Viewing Profit Docs' : 'Explore Profit Help'}</span>
              <ArrowUpRight size={14} />
            </div>
          </button>

          <button
            type="button"
            onClick={() => selectSection('forum')}
            className={`text-left rounded-[10px] p-5 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
              activeSection === 'forum'
                ? 'bg-[#232836] ring-2 ring-pink-400'
                : 'bg-[#1a1e28] hover:bg-[#212531]'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-[8px] bg-pink-500/15 text-pink-400 flex items-center justify-center">
                  <Gavel size={20} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider text-pink-400 tabular-nums">
                  {threads.length} Threads
                </span>
              </div>
              <div>
                <h2 className="text-base font-black text-white uppercase tracking-tight">
                  Moderation Forum
                </h2>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Discuss tagging policies, submit community appeals, and ask moderators directly.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-pink-400">
              <span>{activeSection === 'forum' ? 'Viewing Forum' : 'Open Forum'}</span>
              <ArrowUpRight size={14} />
            </div>
          </button>
        </div>

        {/* Active Section Body */}
        {activeSection !== 'forum' ? (
          <div className="space-y-5">
            {activeSection === 'profit' && (
              <div className="rounded-[10px] bg-[#1a1e28] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-400">
                    <Coins size={15} /> Ready to monetize your account?
                  </div>
                  <p className="text-xs text-gray-300">
                    Check your creator profit approval status or complete weekly agenda missions on the Points hub.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate('/points?tab=profit')}
                    className="px-4 py-2 rounded-[6px] bg-emerald-500 hover:bg-emerald-400 text-[#14161e] text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Profit Approval
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/earnings')}
                    className="px-4 py-2 rounded-[6px] bg-[#232836] hover:bg-[#2c3244] text-white text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Earnings Ledger
                  </button>
                </div>
              </div>
            )}

            <div className="bg-[#1a1e28] rounded-[10px] overflow-hidden shadow-xl divide-y divide-white/5">
              {activeFaqs.map((faq, i) => (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(openIndex === i ? null : i)}
                    className="w-full p-5 flex items-center justify-between text-left hover:bg-[#212531] transition-colors cursor-pointer"
                  >
                    <span className="font-bold text-sm text-gray-100">{faq.q}</span>
                    <ChevronDown
                      size={16}
                      className={`text-gray-400 transition-transform duration-200 ${
                        openIndex === i
                          ? `rotate-180 ${activeSection === 'profit' ? 'text-emerald-400' : 'text-[#fb8a55]'}`
                          : ''
                      }`}
                    />
                  </button>
                  {openIndex === i && (
                    <div className="px-5 pb-5">
                      <p className="text-xs md:text-sm text-gray-300 leading-relaxed bg-[#232836] p-4 rounded-[8px]">
                        {faq.a}
                      </p>
                    </div>
                  )}
                </div>
              ))}
              {activeFaqs.length === 0 && (
                <div className="p-10 text-center text-gray-400 font-bold uppercase tracking-widest text-xs">
                  No help articles matched your query.
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Moderation Forum View */
          <div className="space-y-5">
            <div className="rounded-[10px] bg-[#1a1e28] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(['All', 'Appeals', 'Policy Q&A', 'Safety'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setForumCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-[5px] text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                      forumCategory === cat
                        ? 'bg-pink-500 text-white'
                        : 'bg-[#232836] text-gray-300 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowNewThreadForm((p) => !p)}
                className="px-4 py-2 rounded-[6px] bg-[#fb8a55] hover:bg-[#ffa57a] text-[#14161e] text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus size={13} /> New Forum Post
              </button>
            </div>

            {showNewThreadForm && (
              <form onSubmit={handleCreateThread} className="rounded-[10px] bg-[#1a1e28] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-black uppercase tracking-widest text-white">
                    Post to Moderation Forum
                  </h3>
                  <select
                    value={newThreadCategory}
                    onChange={(e) => setNewThreadCategory(e.target.value as any)}
                    className="bg-[#232836] text-white text-xs font-bold px-3 py-1.5 rounded-[5px] outline-none"
                  >
                    <option value="Policy Q&A">Policy Q&amp;A</option>
                    <option value="Appeals">Appeals</option>
                    <option value="Safety">Safety</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={newThreadTitle}
                  onChange={(e) => setNewThreadTitle(e.target.value)}
                  placeholder="Thread title or appeal subject..."
                  className="w-full bg-[#232836] rounded-[6px] px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none"
                />
                <textarea
                  rows={3}
                  value={newThreadBody}
                  onChange={(e) => setNewThreadBody(e.target.value)}
                  placeholder="Describe your policy question or include a post/order ID..."
                  className="w-full bg-[#232836] rounded-[6px] px-4 py-2.5 text-xs text-white placeholder-gray-500 outline-none resize-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowNewThreadForm(false)}
                    className="px-4 py-2 rounded-[5px] bg-[#232836] text-gray-300 text-[10px] font-black uppercase tracking-wider cursor-pointer whitespace-nowrap"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-[5px] bg-pink-500 hover:bg-pink-400 text-white text-[10px] font-black uppercase tracking-wider cursor-pointer whitespace-nowrap"
                  >
                    Publish Thread
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {filteredThreads.map((thread) => {
                const isExpanded = expandedThreadId === thread.id;
                const upvoted = Boolean(upvotedIds[thread.id]);
                const totalUpvotes = thread.upvotes + (upvoted ? 1 : 0);

                return (
                  <div key={thread.id} className="rounded-[10px] bg-[#1a1e28] p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider">
                          <span className="px-2 py-0.5 rounded-[4px] bg-pink-500/15 text-pink-300">
                            {thread.category}
                          </span>
                          <span className="text-gray-400">
                            @{thread.author} &middot; {thread.timeAgo}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setExpandedThreadId(isExpanded ? null : thread.id)}
                          className="text-left text-base font-black text-white hover:text-[#fb8a55] transition-colors cursor-pointer block"
                        >
                          {thread.title}
                        </button>
                        <p className="text-xs text-gray-300 leading-relaxed">{thread.summary}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleUpvote(thread.id)}
                          className={`px-3 py-1.5 rounded-[5px] text-[10px] font-black flex items-center gap-1.5 cursor-pointer tabular-nums transition-colors whitespace-nowrap ${
                            upvoted ? 'bg-[#fb8a55] text-[#14161e]' : 'bg-[#232836] text-gray-300 hover:text-white'
                          }`}
                        >
                          <ThumbsUp size={12} /> {totalUpvotes}
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandedThreadId(isExpanded ? null : thread.id)}
                          className="px-3 py-1.5 rounded-[5px] bg-[#232836] text-gray-300 hover:text-white text-[10px] font-black uppercase tracking-wider cursor-pointer tabular-nums whitespace-nowrap"
                        >
                          {thread.replies.length} Replies
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="pt-3 border-t border-white/10 space-y-3">
                        {thread.replies.map((reply) => (
                          <div key={reply.id} className="rounded-[6px] bg-[#232836] p-3 space-y-1">
                            <div className="flex items-center justify-between text-[10px] font-bold">
                              <span className="text-white">
                                @{reply.author}{' '}
                                <span className="text-pink-300 font-black uppercase ml-1">{reply.role}</span>
                              </span>
                              <span className="text-gray-400">{reply.timeAgo}</span>
                            </div>
                            <p className="text-xs text-gray-200 leading-relaxed">{reply.text}</p>
                          </div>
                        ))}

                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={replyDrafts[thread.id] || ''}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [thread.id]: e.target.value }))
                            }
                            onKeyDown={(e) => e.key === 'Enter' && handleAddReply(thread.id)}
                            placeholder="Write a forum reply..."
                            className="flex-1 bg-[#232836] rounded-[6px] px-3.5 py-2 text-xs text-white placeholder-gray-500 outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddReply(thread.id)}
                            className="px-3.5 py-2 rounded-[6px] bg-[#fb8a55] hover:bg-[#ffa57a] text-[#14161e] text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Send size={12} /> Reply
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Community Stats */}
        <div className="space-y-4">
          <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
            <LifeBuoy size={18} className="text-[#fb8a55]" /> Support SLA &amp; Moderation Metrics
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, i) => (
              <div
                key={i}
                className="bg-[#1a1e28] p-5 rounded-[10px] flex flex-col items-center justify-center text-center"
              >
                <div className={`p-3 rounded-full bg-[#232836] mb-3 ${stat.color}`}>
                  <stat.icon size={20} />
                </div>
                <div className="text-2xl font-black text-white mb-0.5 tracking-tight tabular-nums">
                  {stat.value}
                </div>
                <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
