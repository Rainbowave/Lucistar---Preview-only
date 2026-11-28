import React, { useState, useEffect, useMemo } from 'react';
import {
  Lock,
  Send,
  Check,
  X,
  EyeOff,
  User as UserIcon,
  Inbox,
  Trash2,
  Loader2,
  ArrowUpDown,
  ShieldCheck,
  Sparkles,
  MessageSquareQuote,
} from 'lucide-react';
import {
  User,
  SauceQuestion,
  SauceFlavor,
  SauceVoteType,
  SauceCharacterization,
} from '../types';
import { db } from '../services/db';
import { resolveSafeAvatarUrl, getShatterAvatar } from '../utils/shatterMedia';

interface SauceSecretSectionProps {
  profileUser: User;
  currentUser: User | null;
  isOwnProfile: boolean;
}

type CharacterizationFilter = 'all' | 'saucy' | 'sassy' | 'fresh';
type SortMode = 'top' | 'sauciest' | 'sassiest' | 'newest';

const formatRelativeTime = (timestamp: number): string => {
  const diff = Math.max(0, Date.now() - timestamp);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

const getTierStyles = (characterization: SauceCharacterization) => {
  switch (characterization.tier) {
    case 'certified_saucy':
      return {
        border: 'border-[#fb8a55]/50',
        labelText: 'text-[#fb8a55]',
        bgTint: 'bg-[#fb8a55]/10',
      };
    case 'saucy':
      return {
        border: 'border-[#fb8a55]/30',
        labelText: 'text-[#fb8a55]',
        bgTint: 'bg-[#fb8a55]/10',
      };
    case 'certified_sassy':
      return {
        border: 'border-[#f7bf29]/50',
        labelText: 'text-[#f7bf29]',
        bgTint: 'bg-[#f7bf29]/10',
      };
    case 'sassy':
      return {
        border: 'border-[#f7bf29]/30',
        labelText: 'text-[#f7bf29]',
        bgTint: 'bg-[#f7bf29]/10',
      };
    case 'balanced':
      return {
        border: 'border-white/25',
        labelText: 'text-white',
        bgTint: 'bg-white/5',
      };
    default:
      return {
        border: 'border-white/10',
        labelText: 'text-gray-300',
        bgTint: 'bg-white/5',
      };
  }
};

export const SauceSecretSection: React.FC<SauceSecretSectionProps> = ({
  profileUser,
  currentUser,
  isOwnProfile,
}) => {
  const [questions, setQuestions] = useState<SauceQuestion[]>([]);
  const [loading, setLoading] = useState(true);

  // Ask form state
  const [questionText, setQuestionText] = useState('');
  const [selectedFlavor, setSelectedFlavor] = useState<SauceFlavor>('sauce');
  const [submitting, setSubmitting] = useState(false);
  const [submitNotice, setSubmitNotice] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Owner approval draft answers & flavor overrides
  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>({});
  const [draftFlavors, setDraftFlavors] = useState<Record<string, SauceFlavor>>({});
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Filter & Sort state
  const [charFilter, setCharFilter] = useState<CharacterizationFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('top');

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const data = await db.getSauceQuestions(
        profileUser.id,
        profileUser.username,
        isOwnProfile,
        currentUser?.id
      );
      setQuestions(data);
    } catch (err) {
      console.error('Failed to load Sauce & Secret questions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, [profileUser.id, isOwnProfile, currentUser?.id]);

  const pendingQuestions = useMemo(
    () =>
      questions
        .filter((q) => q.status === 'pending')
        .sort((a, b) => b.createdAt - a.createdAt),
    [questions]
  );

  const approvedQuestions = useMemo(
    () => questions.filter((q) => q.status === 'approved'),
    [questions]
  );

  // Profile-wide vote characterization summary (Saucy vs Sassy)
  const profileSummary = useMemo(() => {
    let totalSaucy = 0;
    let totalSassy = 0;

    approvedQuestions.forEach((q) => {
      totalSaucy += q.saucyVotes || 0;
      totalSassy += q.sassyVotes || 0;
    });

    const totalVotes = totalSaucy + totalSassy;
    const saucyPercent =
      totalVotes > 0 ? Math.round((totalSaucy / totalVotes) * 100) : 50;
    const sassyPercent = 100 - saucyPercent;

    let profileVerdict = 'Awaiting Votes';
    if (totalVotes > 0) {
      if (saucyPercent >= 62) profileVerdict = 'Certified Saucy Profile';
      else if (sassyPercent >= 62) profileVerdict = 'Certified Sassy Profile';
      else profileVerdict = 'Saucy & Sassy Balance';
    }

    return {
      approvedCount: approvedQuestions.length,
      pendingCount: pendingQuestions.length,
      totalSaucy,
      totalSassy,
      totalVotes,
      saucyPercent,
      sassyPercent,
      profileVerdict,
    };
  }, [approvedQuestions, pendingQuestions]);

  // Filtered + sorted approved feed
  const displayedQuestions = useMemo(() => {
    const withChar = approvedQuestions.map((q) => ({
      question: q,
      char: db.characterizeSauceQuestion(q),
    }));

    const filtered = withChar.filter(({ char }) => {
      if (charFilter === 'saucy') {
        return char.tier === 'certified_saucy' || char.tier === 'saucy';
      }
      if (charFilter === 'sassy') {
        return char.tier === 'certified_sassy' || char.tier === 'sassy';
      }
      if (charFilter === 'fresh') {
        return char.tier === 'fresh_whisper';
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sortMode === 'sauciest') {
        return (
          b.question.saucyVotes - a.question.saucyVotes ||
          b.char.saucyPercent - a.char.saucyPercent
        );
      }
      if (sortMode === 'sassiest') {
        return (
          b.question.sassyVotes - a.question.sassyVotes ||
          b.char.sassyPercent - a.char.sassyPercent
        );
      }
      if (sortMode === 'newest') {
        return (
          (b.question.approvedAt || b.question.createdAt) -
          (a.question.approvedAt || a.question.createdAt)
        );
      }
      // 'top'
      return (
        b.char.totalVotes - a.char.totalVotes ||
        b.question.saucyVotes - a.question.saucyVotes
      );
    });

    return filtered;
  }, [approvedQuestions, charFilter, sortMode]);

  const handleAskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = questionText.trim();
    if (trimmed.length < 3) {
      setSubmitError('Please write at least 3 characters for your question.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitNotice(null);

    try {
      const created = await db.askSauceQuestion({
        targetUserId: profileUser.id,
        targetUsername: profileUser.username,
        askerId: currentUser?.id || 'guest',
        askerName: currentUser?.username || currentUser?.displayName || 'Visitor',
        askerAvatar: currentUser?.avatarUrl,
        isAnonymous: false,
        question: trimmed,
        flavor: selectedFlavor,
      });

      setQuestions((prev) => [created, ...prev]);
      setQuestionText('');
      setSubmitNotice(
        isOwnProfile
          ? 'Question added to your approval queue below.'
          : `Sent to @${profileUser.username} for approval before going public.`
      );
    } catch (err) {
      console.error(err);
      setSubmitError('Could not submit question right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (q: SauceQuestion) => {
    setProcessingId(q.id);
    const answerText = draftAnswers[q.id] || '';
    const finalFlavor = draftFlavors[q.id] || q.flavor;

    try {
      await db.approveSauceQuestion(profileUser.id, q.id, answerText, finalFlavor);
      setQuestions((prev) =>
        prev.map((item) =>
          item.id === q.id
            ? {
                ...item,
                status: 'approved',
                answer: answerText.trim(),
                flavor: finalFlavor,
                approvedAt: Date.now(),
              }
            : item
        )
      );
    } catch (err) {
      console.error(err);
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectOrDelete = async (qId: string) => {
    setProcessingId(qId);
    try {
      await db.rejectSauceQuestion(profileUser.id, qId);
      setQuestions((prev) => prev.filter((item) => item.id !== qId));
    } catch (err) {
      console.error(err);
    } finally {
      setProcessingId(null);
    }
  };

  const handleVote = async (q: SauceQuestion, voteType: SauceVoteType) => {
    try {
      const result = await db.voteSauceQuestion(
        profileUser.id,
        q.id,
        voteType,
        currentUser?.id
      );
      setQuestions((prev) =>
        prev.map((item) =>
          item.id === q.id
            ? {
                ...item,
                saucyVotes: result.saucyVotes,
                sassyVotes: result.sassyVotes,
                userVote: result.userVote,
              }
            : item
        )
      );
    } catch (err) {
      console.error('Failed to cast vote:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Overview & Saucy vs Sassy Characterization Summary */}
      <div className="bg-[#16181f] border border-white/10 rounded-[5px] p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <MessageSquareQuote size={16} className="text-[#fb8a55]" />
              <h2 className="text-sm font-black uppercase tracking-widest text-white">
                Sauce &amp; Secret
              </h2>
              <span className="text-gray-600">·</span>
              <span className="text-xs font-bold text-[#fb8a55]">
                {profileSummary.profileVerdict}
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Approved Q&amp;As are rated Saucy or Sassy by the community.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 sm:gap-6 shrink-0 border-t lg:border-t-0 lg:border-l border-white/10 pt-3 lg:pt-0 lg:pl-6">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                Approved
              </div>
              <div className="text-lg font-black text-white tabular-nums">
                {profileSummary.approvedCount}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                Total Votes
              </div>
              <div className="text-lg font-black text-white tabular-nums">
                {profileSummary.totalVotes}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                Saucy / Sassy
              </div>
              <div className="text-lg font-black tabular-nums">
                <span className="text-[#fb8a55]">{profileSummary.saucyPercent}%</span>
                <span className="text-gray-600 mx-1">/</span>
                <span className="text-[#f7bf29]">{profileSummary.sassyPercent}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Aggregate Characterization Meter (Flat solid bars, zero gradients) */}
        <div className="mt-4 pt-3 border-t border-white/5">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider mb-1.5">
            <span className="text-[#fb8a55] flex items-center gap-1 tabular-nums">
              Saucy ({profileSummary.totalSaucy})
            </span>
            <span className="text-[#f7bf29] flex items-center gap-1 tabular-nums">
              Sassy ({profileSummary.totalSassy})
            </span>
          </div>
          <div className="h-2 w-full bg-[#101010] rounded-[3px] overflow-hidden flex border border-white/5">
            <div
              className="h-full bg-[#fb8a55] transition-all duration-300"
              style={{ width: `${profileSummary.saucyPercent}%` }}
            />
            <div
              className="h-full bg-[#f7bf29] transition-all duration-300"
              style={{ width: `${profileSummary.sassyPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Ask a Sauce or Secret Question Composer */}
      <form
        onSubmit={handleAskSubmit}
        className="bg-[#16181f] border border-white/10 rounded-[5px] p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black uppercase tracking-widest text-white">
            Ask @{profileUser.username}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedFlavor('sauce')}
              className={`px-3 py-1.5 rounded-[5px] text-[10px] font-black uppercase tracking-wider border flex items-center gap-1.5 transition-colors ${
                selectedFlavor === 'sauce'
                  ? 'bg-[#fb8a55] text-black border-[#fb8a55]'
                  : 'bg-[#101010] text-gray-400 border-white/10 hover:text-white'
              }`}
            >
              <Sparkles size={12} /> Sauce Prompt
            </button>
            <button
              type="button"
              onClick={() => setSelectedFlavor('secret')}
              className={`px-3 py-1.5 rounded-[5px] text-[10px] font-black uppercase tracking-wider border flex items-center gap-1.5 transition-colors ${
                selectedFlavor === 'secret'
                  ? 'bg-[#f7bf29] text-black border-[#f7bf29]'
                  : 'bg-[#101010] text-gray-400 border-white/10 hover:text-white'
              }`}
            >
              <Lock size={12} /> Secret Prompt
            </button>
          </div>
        </div>

        <textarea
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
          maxLength={500}
          rows={3}
          placeholder={
            selectedFlavor === 'sauce'
              ? `Drop a bold or saucy question for @${profileUser.username}...`
              : `Ask @${profileUser.username} something unfiltered or secret...`
          }
          className="w-full bg-[#101010] border border-white/10 focus:border-[#fb8a55] rounded-[5px] px-3.5 py-2.5 text-sm text-white placeholder-gray-500 outline-none resize-none transition-colors"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] text-gray-500 tabular-nums">
            {questionText.length}/500
          </span>

          <button
            type="submit"
            disabled={submitting || questionText.trim().length < 3}
            className="px-4 py-2 bg-[#fb8a55] hover:bg-[#d07810] disabled:opacity-40 disabled:cursor-not-allowed text-black font-black text-[11px] uppercase tracking-wider rounded-[5px] flex items-center gap-1.5 transition-colors"
          >
            {submitting ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Send size={13} />
            )}
            Send for Approval
          </button>
        </div>

        {submitError && (
          <p className="text-xs text-red-400 font-medium">{submitError}</p>
        )}
        {submitNotice && (
          <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-[5px] px-3 py-2">
            <ShieldCheck size={14} />
            <span>{submitNotice}</span>
          </div>
        )}
      </form>

      {/* Owner Approval Queue (Visible only to profile owner) */}
      {isOwnProfile && (
        <div className="bg-[#16181f] border border-[#fb8a55]/30 rounded-[5px] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Inbox size={16} className="text-[#fb8a55]" />
              <h3 className="text-xs font-black uppercase tracking-widest text-white">
                Pending Approval Queue
              </h3>
              <span className="text-gray-600">·</span>
              <span className="text-xs font-bold text-[#fb8a55] tabular-nums">
                {pendingQuestions.length} awaiting review
              </span>
            </div>
            <span className="text-[11px] text-gray-400">
              Only visible to you until approved
            </span>
          </div>

          {pendingQuestions.length === 0 ? (
            <div className="bg-[#101010] border border-white/5 rounded-[5px] p-4 text-xs text-gray-500">
              No pending questions right now. Questions submitted by visitors appear here for your approval before going public.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingQuestions.map((q) => {
                const chosenFlavor = draftFlavors[q.id] || q.flavor;
                const isBusy = processingId === q.id;
                return (
                  <div
                    key={q.id}
                    className="bg-[#101010] border border-white/10 rounded-[5px] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-gray-400">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-200">
                          {q.isAnonymous ? 'Anonymous' : `@${q.askerName}`}
                        </span>
                        <span>·</span>
                        <span>{formatRelativeTime(q.createdAt)}</span>
                        <span>·</span>
                        <span
                          className={
                            chosenFlavor === 'sauce'
                              ? 'text-[#fb8a55] font-bold uppercase'
                              : 'text-[#f7bf29] font-bold uppercase'
                          }
                        >
                          {chosenFlavor}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setDraftFlavors((prev) => ({
                              ...prev,
                              [q.id]: chosenFlavor === 'sauce' ? 'secret' : 'sauce',
                            }))
                          }
                          className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-[4px] bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10"
                        >
                          Switch to {chosenFlavor === 'sauce' ? 'Secret' : 'Sauce'}
                        </button>
                      </div>
                    </div>

                    <p className="text-sm font-medium text-white leading-relaxed">
                      {q.question}
                    </p>

                    <textarea
                      value={draftAnswers[q.id] || ''}
                      onChange={(e) =>
                        setDraftAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      maxLength={1000}
                      rows={2}
                      placeholder="Write your reply (optional) before approving..."
                      className="w-full bg-[#16181f] border border-white/10 focus:border-[#fb8a55] rounded-[5px] px-3 py-2 text-xs text-white placeholder-gray-500 outline-none resize-none"
                    />

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRejectOrDelete(q.id)}
                        className="px-3 py-1.5 rounded-[5px] text-[11px] font-bold uppercase tracking-wider bg-white/5 hover:bg-red-500/20 text-gray-300 hover:text-red-400 border border-white/10 flex items-center gap-1 transition-colors"
                      >
                        <X size={13} /> Decline
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleApprove(q)}
                        className="px-3.5 py-1.5 rounded-[5px] text-[11px] font-black uppercase tracking-wider bg-[#fb8a55] hover:bg-[#d07810] text-black flex items-center gap-1 transition-colors"
                      >
                        {isBusy ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <Check size={13} />
                        )}
                        Approve &amp; Publish
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Filter by Vote Characterization & Sort Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: 'All Approved' },
            { id: 'saucy', label: 'Saucy' },
            { id: 'sassy', label: 'Sassy' },
            { id: 'fresh', label: 'Fresh' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCharFilter(item.id as CharacterizationFilter)}
              className={`px-3 py-1.5 rounded-[5px] text-[11px] font-bold uppercase tracking-wider border transition-colors ${
                charFilter === item.id
                  ? 'bg-white text-black border-white'
                  : 'bg-[#16181f] text-gray-400 border-white/10 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ArrowUpDown size={13} className="text-gray-400" />
          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="bg-[#16181f] border border-white/10 rounded-[5px] px-2.5 py-1.5 text-xs font-bold text-gray-200 outline-none focus:border-[#fb8a55]"
          >
            <option value="top">Most Voted</option>
            <option value="sauciest">Most Saucy</option>
            <option value="sassiest">Most Sassy</option>
            <option value="newest">Newest Approved</option>
          </select>
        </div>
      </div>

      {/* Approved Public Q&As Feed */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="animate-spin text-[#fb8a55]" size={28} />
        </div>
      ) : displayedQuestions.length === 0 ? (
        <div className="bg-[#16181f] border border-dashed border-white/10 rounded-[5px] py-12 px-6 text-center space-y-2">
          <Sparkles size={24} className="mx-auto text-gray-500" />
          <p className="text-sm font-bold text-white">No approved questions in this tier yet</p>
          <p className="text-xs text-gray-400">
            Ask a question above or vote Saucy / Sassy on approved questions to characterize them.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedQuestions.map(({ question: q, char }) => {
            const tierStyle = getTierStyles(char);
            return (
              <article
                key={q.id}
                className={`bg-[#16181f] border ${tierStyle.border} rounded-[5px] p-5 space-y-4 transition-colors`}
              >
                {/* Card Top Metadata & Vote Characterization Verdict */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    {q.isAnonymous ? (
                      <div className="w-6 h-6 rounded-[4px] bg-[#101010] border border-white/10 flex items-center justify-center text-gray-400">
                        <EyeOff size={12} />
                      </div>
                    ) : q.askerAvatar ? (
                      <img
                        src={resolveSafeAvatarUrl(q.askerAvatar, q.askerName)}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = getShatterAvatar(q.askerName);
                        }}
                        alt={q.askerName}
                        referrerPolicy="no-referrer"
                        className="w-6 h-6 rounded-[4px] object-cover border border-white/10"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-[4px] bg-[#101010] border border-white/10 flex items-center justify-center text-gray-400">
                        <UserIcon size={12} />
                      </div>
                    )}
                    <span className="font-bold text-gray-200">
                      {q.isAnonymous ? 'Anonymous' : `@${q.askerName}`}
                    </span>
                    <span className="text-gray-600">·</span>
                    <span>{formatRelativeTime(q.approvedAt || q.createdAt)}</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div
                      className={`px-2.5 py-1 rounded-[4px] ${tierStyle.bgTint} border ${tierStyle.border} flex items-center gap-1.5`}
                    >
                      <span className={`text-[11px] font-black uppercase tracking-wider ${tierStyle.labelText}`}>
                        {char.label}
                      </span>
                      <span className="text-gray-600">·</span>
                      <span className="text-[11px] font-bold text-gray-300 tabular-nums">
                        {char.dominant === 'sassy'
                          ? `${char.sassyPercent}% Sassy`
                          : `${char.saucyPercent}% Saucy`}
                      </span>
                    </div>

                    {isOwnProfile && (
                      <button
                        type="button"
                        onClick={() => handleRejectOrDelete(q.id)}
                        title="Remove question"
                        className="p-1.5 rounded-[4px] text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Question Content */}
                <p className="text-base font-bold text-white leading-snug">
                  {q.question}
                </p>

                {/* Owner Approved Answer */}
                {q.answer && (
                  <div className="bg-[#101010] border border-white/10 rounded-[5px] p-3.5 space-y-1.5">
                    <div className="flex items-center gap-2 text-[11px] text-gray-400">
                      <img
                        src={resolveSafeAvatarUrl(profileUser.avatarUrl, profileUser.username)}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = getShatterAvatar(profileUser.username);
                        }}
                        alt={profileUser.displayName}
                        className="w-4 h-4 rounded-[3px] object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <span className="font-bold text-gray-200">
                        @{profileUser.username}
                      </span>
                      <span className="text-gray-600">·</span>
                      <span>Approved Answer</span>
                    </div>
                    <p className="text-sm text-gray-200 leading-relaxed">
                      {q.answer}
                    </p>
                  </div>
                )}

                {/* Vote Characterization Split Bar + Interactive Saucy / Sassy Controls */}
                <div className="pt-2 border-t border-white/5 space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-gray-400 tabular-nums">
                    <span>
                      <strong className="text-[#fb8a55]">{char.saucyPercent}%</strong> Saucy ·{' '}
                      <strong className="text-[#f7bf29]">{char.sassyPercent}%</strong> Sassy
                    </span>
                    <span>
                      Votes: <strong className="text-white">{char.totalVotes}</strong>
                    </span>
                  </div>

                  <div className="h-1.5 w-full bg-[#101010] rounded-[3px] overflow-hidden flex">
                    <div
                      className="h-full bg-[#fb8a55] transition-all duration-300"
                      style={{ width: `${char.saucyPercent}%` }}
                    />
                    <div
                      className="h-full bg-[#f7bf29] transition-all duration-300"
                      style={{ width: `${char.sassyPercent}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleVote(q, 'saucy')}
                      className={`px-3.5 py-1.5 rounded-[5px] text-xs font-black uppercase tracking-wider border flex items-center gap-1.5 transition-colors tabular-nums ${
                        q.userVote === 'saucy'
                          ? 'bg-[#fb8a55] text-black border-[#fb8a55]'
                          : 'bg-[#101010] text-gray-300 border-white/10 hover:border-[#fb8a55]/60 hover:text-white'
                      }`}
                    >
                      <span>Saucy</span>
                      <span className="opacity-80">({q.saucyVotes})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleVote(q, 'sassy')}
                      className={`px-3.5 py-1.5 rounded-[5px] text-xs font-black uppercase tracking-wider border flex items-center gap-1.5 transition-colors tabular-nums ${
                        q.userVote === 'sassy'
                          ? 'bg-[#f7bf29] text-black border-[#f7bf29]'
                          : 'bg-[#101010] text-gray-300 border-white/10 hover:border-[#f7bf29]/60 hover:text-white'
                      }`}
                    >
                      <span>Sassy</span>
                      <span className="opacity-80">({q.sassyVotes})</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
