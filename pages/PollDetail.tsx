import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart2,
  Clock,
  Users,
  Share2,
  ShieldCheck,
  Image as ImageIcon,
  MessageCircle,
  Flame,
  Bookmark,
  Gift,
  Loader2,
  Info,
  Ticket,
  Target,
  Check,
} from 'lucide-react';
import { api } from '../services/api';
import { authService } from '../services/authService';
import { DiscussionSection } from '../components/comments/DiscussionSection';
import { AdCard } from '../components/ads/AdCard';
import { TipModal } from '../components/TipModal';
import { LazyImage } from '../components/LazyImage';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { db } from '../services/db';
import { ExploreMore } from '../components/ExploreMore';
import { getShatterAvatar } from '../utils/shatterMedia';
import { haptics } from '../utils/haptics';

interface PollOption {
  id: string;
  label: string;
  votes: number;
  image?: string;
}

interface Marker {
  id: string;
  x: number;
  y: number;
  label: string;
  votes: number;
}

export default function PollDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  const isAdultMode = currentUser?.contentPreference === 'adult';

  const [loading, setLoading] = useState(true);
  const [poll, setPoll] = useState<any>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [selectedPointerIds, setSelectedPointerIds] = useState<string[]>([]);
  const [isVoting, setIsVoting] = useState(false);

  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [heat, setHeat] = useState(420);
  const [tipModalOpen, setTipModalOpen] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [shareNotice, setShareNotice] = useState(false);
  const [comments, setComments] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const data = await api.get<any>(`/posts/${id}`);
        if (data && data.type === 'POLL') {
          const normalized = data.pollData
            ? {
                ...data,
                ...data.pollData,
                pollType: data.pollData.type || data.pollType,
                totalVotes: (data.pollData.markers || data.pollData.options || []).reduce(
                  (acc: number, item: any) => acc + (item.votes || 0),
                  0
                ),
              }
            : data;
          setPoll(normalized);
        } else {
          setPoll({
            id: id || 'poll_101',
            question: 'Which platform interface theme do you prefer?',
            description:
              'Help us guide the next visual refinement across galleries, creator channels, and interactive streams.',
            pollType: 'community',
            mode: 'standard',
            totalVotes: 1240,
            endsAt: '24h',
            options: [
              { id: 'opt1', label: 'Fox Peach Studio', votes: 450 },
              { id: 'opt2', label: 'Dark Charcoal Pro', votes: 680 },
              { id: 'opt3', label: 'Classic Editorial', votes: 110 },
            ],
            user: {
              displayName: 'Studio Curator',
              username: 'curator',
              avatar: getShatterAvatar('admin'),
            },
          });
        }
      } catch (error) {
        console.error('Failed to fetch poll', error);
      }

      setComments([
        { id: 1, user: 'Voter1', avatar: getShatterAvatar('voter_21'), text: 'Dark charcoal pro is clean and easy on the eyes!', time: '1h ago', likes: 10 },
        { id: 2, user: 'Voter2', avatar: getShatterAvatar('voter_22'), text: 'Fox Peach highlights work really well here.', time: '2h ago', likes: 4 },
      ]);

      setLoading(false);
    };
    loadData();
    const main = document.getElementById('main-content');
    if (main) main.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [id]);

  const fetchExplore = useCallback(
    async (cursor?: string) => {
      await new Promise((r) => setTimeout(r, 500));
      const items: any[] = [];
      const injectedItems = await db.injectContent(items);
      const nextCursor = (parseInt(cursor || '0', 10) + 1).toString();
      return { items: injectedItems, nextCursor };
    },
    [isAdultMode]
  );

  const { data: exploreItems, loading: exploreLoading } = useInfiniteScroll(fetchExplore);

  const handleVote = async (optionId: string) => {
    if (!optionId || isVoting) return;
    if (poll?.pollType === 'pointer_ticket' || poll?.type === 'pointer_ticket') {
      haptics.tap();
      const rule = poll.selectionMode || 'single';
      const clickedMarker = (poll.markers || []).find((m: any) => m.id === optionId);
      const section = (poll.sections || []).find((s: any) => s.id === clickedMarker?.sectionId);
      setSelectedPointerIds((prev) => {
        const exists = prev.includes(optionId);
        if (rule === 'single') return exists ? [] : [optionId];
        const secRule = rule === 'multiple' ? 'multiple' : section?.selectionMode || 'single';
        if (secRule === 'single' && clickedMarker?.sectionId) {
          const siblings = new Set(
            (poll.markers || [])
              .filter((m: any) => m.sectionId === clickedMarker.sectionId)
              .map((m: any) => m.id)
          );
          const filtered = prev.filter((idItem) => !siblings.has(idItem));
          return exists ? filtered : [...filtered, optionId];
        }
        return exists ? prev.filter((idItem) => idItem !== optionId) : [...prev, optionId];
      });
      return;
    }

    haptics.success();
    setIsVoting(true);
    setSelectedOption(optionId);
    await new Promise((r) => setTimeout(r, 500));
    setPoll((prev: any) => {
      const isMarker = prev.mode === 'interactive';
      if (isMarker) {
        return {
          ...prev,
          markers: prev.markers.map((m: any) => (m.id === optionId ? { ...m, votes: m.votes + 1 } : m)),
          totalVotes: prev.totalVotes + 1,
        };
      }
      return {
        ...prev,
        options: prev.options.map((opt: any) => (opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt)),
        totalVotes: prev.totalVotes + 1,
      };
    });
    setIsVoting(false);
  };

  const handleSubmitPointerVote = () => {
    if (selectedPointerIds.length === 0) return;
    haptics.success();
    setPoll((prev: any) => ({
      ...prev,
      markers: (prev.markers || []).map((m: any) =>
        selectedPointerIds.includes(m.id) ? { ...m, votes: (m.votes || 0) + 1 } : m
      ),
      totalVotes: (prev.totalVotes || 0) + selectedPointerIds.length,
    }));
    setSelectedOption('submitted');
  };

  const handleShare = () => {
    haptics.tap();
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setShareNotice(true);
    setTimeout(() => setShareNotice(false), 2500);
  };

  if (loading || !poll) {
    return (
      <div className="min-h-screen bg-[#151820] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#fb8a55]" size={36} />
      </div>
    );
  }

  const isTicket = poll.pollType === 'ticket_pool';
  const isPointerTicket = poll.pollType === 'pointer_ticket' || poll.type === 'pointer_ticket';
  const isInteractive = poll.mode === 'interactive';
  const isMedia = poll.mode === 'media';

  if (isTicket) {
    return (
      <div className="min-h-screen bg-[#151820] text-[#f4f4f5] font-sans flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#1a1e28] rounded-2xl p-8 text-center shadow-2xl space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-[#fb8a55]/15 flex items-center justify-center mx-auto text-[#fb8a55]">
            <Ticket size={30} />
          </div>
          <div className="text-xs font-black text-[#fb8a55] uppercase tracking-wider">
            In-Feed Fast Farming Only
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Ticket Pools Run Live in Feed
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            Ticket Pools are played directly inside the main feed with instant multipliers (1x, 5x, 10x, 25x) so you never lose your browsing position.
          </p>
          <button
            type="button"
            onClick={() => navigate('/home')}
            className="w-full py-3.5 px-6 rounded-xl bg-[#fb8a55] hover:bg-[#ffa070] text-[#14161e] text-xs font-black uppercase tracking-wider transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Ticket size={16} />
            <span>Return to Feed to Farm Tickets</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#151820] text-[#f4f4f5] font-sans pb-28">
      <TipModal isOpen={tipModalOpen} onClose={() => setTipModalOpen(false)} creatorName={poll?.user?.displayName || 'Creator'} />

      <div className="sticky top-0 z-40 bg-[#1a1e28]/95 backdrop-blur-lg h-14 flex items-center px-4 md:px-8 justify-between shadow-sm">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-white text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        {shareNotice && (
          <div className="px-3.5 py-1.5 rounded-lg bg-[#fb8a55]/15 text-[#fb8a55] text-xs font-bold flex items-center gap-1.5">
            <Check size={14} />
            <span>Poll link copied</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleShare}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs font-bold text-gray-200 hover:text-white transition-colors whitespace-nowrap"
        >
          <Share2 size={15} />
          <span>Share</span>
        </button>
      </div>

      <div className="max-w-[1440px] mx-auto pt-8 px-4 md:px-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* LEFT STAGE */}
          <div className="flex-1 min-w-0 w-full space-y-6">
            <div className="bg-[#1a1e28] rounded-2xl p-6 md:p-10 space-y-8">
              {/* Type label */}
              <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider">
                {isPointerTicket && (
                  <span className="text-[#fb8a55] flex items-center gap-1.5">
                    <Target size={14} /> Pointer Ticket
                  </span>
                )}
                {!isPointerTicket && isInteractive && (
                  <span className="text-pink-400 flex items-center gap-1.5">
                    <BarChart2 size={14} /> Interactive Map
                  </span>
                )}
                {isMedia && (
                  <span className="text-[#fb8a55] flex items-center gap-1.5">
                    <ImageIcon size={14} /> Visual Vote
                  </span>
                )}
                {!isPointerTicket && !isInteractive && !isMedia && (
                  <span className="text-[#fb8a55] flex items-center gap-1.5">
                    <BarChart2 size={14} /> Community Poll
                  </span>
                )}
              </div>

              <h1 className="text-2xl md:text-4xl font-black text-white tracking-tight leading-tight text-center max-w-3xl mx-auto">
                {poll.question}
              </h1>

              {isPointerTicket ? (
                <div className="space-y-4 max-w-2xl mx-auto">
                  {poll.image && (
                    <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#151820]">
                      <LazyImage src={poll.image} className="w-full h-full object-cover opacity-90" />
                      {(poll.markers || []).map((m: any, idx: number) => {
                        const isSel = selectedPointerIds.includes(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => handleVote(m.id)}
                            style={{ left: `${m.x}%`, top: `${m.y}%` }}
                            className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 px-3 h-7 rounded-full text-[11px] font-black shadow-xl transition-transform whitespace-nowrap ${
                              isSel
                                ? 'bg-[#fb8a55] text-[#14161e] scale-110'
                                : 'bg-[#1a1e28]/90 text-white hover:bg-[#232836]'
                            }`}
                          >
                            {idx + 1} · {m.label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {(poll.sections || []).map((sec: any, sIdx: number) => (
                    <div key={sec.id} className="bg-[#232836] rounded-xl p-4 space-y-2.5">
                      <div className="text-xs font-black text-white tabular-nums">
                        {sIdx + 1}. {sec.title}
                      </div>
                      <div className="space-y-1.5">
                        {(poll.markers || [])
                          .filter((m: any) => m.sectionId === sec.id)
                          .map((m: any, mIdx: number) => {
                            const isSel = selectedPointerIds.includes(m.id);
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => handleVote(m.id)}
                                className={`w-full text-left px-3.5 py-2.5 rounded-lg flex items-center justify-between text-xs font-bold transition-colors whitespace-nowrap ${
                                  isSel
                                    ? 'bg-[#fb8a55] text-[#14161e]'
                                    : 'bg-[#1a1e28] hover:bg-[#151820] text-gray-200'
                                }`}
                              >
                                <span className="flex items-center gap-2 truncate">
                                  <Check size={13} className={isSel ? 'opacity-100' : 'opacity-25'} />
                                  <span>
                                    {sIdx + 1}.{mIdx + 1} {m.label}
                                  </span>
                                </span>
                                <span className="text-xs font-mono tabular-nums">{m.votes} pts</span>
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={handleSubmitPointerVote}
                    disabled={selectedPointerIds.length === 0}
                    className="w-full py-3.5 rounded-xl bg-[#fb8a55] hover:bg-[#ffa070] disabled:opacity-45 text-[#14161e] text-xs font-black uppercase tracking-wider transition-colors whitespace-nowrap"
                  >
                    {selectedOption === 'submitted'
                      ? 'Pointer Selection Submitted'
                      : `Submit Pointer Selection (${selectedPointerIds.length})`}
                  </button>
                </div>
              ) : isInteractive ? (
                <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#151820] group mx-auto max-w-2xl">
                  <LazyImage src={poll.image} className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity" />
                  {poll.markers?.map((m: Marker) => (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => handleVote(m.id)}
                      className="absolute -translate-x-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-[#fb8a55] hover:bg-[#ffa070] text-[#14161e] flex items-center justify-center text-xs font-black shadow-xl transition-transform hover:scale-110 whitespace-nowrap tabular-nums"
                      style={{ left: `${m.x}%`, top: `${m.y}%` }}
                    >
                      {m.votes > 0 ? m.votes : m.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-3 max-w-xl mx-auto">
                  {poll.options.map((opt: PollOption) => {
                    const percent = poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
                    const isSelected = selectedOption === opt.id;
                    return (
                      <button
                        type="button"
                        key={opt.id}
                        onClick={() => handleVote(opt.id)}
                        className={`relative w-full h-14 rounded-xl overflow-hidden text-left transition-colors bg-[#232836] hover:bg-[#2d3344] ${
                          isSelected ? 'ring-2 ring-[#fb8a55]' : ''
                        }`}
                      >
                        <div
                          className="absolute inset-y-0 left-0 bg-[#fb8a55]/25 transition-all duration-700"
                          style={{ width: `${selectedOption || isVoting ? percent : 0}%` }}
                        />
                        <div className="relative z-10 h-full flex items-center justify-between px-5 gap-4">
                          <span className="font-bold text-sm text-white truncate">{opt.label}</span>
                          {(selectedOption || isVoting) && (
                            <span className="font-black text-[#fb8a55] text-xs tabular-nums shrink-0">
                              {percent}%
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center justify-center gap-4 text-xs font-bold text-gray-400 pt-4 border-t border-white/5 tabular-nums">
                <span className="flex items-center gap-1.5">
                  <Users size={14} className="text-[#fb8a55]" /> {poll.totalVotes.toLocaleString()} Votes
                </span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1.5">
                  <Clock size={14} className="text-[#fb8a55]" /> Ends in {poll.endsAt || '24h'}
                </span>
              </div>

              {/* Action Strip */}
              <div className="flex flex-wrap items-center justify-between pt-4 border-t border-white/5 gap-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (isLiked) haptics.unlike();
                      else haptics.like();
                      setIsLiked(!isLiked);
                      setHeat((h) => (isLiked ? h - 1 : h + 1));
                    }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-black transition-colors whitespace-nowrap tabular-nums ${
                      isLiked ? 'bg-[#fb8a55] text-[#14161e]' : 'bg-[#232836] text-white hover:bg-[#2d3344]'
                    }`}
                  >
                    <Flame size={18} fill={isLiked ? 'currentColor' : 'none'} />
                    <span>{heat.toLocaleString()}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => haptics.tap()}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-sm font-bold text-gray-200 transition-colors whitespace-nowrap tabular-nums"
                  >
                    <MessageCircle size={18} />
                    <span>{comments.length}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      haptics.tap();
                      setTipModalOpen(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 text-pink-400 text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    <Gift size={18} />
                    <span>Tip</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      haptics.tap();
                      setIsSaved(!isSaved);
                    }}
                    className={`p-2.5 rounded-lg transition-colors whitespace-nowrap ${
                      isSaved ? 'bg-[#fb8a55] text-[#14161e]' : 'bg-[#232836] text-gray-200 hover:bg-[#2d3344]'
                    }`}
                  >
                    <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="p-2.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-gray-200 hover:text-white transition-colors whitespace-nowrap"
                  >
                    <Share2 size={18} />
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-[#1a1e28] rounded-2xl p-6">
              <DiscussionSection initialComments={comments} />
            </div>
          </div>

          {/* RIGHT SIDEBAR */}
          <div className="w-full lg:w-[350px] space-y-6 shrink-0">
            <div className="bg-[#1a1e28] rounded-2xl p-6 space-y-5">
              <div
                className="flex items-center gap-4 cursor-pointer group"
                onClick={() => navigate(`/profile/${poll.user.username}`)}
              >
                <img
                  src={poll.user.avatar}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#232836]"
                  alt={poll.user.displayName}
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-white text-lg leading-tight truncate group-hover:text-[#fb8a55] transition-colors">
                    {poll.user.displayName}
                  </h3>
                  <p className="text-xs text-[#fb8a55] font-semibold flex items-center gap-1 mt-0.5">
                    <ShieldCheck size={13} /> Verified Creator
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsFollowing(!isFollowing)}
                className={`w-full font-black py-3 rounded-xl text-xs uppercase tracking-wider transition-colors whitespace-nowrap ${
                  isFollowing
                    ? 'bg-[#232836] hover:bg-[#2d3344] text-gray-200'
                    : 'bg-[#fb8a55] hover:bg-[#ffa070] text-[#14161e]'
                }`}
              >
                {isFollowing ? 'Following' : 'Join Pride'}
              </button>

              {poll.description && (
                <div className="pt-4 border-t border-white/5 space-y-2">
                  <div className="flex items-center gap-2 text-[#fb8a55]">
                    <Info size={15} />
                    <h4 className="text-xs font-black uppercase tracking-wider">Poll Details</h4>
                  </div>
                  <p className="text-xs text-gray-300 leading-relaxed">{poll.description}</p>
                </div>
              )}
            </div>

            <AdCard height="h-[280px]" className="w-full rounded-2xl" title="Featured Partner" />
          </div>
        </div>

        <ExploreMore
          items={exploreItems}
          loading={exploreLoading}
          onTip={() => {}}
          onItemClick={(nextId) => navigate(nextId.toString().includes('poll') ? `/poll/${nextId}` : `/post/${nextId}`)}
        />
      </div>
    </div>
  );
}
