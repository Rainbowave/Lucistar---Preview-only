
import React, { useState } from 'react';
import { 
  LucideIcon, Search, Plus, Minus, X,
  RotateCcw
} from 'lucide-react';
import { StickyContainer } from './ExploreStickyNav';

interface Tag {
  id: string;
  label: string;
  count: string;
  icon?: LucideIcon;
  image?: string;
}

export interface Stat {
  label: string;
  value: string;
  color?: string;
}

interface ContentHeaderProps {
  title: string;
  icon: LucideIcon;
  stats: Stat[];
  userStats?: Stat[];
  tags: Tag[];
  activeTag: string;
  includedTags?: string[];
  excludedTags?: string[];
  onTagClick: (tagId: string) => void;
  onToggleIncludeTag?: (tagId: string) => void;
  onToggleExcludeTag?: (tagId: string) => void;
  onClearTags?: () => void;
  onAddTag: (tagLabel: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  viewMode?: 'grid' | 'list';
  onViewModeChange?: (mode: 'grid' | 'list') => void;
  onCreateClick: () => void;
  onFindInterest?: () => void;
  createLabel: string;
  bgImage: string;
  rightContent?: React.ReactNode;
  heroContent?: React.ReactNode;
  searchRightElement?: React.ReactNode;
  onRefresh?: () => void;
  loading?: boolean;
  heroHeight?: string;
  bannerActions?: React.ReactNode;
  belowTitleActions?: React.ReactNode;
  filterLabel?: string;
  hideDefaultBannerShortcuts?: boolean;
  showSearchAndTags?: boolean;
  largeTags?: boolean;
  tagsHeaderActions?: React.ReactNode;
  collapsibleTags?: boolean;
  initialVisibleTagCount?: number;
}

export const ContentSectionFooter: React.FC<{
  title: string;
  stats: Stat[];
  userStats?: Stat[];
}> = () => {
  return null;
};

export const ContentHeader: React.FC<ContentHeaderProps> = ({
  title,
  icon: Icon,
  tags,
  activeTag,
  includedTags,
  excludedTags,
  onTagClick,
  onToggleIncludeTag,
  onToggleExcludeTag,
  onClearTags,
  onAddTag,
  searchQuery,
  onSearchChange,
  onCreateClick,
  onFindInterest,
  bgImage,
  rightContent,
  heroContent,
  searchRightElement,
  onRefresh,
  loading,
  heroHeight = 'h-[240px]',
  bannerActions,
  belowTitleActions,
  filterLabel = 'Tags:',
  showSearchAndTags = false,
  largeTags = false,
  tagsHeaderActions,
  collapsibleTags = false,
  initialVisibleTagCount = 7,
}) => {
  const [localIncluded, setLocalIncluded] = useState<string[]>([]);
  const [localExcluded, setLocalExcluded] = useState<string[]>([]);
  const [customTags, setCustomTags] = useState<Tag[]>([]);
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [showAllTags, setShowAllTags] = useState(false);

  const activeIncluded = includedTags !== undefined ? includedTags : localIncluded;
  const activeExcluded = excludedTags !== undefined ? excludedTags : localExcluded;
  const allTags = [...tags, ...customTags];
  const visibleTags =
    !collapsibleTags || showAllTags || allTags.length <= initialVisibleTagCount
      ? allTags
      : allTags.filter(
          (t, idx) =>
            idx < initialVisibleTagCount ||
            activeIncluded.includes(t.id) ||
            activeExcluded.includes(t.id) ||
            activeTag === t.id
        );
  const hiddenTagCount = Math.max(0, allTags.length - visibleTags.length);

  const handleIncludeToggle = (tagId: string) => {
    if (tagId.toLowerCase() === 'all') {
      if (onClearTags) onClearTags();
      setLocalIncluded([]);
      setLocalExcluded([]);
      onTagClick('All');
      return;
    }

    if (onToggleIncludeTag) {
      onToggleIncludeTag(tagId);
      return;
    }

    setLocalExcluded((prev) => prev.filter((id) => id !== tagId));
    setLocalIncluded((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
    onTagClick(tagId);
  };

  const handleExcludeToggle = (tagId: string) => {
    if (tagId.toLowerCase() === 'all') return;

    if (onToggleExcludeTag) {
      onToggleExcludeTag(tagId);
      return;
    }

    setLocalIncluded((prev) => prev.filter((id) => id !== tagId));
    setLocalExcluded((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const handleClearAll = () => {
    if (onClearTags) onClearTags();
    setLocalIncluded([]);
    setLocalExcluded([]);
    onTagClick('All');
  };

  const commitOrCloseCustomTag = (rawVal: string) => {
    const cleaned = rawVal.replace(/\s+/g, '').replace(/^#/, '').trim();
    if (cleaned) {
      if (!allTags.some((t) => t.id.toLowerCase() === cleaned.toLowerCase())) {
        setCustomTags((prev) => [...prev, { id: cleaned, label: cleaned, count: '1' }]);
      }
      onAddTag(cleaned);
      handleIncludeToggle(cleaned);
    }
    setNewTagInput('');
    setIsAddingTag(false);
  };

  const handleCustomTagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    commitOrCloseCustomTag(newTagInput);
  };

  const hasMultiTagFilters = activeIncluded.length > 0 || activeExcluded.length > 0;

  return (
    <>
      {/* Hero Section */}
      {heroContent ? (
        heroContent
      ) : (
        <div className={`relative ${heroHeight} overflow-hidden border-b border-white/5`}>
          <div className="absolute inset-0">
            <img 
              src={bgImage} 
              className="w-full h-full object-cover opacity-25"
              alt="Hero Background"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#151820]/85 to-[#151820]" />
          </div>

          <div className="relative h-full w-full px-4 md:px-6 flex flex-col justify-center">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-in slide-in-from-bottom duration-700">
              
              {/* Left Side: Create Action, Optional Explicit Banner Actions & Below-Title Titles */}
              <div className="flex flex-col items-start gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <button 
                    onClick={onCreateClick}
                    className="bg-brand-mixed hover:opacity-90 text-white px-5 py-2.5 rounded-[5px] font-black text-xs uppercase tracking-widest flex items-center gap-2 transition-all shadow-xl shadow-brand-600/20 shrink-0"
                  >
                    <Icon size={16} /> <Plus size={16} /> {title}
                  </button>

                  {bannerActions && (
                    <>
                      <div className="hidden sm:block h-6 w-px bg-white/10 mx-1" />
                      {bannerActions}
                    </>
                  )}
                </div>

                {belowTitleActions && (
                  <div className="w-full">
                    {belowTitleActions}
                  </div>
                )}
              </div>

              {/* Right Content if any */}
              {rightContent && (
                <div className="hidden md:block z-10 w-[300px]">
                  {rightContent}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Search & Multi-Tag Filter Bar - Rendered only when showSearchAndTags is enabled (e.g. LuciStyle) */}
      {showSearchAndTags ? (
      <StickyContainer className="w-full">
            {/* Search Bar Line */}
            <div className="flex flex-col md:flex-row items-center gap-4 w-full">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input 
                  type="text" 
                  placeholder={`Search ${title.toLowerCase()}...`}
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full bg-[#1d212c] border border-white/10 rounded-[5px] py-2.5 pl-12 pr-40 text-white text-sm font-bold focus:border-brand-500 outline-none transition-all"
                />
                <button 
                  onClick={onFindInterest}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-brand-mixed text-white px-4 py-1.5 rounded-[5px] text-[10px] font-black uppercase tracking-widest hover:opacity-90 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Find your interest
                </button>
              </div>
              
              {searchRightElement && (
                <div className="flex items-center gap-3 shrink-0">
                  {searchRightElement}
                </div>
              )}
            </div>

            <div className="h-px bg-white/5 w-full opacity-20" />
            
            {/* Multi-Tags (+ Include / - Exclude) */}
            <div className="flex flex-col gap-3 w-full">
              {tagsHeaderActions && (
                <div className="flex flex-wrap items-center gap-2.5 w-full">
                  {tagsHeaderActions}
                </div>
              )}

              <div className="flex items-start gap-4 w-full">
                <div className={`flex flex-wrap items-center py-1 flex-1 ${largeTags ? 'gap-3' : 'gap-2'}`}>
                  <span className={`font-black text-gray-500 uppercase tracking-widest mr-1 shrink-0 ${largeTags ? 'text-xs' : 'text-[9px]'}`}>
                    {filterLabel}
                  </span>
                  {visibleTags.map((tag) => {
                    const isAllTag = tag.id.toLowerCase() === 'all';
                    const isIncluded = activeIncluded.includes(tag.id) || (includedTags === undefined && !isAllTag && activeIncluded.length === 0 && activeTag === tag.id);
                    const isExcluded = activeExcluded.includes(tag.id);

                    const TagIcon = tag.icon;

                    if (isAllTag) {
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={handleClearAll}
                          className={`inline-flex items-center rounded-full font-black uppercase tracking-widest transition-all whitespace-nowrap cursor-pointer ${
                            largeTags
                              ? 'gap-2.5 px-5 py-2.5 text-xs min-h-[44px]'
                              : 'gap-1.5 px-3 py-1.5 text-[9px]'
                          } ${
                            !hasMultiTagFilters && activeTag === tag.id
                              ? 'bg-white text-[#14161e]'
                              : 'bg-[#212531] text-gray-300 hover:bg-[#2a2f3e] hover:text-white'
                          }`}
                        >
                          {tag.image ? (
                            <img
                              src={tag.image}
                              alt={tag.label}
                              referrerPolicy="no-referrer"
                              className={`object-cover shrink-0 ${
                                largeTags ? 'w-6 h-6 rounded-[5px]' : 'w-3.5 h-3.5 rounded-[3px]'
                              }`}
                            />
                          ) : TagIcon ? (
                            <TagIcon size={largeTags ? 16 : 11} className="shrink-0" />
                          ) : null}
                          <span>{tag.label}</span>
                          <span className="opacity-50">({tag.count})</span>
                        </button>
                      );
                    }

                    return (
                      <div
                        key={tag.id}
                        className={`inline-flex items-center rounded-full overflow-hidden transition-all shrink-0 ${
                          largeTags ? 'min-h-[44px]' : ''
                        } ${
                          isIncluded
                            ? 'bg-[#fb8a55]/20 text-white shadow-sm shadow-[#fb8a55]/20'
                            : isExcluded
                              ? 'bg-red-500/20 text-red-300'
                              : 'bg-[#212531] text-gray-300 hover:bg-[#2a2f3e]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleIncludeToggle(tag.id)}
                          className={`inline-flex items-center font-black uppercase tracking-widest transition-colors whitespace-nowrap cursor-pointer ${
                            largeTags
                              ? 'gap-2.5 px-4 py-2 text-xs'
                              : 'gap-1.5 px-2.5 py-1 text-[9px]'
                          } ${
                            isExcluded ? 'line-through opacity-75' : 'hover:text-white'
                          }`}
                          title={`Include #${tag.label}`}
                        >
                          {tag.image ? (
                            <img
                              src={tag.image}
                              alt={tag.label}
                              referrerPolicy="no-referrer"
                              className={`object-cover shrink-0 ${
                                largeTags ? 'w-6 h-6 rounded-[5px]' : 'w-3.5 h-3.5 rounded-[3px]'
                              }`}
                            />
                          ) : TagIcon ? (
                            <TagIcon size={largeTags ? 16 : 11} className="shrink-0" />
                          ) : null}
                          <span>{tag.label}</span>
                          <span className="opacity-50">({tag.count})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleIncludeToggle(tag.id)}
                          aria-label={`Include ${tag.label}`}
                          title={`Include +${tag.label}`}
                          className={`self-stretch flex items-center justify-center transition-colors cursor-pointer ${
                            largeTags ? 'px-2.5' : 'px-1.5 py-1'
                          } ${
                            isIncluded
                              ? 'bg-[#fb8a55] text-[#14161e]'
                              : 'text-gray-400 hover:bg-[#fb8a55]/20 hover:text-[#fb8a55]'
                          }`}
                        >
                          <Plus size={largeTags ? 13 : 10} strokeWidth={3} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExcludeToggle(tag.id)}
                          aria-label={`Exclude ${tag.label}`}
                          title={`Exclude -${tag.label}`}
                          className={`self-stretch flex items-center justify-center transition-colors cursor-pointer ${
                            largeTags ? 'px-2.5' : 'px-1.5 py-1'
                          } ${
                            isExcluded
                              ? 'bg-red-500 text-white'
                              : 'text-gray-400 hover:bg-red-500/20 hover:text-red-400'
                          }`}
                        >
                          <Minus size={largeTags ? 13 : 10} strokeWidth={3} />
                        </button>
                      </div>
                    );
                  })}

                {isAddingTag ? (
                  <form onSubmit={handleCustomTagSubmit} className="inline-flex items-center bg-[#1d212c] border border-[#fb8a55]/60 rounded-full px-2.5 py-0.5 gap-1.5">
                    <input
                      type="text"
                      autoFocus
                      value={newTagInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/\s/.test(val)) {
                          commitOrCloseCustomTag(val);
                          return;
                        }
                        setNewTagInput(val);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === ' ') {
                          e.preventDefault();
                          commitOrCloseCustomTag(newTagInput);
                        } else if (e.key === 'Escape') {
                          e.preventDefault();
                          setNewTagInput('');
                          setIsAddingTag(false);
                        }
                      }}
                      placeholder="Tag + space..."
                      className="bg-transparent text-[10px] font-bold text-white placeholder:text-gray-500 outline-none w-24"
                    />
                    <button type="submit" className="text-[#fb8a55] hover:text-white cursor-pointer" title="Add Tag">
                      <Plus size={12} strokeWidth={3} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingTag(false);
                        setNewTagInput('');
                      }}
                      className="text-gray-500 hover:text-white cursor-pointer"
                      title="Cancel"
                    >
                      <X size={12} />
                    </button>
                  </form>
                ) : (
                  <button 
                    type="button"
                    onClick={() => setIsAddingTag(true)}
                    className="w-7 h-7 rounded-full bg-[#212531] text-gray-400 hover:text-[#fb8a55] hover:bg-[#2a2f3e] flex items-center justify-center transition-all shrink-0 cursor-pointer"
                    title="Add Custom Tag"
                  >
                    <Plus size={13} />
                  </button>
                )}

                {collapsibleTags && (hiddenTagCount > 0 || showAllTags) && allTags.length > initialVisibleTagCount && (
                  <button
                    type="button"
                    onClick={() => setShowAllTags((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-white font-black uppercase tracking-wider transition-all cursor-pointer shrink-0 ${
                      largeTags ? 'px-4 py-2 text-xs min-h-[44px]' : 'px-3 py-1 text-[10px]'
                    }`}
                  >
                    {showAllTags ? 'Show Less' : `View More (+${hiddenTagCount})`}
                  </button>
                )}

                {hasMultiTagFilters && (
                  <div className="inline-flex items-center gap-2 ml-2 pl-2 border-l border-white/10 shrink-0">
                    {activeIncluded.length > 0 && (
                      <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-[#fb8a55]/20 text-[#fb8a55]">
                        +{activeIncluded.length}
                      </span>
                    )}
                    {activeExcluded.length > 0 && (
                      <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-red-500/20 text-red-400">
                        -{activeExcluded.length}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="text-[9px] font-black uppercase tracking-widest text-gray-400 hover:text-white transition-colors cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                )}
              </div>

              {onRefresh && (
                <button 
                  onClick={onRefresh}
                  className="p-3 bg-[#212531] hover:bg-[#2a2f3e] rounded-[5px] text-gray-300 hover:text-white transition-all shadow-lg shrink-0 cursor-pointer"
                  title="Refresh Content"
                >
                  <RotateCcw size={16} className={loading ? "animate-spin" : ""} />
                </button>
              )}
              </div>
            </div>
      </StickyContainer>
      ) : searchRightElement ? (
      <StickyContainer className="w-full">
        <div className="flex items-center justify-end gap-3 w-full">
          {searchRightElement}
        </div>
      </StickyContainer>
      ) : null}
    </>
  );
};

