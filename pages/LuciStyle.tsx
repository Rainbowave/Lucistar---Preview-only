import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Palette,
  Layout,
  Gamepad2,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { authService } from '../services/authService';
import { ContentHeader } from '../components/ContentHeader';
import { SHATTER_IMAGES, getShatterImage } from '../utils/shatterMedia';
import { filterByMultiTagsAndQuery, toggleTagSelection } from '../utils/tagFilter';
import {
  LUCISTYLE_UTILITIES,
  PROFILE_ELEMENT_TAGS,
  ARCADE_PET_TAGS,
  TAG_ICON_MAP,
  TAG_IMAGE_MAP,
  RARITY_STYLES,
  PRIDE_RAINBOW_GRADIENT,
  type StyleGroup,
  type StyleSlotTitle,
  type StyleRarity,
  type LuciStyleUtility,
} from '../utils/lucistyleData';
import { LuciStyleLiveContainer } from '../components/LuciStyleLiveContainer';
import { ARCADE_GAMES_CATALOG } from '../services/arcadePetService';
import { useEquippedLuciStyle } from '../services/lucistyleService';

export {
  LUCISTYLE_UTILITIES,
  type LuciStyleUtility,
  type StyleSlotTitle,
  type StyleRarity,
  type StyleGroup,
};

