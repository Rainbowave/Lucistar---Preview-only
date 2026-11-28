import React, { useState } from 'react';
import {
  Heart,
  Sparkles,
  Users,
  Crown,
  Flame,
  Swords,
  Pencil,
  Check,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { User } from '../types';
import {
  PARTNER_CANDIDATES,
  RELATIONSHIP_OPTIONS,
  RelationshipPreset,
  useProfilePartner,
} from '../services/lucistyleService';
import { getShatterAvatar, resolveSafeAvatarUrl } from '../utils/shatterMedia';
import { ShapedAvatar } from './ShapedAvatar';
import { AvatarShapeKind } from '../utils/lucistyleData';

interface ProfilePartnerCardProps {
  user: User;
  primaryShape?: AvatarShapeKind;
  accentColor?: string;
  isCompact?: boolean;
}

function getRelationshipIcon(rel: RelationshipPreset) {
  switch (rel) {
    case 'Soulmate':
      return Sparkles;
    case 'Duo':
      return Users;
    case 'Bestie':
      return Crown;
    case 'Co-Creator':
      return Flame;
    case 'Rival':
      return Swords;
    default:
      return Heart;
  }
}

export const ProfilePartnerCard: React.FC<ProfilePartnerCardProps> = ({
  user,
  primaryShape = 'circle',
  accentColor = '#fb8a55',
  isCompact = false,
}) => {
  const navigate = useNavigate();
  const cleanUser = (user.username || user.id || 'creator').replace(/^@/, '');
  const { partnerConfig, updatePartnerConfig } = useProfilePartner(cleanUser);
  const [isEditing, setIsEditing] = useState(false);
  const [draftRelationship, setDraftRelationship] = useState<RelationshipPreset>(
    partnerConfig.relationship
  );
  const [draftCustomLabel, setDraftCustomLabel] = useState(
    partnerConfig.customRelationshipLabel || ''
  );
  const [draftPartnerUsername, setDraftPartnerUsername] = useState(partnerConfig.partnerUsername);

  const openEditor = () => {
    setDraftRelationship(partnerConfig.relationship);
    setDraftCustomLabel(partnerConfig.customRelationshipLabel || '');
    setDraftPartnerUsername(partnerConfig.partnerUsername);
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedCandidate = PARTNER_CANDIDATES.find(
      (c) => c.username.toLowerCase() === draftPartnerUsername.toLowerCase()
    );
    const prevChanged =
      partnerConfig.partnerUsername.toLowerCase() !==
      (matchedCandidate?.username || draftPartnerUsername || 'sarahnoir').toLowerCase();

    updatePartnerConfig({
      partnerUsername: matchedCandidate?.username || draftPartnerUsername || 'sarahnoir',
      partnerDisplayName:
        matchedCandidate?.displayName ||
        (draftPartnerUsername
          ? draftPartnerUsername.charAt(0).toUpperCase() + draftPartnerUsername.slice(1)
          : 'Sarah Noir'),
      partnerAvatarUrl:
        matchedCandidate?.avatarUrl || getShatterAvatar(draftPartnerUsername || 'partner'),
      partnerLevel: matchedCandidate?.level || 52,
      relationship: draftRelationship,
      customRelationshipLabel: draftCustomLabel.trim(),
      sinceLabel: partnerConfig.sinceLabel || '2026',
      previousBond: prevChanged
        ? {
            username: partnerConfig.partnerUsername,
            displayName: partnerConfig.partnerDisplayName,
            avatarUrl: partnerConfig.partnerAvatarUrl,
            relationship: partnerConfig.relationship,
            period: `${partnerConfig.sinceLabel || '2025'} – Present`,
          }
        : partnerConfig.previousBond,
    });
    setIsEditing(false);
  };

  const relOption =
    RELATIONSHIP_OPTIONS.find((r) => r.id === partnerConfig.relationship) ||
    RELATIONSHIP_OPTIONS[0];
  const RelIcon = getRelationshipIcon(partnerConfig.relationship);
  const resolvedRelLabel =
    partnerConfig.relationship === 'Custom' && partnerConfig.customRelationshipLabel.trim()
      ? partnerConfig.customRelationshipLabel.trim()
      : relOption.label;

  const primaryAvatar = resolveSafeAvatarUrl(user.avatarUrl, cleanUser);
  const partnerAvatar = resolveSafeAvatarUrl(
    partnerConfig.partnerAvatarUrl,
    partnerConfig.partnerUsername
  );

  const previousBond = partnerConfig.previousBond || {
    username:
      PARTNER_CANDIDATES.find(
        (c) =>
          c.username.toLowerCase() !== cleanUser.toLowerCase() &&
          c.username.toLowerCase() !== partnerConfig.partnerUsername.toLowerCase()
      )?.username || 'neonrider',
    displayName:
      PARTNER_CANDIDATES.find(
        (c) =>
          c.username.toLowerCase() !== cleanUser.toLowerCase() &&
          c.username.toLowerCase() !== partnerConfig.partnerUsername.toLowerCase()
      )?.displayName || 'Neon Rider',
    avatarUrl: getShatterAvatar('chat_m2'),
    relationship: 'Co-Creator' as RelationshipPreset,
    period: '2024 – 2025',
  };

  return (
    <div
      className={`group/bond relative border-0 transition-all duration-300 ease-out ${
        isEditing
          ? 'w-full max-w-[380px] ml-auto rounded-[8px] bg-[#17191d]/95 p-3 shadow-xl'
          : isCompact
            ? 'w-fit max-w-[380px] ml-auto rounded-[8px] bg-transparent p-0 hover:bg-[#17191d]/95 hover:p-3 hover:shadow-xl'
            : 'rounded-[8px] bg-transparent p-0 hover:bg-[#17191d]/95 hover:p-3 hover:shadow-xl'
      }`}
    >
      {/* FOLDED STATE: No container box — purely 2 profile pictures with middle relationship icon; unfolds smoothly on hover */}
      <div className="flex items-center justify-between gap-2 transition-all duration-300 ease-out">
        <div className="flex items-center min-w-0">
          <img
            src={primaryAvatar}
            alt={user.displayName || cleanUser}
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-[6px] object-cover shrink-0 transition-transform duration-300 ease-out group-hover/bond:scale-105"
          />
          <div
            className={`min-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 ease-out ${
              isEditing
                ? 'max-w-[105px] opacity-100 ml-2'
                : 'max-w-0 opacity-0 ml-0 group-hover/bond:max-w-[105px] group-hover/bond:opacity-100 group-hover/bond:ml-2'
            }`}
          >
            <span className="text-[11px] font-black text-white truncate block leading-tight">
              {user.displayName || cleanUser}
            </span>
            <span className="text-[9px] font-bold text-[#fb8a55] truncate block leading-tight">
              @{cleanUser}
            </span>
          </div>
        </div>

        {/* Center Relationship Icon (unfolds label smoothly on hover) */}
        <button
          type="button"
          onClick={() => (isEditing ? setIsEditing(false) : openEditor())}
          className={`inline-flex items-center justify-center rounded-[5px] text-[10px] font-black uppercase tracking-wider transition-all duration-300 ease-out cursor-pointer shrink-0 ${
            isEditing
              ? 'px-2.5 py-1 bg-[#21232a]'
              : 'p-1 bg-transparent group-hover/bond:px-2.5 group-hover/bond:py-1 group-hover/bond:bg-[#21232a]'
          }`}
          style={{
            color: '#ffffff',
          }}
          title={`${resolvedRelLabel} — Hover to unfold user profile & previous bond`}
        >
          <RelIcon
            size={14}
            style={{ color: relOption.accent }}
            fill={partnerConfig.relationship === 'Partner' ? 'currentColor' : 'none'}
            className="shrink-0 transition-transform duration-300 ease-out group-hover/bond:scale-110"
          />
          <span
            className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-out ${
              isEditing
                ? 'max-w-[90px] opacity-100 ml-1.5'
                : 'max-w-0 opacity-0 ml-0 group-hover/bond:max-w-[90px] group-hover/bond:opacity-100 group-hover/bond:ml-1.5'
            }`}
          >
            {resolvedRelLabel}
          </span>
        </button>

        <div className="flex items-center min-w-0 justify-end">
          <div
            className={`min-w-0 overflow-hidden whitespace-nowrap text-right transition-all duration-300 ease-out ${
              isEditing
                ? 'max-w-[105px] opacity-100 mr-2'
                : 'max-w-0 opacity-0 mr-0 group-hover/bond:max-w-[105px] group-hover/bond:opacity-100 group-hover/bond:mr-2'
            }`}
          >
            <span className="text-[11px] font-black text-gray-100 truncate block leading-tight">
              {partnerConfig.partnerDisplayName}
            </span>
            <span className="text-[9px] font-bold text-[#fb8a55] truncate block leading-tight">
              @{partnerConfig.partnerUsername}
            </span>
          </div>
          <img
            src={partnerAvatar}
            alt={partnerConfig.partnerDisplayName}
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-[6px] object-cover shrink-0 transition-transform duration-300 ease-out group-hover/bond:scale-105"
          />
        </div>
      </div>

      {/* ANIMATED UNFOLDING USER PROFILE & PREVIOUS BOND DRAWER ON HOVER */}
      <div
        className={`grid transition-all duration-300 ease-out ${
          isEditing
            ? 'grid-rows-[1fr] opacity-100 mt-3 pt-3 border-t border-white/10'
            : 'grid-rows-[0fr] opacity-0 group-hover/bond:grid-rows-[1fr] group-hover/bond:opacity-100 group-hover/bond:mt-3 group-hover/bond:pt-3 group-hover/bond:border-t group-hover/bond:border-white/10'
        }`}
      >
        <div className="overflow-hidden min-h-0 space-y-2.5">
          {/* Header + Set Relationship Trigger */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">
              Active Bond · Since {partnerConfig.sinceLabel}
            </span>
            <button
              type="button"
              onClick={() => (isEditing ? setIsEditing(false) : openEditor())}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-[4px] bg-[#21232a] hover:bg-white/10 text-[9px] font-black uppercase tracking-wider text-gray-200 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {isEditing ? (
                <>
                  <X size={10} /> Close
                </>
              ) : (
                <>
                  <Pencil size={10} style={{ color: relOption.accent }} /> Set Relationship
                </>
              )}
            </button>
          </div>

          {/* 2 Full Profile Tiles with Middle Icon */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-2">
            {/* Profile 1 (Primary) */}
            <div className="flex items-center gap-2 rounded-[6px] bg-[#21232a] p-2 min-w-0">
              <ShapedAvatar
                src={primaryAvatar}
                alt={user.displayName || cleanUser}
                shape={primaryShape}
                borderColor={accentColor}
                showMetricLoop={false}
                showEffect={false}
                className="w-9 h-9 shrink-0"
                fallbackSeed={cleanUser}
              />
              <div className="min-w-0">
                <span className="text-[11px] font-black text-white truncate block">
                  {user.displayName || cleanUser}
                </span>
                <span className="text-[9px] text-gray-400 font-bold block truncate tabular-nums">
                  @{cleanUser} · LVL {user.level || 42}
                </span>
              </div>
            </div>

            <div className="hidden sm:flex items-center justify-center px-1">
              <span className="w-6 h-6 rounded-full flex items-center justify-center bg-[#121316]">
                <RelIcon size={11} style={{ color: relOption.accent }} />
              </span>
            </div>

            {/* Profile 2 (Partner) */}
            <button
              type="button"
              onClick={() => navigate(`/profile/${partnerConfig.partnerUsername}`)}
              className="group/partner flex items-center justify-between gap-1.5 rounded-[6px] bg-[#21232a] hover:bg-[#2a2d36] p-2 min-w-0 text-left transition-colors cursor-pointer"
              title={`View @${partnerConfig.partnerUsername}`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <ShapedAvatar
                  src={partnerAvatar}
                  alt={partnerConfig.partnerDisplayName}
                  shape={partnerConfig.relationship === 'Partner' ? 'heart' : 'hex'}
                  borderColor={relOption.accent}
                  showMetricLoop={false}
                  showEffect={false}
                  className="w-9 h-9 shrink-0"
                  fallbackSeed={partnerConfig.partnerUsername}
                />
                <div className="min-w-0">
                  <span className="text-[11px] font-black text-white group-hover/partner:text-[#fb8a55] truncate block transition-colors">
                    {partnerConfig.partnerDisplayName}
                  </span>
                  <span className="text-[9px] text-gray-400 font-bold block truncate tabular-nums">
                    @{partnerConfig.partnerUsername} · LVL {partnerConfig.partnerLevel}
                  </span>
                </div>
              </div>
              <ArrowUpRight size={12} className="text-gray-400 group-hover/partner:text-white shrink-0" />
            </button>
          </div>

          {/* Previously Relationship Row (revealed when unfolded on hover) */}
          {previousBond && !isEditing && (
            <div
              onClick={() => navigate(`/profile/${previousBond.username}`)}
              className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[6px] bg-[#121316]/90 hover:bg-[#1a1d24] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[8px] font-black uppercase tracking-widest text-gray-400 shrink-0">
                  Previously:
                </span>
                <img
                  src={previousBond.avatarUrl}
                  alt={previousBond.displayName}
                  referrerPolicy="no-referrer"
                  className="w-4 h-4 rounded-[3px] object-cover shrink-0"
                />
                <span className="text-[10px] font-bold text-gray-200 truncate">
                  {previousBond.displayName}
                </span>
                <span className="text-[9px] font-bold text-gray-400 truncate hidden sm:inline">
                  @{previousBond.username}
                </span>
                <span className="px-1.5 py-0.5 rounded-[3px] bg-[#21232a] text-[8px] font-black uppercase text-[#fb8a55] shrink-0">
                  {previousBond.relationship}
                </span>
              </div>
              <span className="text-[9px] font-mono text-gray-400 shrink-0 tabular-nums">
                {previousBond.period}
              </span>
            </div>
          )}

          {/* Inline Relationship & Partner Customizer */}
          {isEditing && (
            <form
              onSubmit={handleSave}
              className="pt-2 border-t border-white/10 space-y-3 animate-in fade-in duration-150"
            >
              <div>
                <span className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1.5">
                  1. Decide Relationship
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {RELATIONSHIP_OPTIONS.map((opt) => {
                    const OptIcon = getRelationshipIcon(opt.id);
                    const selected = draftRelationship === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDraftRelationship(opt.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                          selected
                            ? 'text-white shadow-md'
                            : 'bg-[#21232a] text-gray-300 hover:text-white'
                        }`}
                        style={
                          selected
                            ? {
                                backgroundColor: `${opt.accent}30`,
                                color: '#ffffff',
                              }
                            : undefined
                        }
                      >
                        <OptIcon size={10} style={{ color: opt.accent }} />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                {draftRelationship === 'Custom' && (
                  <input
                    type="text"
                    maxLength={24}
                    value={draftCustomLabel}
                    onChange={(e) => setDraftCustomLabel(e.target.value)}
                    placeholder="Enter custom bond (e.g. Twin Flame, Archmage)..."
                    className="mt-2 w-full bg-[#121316] border border-white/15 focus:border-[#fb8a55] rounded-[5px] px-3 py-1.5 text-xs font-bold text-white outline-none"
                  />
                )}
              </div>

              <div>
                <span className="block text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1.5">
                  2. Select Partner Profile
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PARTNER_CANDIDATES.filter(
                    (c) => c.username.toLowerCase() !== cleanUser.toLowerCase()
                  ).map((cand) => {
                    const isSelected =
                      draftPartnerUsername.toLowerCase() === cand.username.toLowerCase();
                    return (
                      <button
                        key={cand.username}
                        type="button"
                        onClick={() => setDraftPartnerUsername(cand.username)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[5px] text-[10px] font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#fb8a55]/20 text-white'
                            : 'bg-[#21232a] text-gray-300 hover:text-white'
                        }`}
                      >
                        <img
                          src={cand.avatarUrl}
                          alt={cand.displayName}
                          referrerPolicy="no-referrer"
                          className="w-4 h-4 rounded-[3px] object-cover shrink-0"
                        />
                        <span>{cand.displayName}</span>
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  maxLength={32}
                  value={draftPartnerUsername}
                  onChange={(e) => setDraftPartnerUsername(e.target.value.replace(/^@/, ''))}
                  placeholder="Or type any @username to link..."
                  className="mt-2 w-full bg-[#121316] border border-white/15 focus:border-[#fb8a55] rounded-[5px] px-3 py-1.5 text-xs font-bold text-white outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1.5 rounded-[5px] bg-[#21232a] text-[10px] font-black uppercase text-gray-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[5px] bg-[#fb8a55] hover:bg-[#ffa57a] text-black text-[10px] font-black uppercase tracking-wider cursor-pointer"
                >
                  <Check size={12} /> Save Partner
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