export default function LuciStyle() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentUser = authService.getCurrentUser();
  const { equippedMapById, toggleEquip } = useEquippedLuciStyle();

  const [selectedGroup, setSelectedGroup] = useState<StyleGroup>('profile');
  const [selectedRarity, setSelectedRarity] = useState<'All' | StyleRarity>('All');
  const [activeTagFilter, setActiveTagFilter] = useState('All');
  const [includedTags, setIncludedTags] = useState<string[]>([]);
  const [excludedTags, setExcludedTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [userPoints] = useState(currentUser?.coins || 1250);

  // Sync tag query param when navigating back from a Showcase page
  useEffect(() => {
    const tagParam = searchParams.get('tag');
    if (tagParam) {
      const inArcade = ARCADE_PET_TAGS.includes(tagParam);
      if (inArcade && !PROFILE_ELEMENT_TAGS.includes(tagParam)) {
        setSelectedGroup('arcade');
      }
      setIncludedTags([tagParam]);
      setExcludedTags([]);
      setActiveTagFilter(tagParam);
    }
  }, [searchParams]);

  const handleSelectGroup = (group: StyleGroup) => {
    setSelectedGroup(group);
    setIncludedTags([]);
    setExcludedTags([]);
    setActiveTagFilter('All');
  };

  const handleToggleInclude = (tagId: string) => {
    const { nextList, nextOther } = toggleTagSelection(includedTags, excludedTags, tagId);
    setIncludedTags(nextList);
    setExcludedTags(nextOther);
    setActiveTagFilter(nextList.length === 0 && nextOther.length === 0 ? 'All' : '');
  };

  const handleToggleExclude = (tagId: string) => {
    const { nextList, nextOther } = toggleTagSelection(excludedTags, includedTags, tagId);
    setExcludedTags(nextList);
    setIncludedTags(nextOther);
    setActiveTagFilter(nextList.length === 0 && nextOther.length === 0 ? 'All' : '');
  };

  const handleClearTags = () => {
    setIncludedTags([]);
    setExcludedTags([]);
    setActiveTagFilter('All');
  };

  const groupItems = useMemo(
    () => LUCISTYLE_UTILITIES.filter((item) => item.group === selectedGroup),
    [selectedGroup]
  );

  const filteredLuciStyle = useMemo(() => {
    const rarityScoped =
      selectedRarity === 'All'
        ? groupItems
        : groupItems.filter((item) => item.rarity === selectedRarity);

    const searchableItems = rarityScoped.map((item) => ({
      ...item,
      tags: [...item.tags, item.slotTitle],
      category: item.themeTag,
    }));

    const effectiveInclude =
      includedTags.length > 0
        ? includedTags
        : activeTagFilter !== 'All' && activeTagFilter !== ''
          ? [activeTagFilter]
          : [];

    return filterByMultiTagsAndQuery(searchableItems, effectiveInclude, excludedTags, searchQuery);
  }, [groupItems, selectedRarity, activeTagFilter, includedTags, excludedTags, searchQuery]);

  const showcaseArcadeGames = useMemo(
    () =>
      ARCADE_GAMES_CATALOG.slice(0, 4).map((meta, idx) => ({
        ...meta,
        image: getShatterImage(idx % 13),
      })),
    []
  );

  const activeGroupTagNames =
    selectedGroup === 'profile' ? PROFILE_ELEMENT_TAGS : ARCADE_PET_TAGS;

  const styleTagsList = useMemo(
    () =>
      activeGroupTagNames.map((tagName) => {
        const count =
          tagName === 'All'
            ? groupItems.length
            : groupItems.filter(
                (u) => u.tags.includes(tagName) || u.slotTitle === tagName
              ).length;
        return {
          id: tagName,
          label: tagName,
          count: String(count),
          icon: TAG_ICON_MAP[tagName] || Sparkles,
          image: TAG_IMAGE_MAP[tagName] || SHATTER_IMAGES.crystal,
        };
      }),
    [activeGroupTagNames, groupItems]
  );

  const equippedCount = Object.values(equippedMapById).filter(Boolean).length;

  const twoGroupButtons = (
    <div className="flex flex-wrap items-center justify-between gap-2.5 w-full pb-1">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => handleSelectGroup('profile')}
          className={`inline-flex items-center gap-2.5 px-5 py-2.5 rounded-[7px] text-xs font-black uppercase tracking-wider border transition-all cursor-pointer ${
            selectedGroup === 'profile'
              ? 'bg-[#fb8a55] text-black border-[#fb8a55] shadow-lg shadow-[#fb8a55]/25'
              : 'bg-black/80 text-gray-300 border-white/15 hover:border-white/35 hover:text-white'
          }`}
        >
          <Layout size={16} />
          <span>Profile & Elements</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelectGroup('arcade')}
          className={`inline-flex items-center gap-2.5 px-5 py-2.5 rounded-[7px] text-xs font-black uppercase tracking-wider border transition-all cursor-pointer ${
            selectedGroup === 'arcade'
              ? 'bg-purple-500 text-white border-purple-400 shadow-lg shadow-purple-500/30'
              : 'bg-black/80 text-gray-300 border-white/15 hover:border-white/35 hover:text-white'
          }`}
        >
          <Gamepad2 size={16} />
          <span>Arcade Items & Pets</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => navigate(`/profile/${currentUser?.username || 'me'}`)}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[7px] bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-[11px] font-black uppercase tracking-wider text-white transition-colors cursor-pointer"
      >
        <span>View Live on Profile</span>
        <ExternalLink size={12} className="text-[#fb8a55]" />
      </button>
    </div>
  );

  return (
    <div className="w-full min-h-full bg-[#0a0b10] border-x border-white/10 flex flex-col pb-24 overflow-x-clip">
      <div className="flex-1 min-w-0 flex flex-col relative">
        <ContentHeader
          title="LuciStyle"
          icon={Sparkles}
          showSearchAndTags={true}
          largeTags={true}
          collapsibleTags={true}
          initialVisibleTagCount={7}
          tagsHeaderActions={twoGroupButtons}
          stats={[
            { label: 'Styles', value: `${LUCISTYLE_UTILITIES.length}` },
            { label: 'Points', value: `${userPoints.toLocaleString()}` },
          ]}
          userStats={[{ label: 'My LSC', value: '25K', color: 'text-yellow-500' }]}
          tags={styleTagsList}
          filterLabel={selectedGroup === 'profile' ? 'Profile Tags:' : 'Arcade & Pets:'}
          activeTag={activeTagFilter}
          includedTags={includedTags}
          excludedTags={excludedTags}
          onTagClick={(tag) => (tag === 'All' ? handleClearTags() : handleToggleInclude(tag))}
          onToggleIncludeTag={handleToggleInclude}
          onToggleExcludeTag={handleToggleExclude}
          onClearTags={handleClearTags}
          onAddTag={() => {}}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onCreateClick={() => navigate(`/profile/${currentUser?.username || 'me'}`)}
          createLabel="Preview Profile"
          bgImage={SHATTER_IMAGES.crystal}
          heroHeight="min-h-[175px] py-4"
          rightContent={
            <div className="flex items-center justify-end gap-3">
              <div className="hidden md:flex items-center gap-3 bg-black/50 backdrop-blur-md border border-white/10 p-2 rounded-[5px]">
                <div className="text-center px-2">
                  <div className="text-xs font-black tracking-tighter text-white tabular-nums">
                    {equippedCount}
                  </div>
                  <div className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">Equipped</div>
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
            </div>
          }
        />

        <div className="p-4 md:p-6 pb-24 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-white">
              <Palette size={15} className="text-[#fb8a55]" />
              <span>
                {selectedGroup === 'profile'
                  ? 'Profile Elements · Shapes, Effects, Metrics, Banners & Covers'
                  : 'Arcade Items & Pets · Collector TCG Decks & Companions'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['All', 'Blue', 'Pink', 'Purple', 'Gold', 'Star'] as const).map((tier) => {
                const isSelected = selectedRarity === tier;
                const tierStyle = tier === 'All' ? null : RARITY_STYLES[tier];
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setSelectedRarity(tier)}
                    className={`px-3 py-1 rounded-[5px] border text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-1 ${
                      isSelected
                        ? tier === 'All'
                          ? 'bg-white text-black border-white'
                          : 'text-white shadow-md'
                        : 'bg-black/60 text-gray-300 border-white/15 hover:border-white/35'
                    }`}
                    style={
                      isSelected && tierStyle
                        ? tier === 'Star'
                          ? {
                              background: PRIDE_RAINBOW_GRADIENT,
                              borderColor: 'rgba(255,255,255,0.65)',
                              color: '#ffffff',
                            }
                          : {
                              backgroundColor: tierStyle.bg,
                              borderColor: tierStyle.border,
                              color: tierStyle.color,
                              backgroundImage: tierStyle.fiberOverlay,
                            }
                        : undefined
                    }
                  >
                    {tier === 'Star' && <Sparkles size={10} />}
                    <span>{tier === 'Star' ? 'LGBT Star' : tier}</span>
                  </button>
                );
              })}

              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider tabular-nums ml-1">
                {filteredLuciStyle.length} Items
              </span>
            </div>
          </div>

          {filteredLuciStyle.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredLuciStyle.map((item) => (
                <LuciStyleLiveContainer
                  key={item.id}
                  item={item}
                  isEquipped={Boolean(equippedMapById[item.id])}
                  onToggleEquip={toggleEquip}
                  onOpenShowcase={(targetId) => navigate(`/lucistyle/${targetId}`)}
                />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center text-gray-500 font-bold uppercase tracking-widest text-xs border border-dashed border-white/10 rounded-[6px]">
              No LuciStyle items match your selected filter.
            </div>
          )}

          {/* Arcade Floor Games Strip matching Showcase Detail page */}
          <div className="space-y-4 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xs font-black uppercase tracking-widest text-gray-200 flex items-center gap-2">
                <Gamepad2 size={15} className="text-[#fb8a55]" />
                <span>Arcade Floor Games</span>
              </h2>
              <button
                type="button"
                onClick={() => navigate('/arcade')}
                className="text-[11px] font-black uppercase tracking-wider text-[#fb8a55] hover:text-white flex items-center gap-1 cursor-pointer"
              >
                Open Arcade <ArrowRight size={12} />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {showcaseArcadeGames.map((game) => (
                <div
                  key={game.id}
                  onClick={() => navigate(`/arcade/${game.id}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(`/arcade/${game.id}`)}
                  className="ui-kit-card rounded-xl overflow-hidden group cursor-pointer flex flex-col h-full relative"
                >
                  <div className="aspect-[16/9] bg-dark-900 relative overflow-hidden">
                    <img
                      src={game.image}
                      alt={game.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-all duration-500"
                    />
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10">
                      <span className="bg-brand-500 text-white text-[9px] font-black px-2 py-0.5 rounded uppercase">
                        {game.multiplier}
                      </span>
                      <span className="bg-black/75 text-gray-200 text-[9px] font-black px-2 py-0.5 rounded uppercase border border-white/15">
                        {game.unlockCost} LSC
                      </span>
                    </div>
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 opacity-0 group-hover:opacity-100 transition-all z-20">
                      <span className="bg-white text-black font-black px-5 py-1.5 rounded-lg text-[10px] uppercase flex items-center gap-1.5">
                        Play Now <ArrowRight size={12} />
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 flex items-center justify-between gap-2 border-t border-white/10">
                    <div className="min-w-0">
                      <h3 className="text-xs font-black text-white uppercase tracking-wide leading-none truncate">
                        {game.title}
                      </h3>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1 truncate">
                        {game.desc}
                      </p>
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-wider text-gray-300 ui-kit-chip px-2 py-0.5 rounded-[4px] shrink-0">
                      {game.category}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
