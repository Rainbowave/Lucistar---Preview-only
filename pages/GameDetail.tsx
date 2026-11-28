import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Coins,
  Trophy,
  History,
  Zap,
  Minus,
  Plus,
  BarChart,
  X,
  Bot,
  Gift,
  Lock,
  Unlock,
  Sparkles,
  Star,
  BookOpen,
  Layers,
  Gamepad2,
} from 'lucide-react';
import {
  SlotMachine,
  HeadsOrTails,
  LuckyWheel,
  RockPaperScissors,
  Mines,
  CardFinding,
  DoubleOrNothing,
  CosmicDice,
  NumberGuessing,
  Roulette,
  Keno,
  BlackJack,
  ColorPrediction,
  CrazyTimes,
  TimeMiner,
} from '../components/games/ArcadeGames';
import { SynergyParticles } from '../components/games/SynergyParticles';
import { ArcadeTcgCardPreview } from '../components/LuciStyleLiveContainer';
import { LUCISTYLE_UTILITIES } from '../utils/lucistyleData';
import { useEquippedLuciStyle } from '../services/lucistyleService';
import { SHATTER_IMAGES } from '../utils/shatterMedia';
import { api } from '../services/api';
import {
  ARCADE_GAMES_CATALOG,
  ARCADE_PETS_CATALOG,
  ARCADE_PETS_UPDATED_EVENT,
  ArcadeGameReview,
  ArcadePetState,
  PetDropEvent,
  computePetIncomeRates,
  getArcadeGameReviews,
  getArcadePetState,
  rollGameplayDrop,
  submitArcadeGameReview,
  unlockGameByPayment,
} from '../services/arcadePetService';

type ArenaTab = 'overview' | 'comic' | 'collectables';

export default function GameDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const gameId = id || 'crypto_slots';
  const gameMeta = ARCADE_GAMES_CATALOG.find((g) => g.id === gameId);
  const { equippedMapById, toggleEquip } = useEquippedLuciStyle();

  const [balance, setBalance] = useState(1250);
  const [betAmount, setBetAmount] = useState(100);
  const [stakeLevel, setStakeLevel] = useState('Casual');
  const [turboMode, setTurboMode] = useState('1x');
  const [netProfit, setNetProfit] = useState(0);
  const [rounds, setRounds] = useState(0);
  const [arenaTab, setArenaTab] = useState<ArenaTab>('overview');
  const [petState, setPetState] = useState<ArcadePetState>(() => getArcadePetState());
  const [latestDrop, setLatestDrop] = useState<PetDropEvent | null>(null);

  // Review Modal State
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTags, setReviewTags] = useState<string[]>(['Fast Rounds']);
  const [reviewComment, setReviewComment] = useState('');
  const [reviews, setReviews] = useState<ArcadeGameReview[]>(() => getArcadeGameReviews(gameId));

  useEffect(() => {
    setReviews(getArcadeGameReviews(gameId));
  }, [gameId]);

  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const wallet = await api.get<any>('/wallet');
        if (wallet?.balance) setBalance(wallet.balance);
      } catch (e) {
        console.error(e);
      }
    };
    fetchBalance();

    const syncPets = () => setPetState(getArcadePetState());
    window.addEventListener(ARCADE_PETS_UPDATED_EVENT, syncPets);
    return () => window.removeEventListener(ARCADE_PETS_UPDATED_EVENT, syncPets);
  }, []);

  const unlockSource = petState.unlockedGames[gameId];
  const activePetForGame = ARCADE_PETS_CATALOG.find(
    (p) =>
      petState.acquiredPetIds.includes(p.id) &&
      petState.petAssignments[p.id] === gameId &&
      (petState.petActiveTimers[p.id] || 0) > 0
  );
  const activeRates = activePetForGame
    ? computePetIncomeRates(activePetForGame, {
        gameId,
        isGameUnlocked: Boolean(unlockSource),
        doublePets: petState.doublePetsRemaining > 0,
        isOnline: petState.incomeMode !== 'passive',
        feedBuffPct: petState.petFeedBuffPct[activePetForGame.id] || 0,
      })
    : null;
  const activeSynergy = activeRates?.synergy || null;

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return '4.8';
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const collectorItems = useMemo(
    () => LUCISTYLE_UTILITIES.filter((item) => item.slotTitle === 'Arcade Items'),
    []
  );

  const compatiblePets = useMemo(
    () => ARCADE_PETS_CATALOG.filter((p) => p.preferredGameIds.includes(gameId)),
    [gameId]
  );

  const handleUpdateBalance = async (amount: number) => {
    setBalance((prev) => prev + amount);
    if (amount > 0) setNetProfit((prev) => prev + amount);
    setRounds((prev) => prev + 1);
    const drop = rollGameplayDrop(gameId);
    if (drop) {
      setLatestDrop(drop);
      setPetState(getArcadePetState());
    }
    try {
      await api.post('/wallet/update', { amount });
    } catch (e) {}
  };

  const handleUnlockArcadeItem = () => {
    const cost = gameMeta?.unlockCost || 200;
    if (balance < cost) return;
    const res = unlockGameByPayment(petState, gameId);
    if (res.ok) {
      setBalance((prev) => prev - res.cost);
      setPetState(res.state);
    }
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    const updated = submitArcadeGameReview(gameId, {
      author: 'CreativeSoul',
      rating: reviewRating,
      tags: reviewTags,
      comment: reviewComment,
    });
    setReviews(updated);
    setReviewComment('');
  };

  const stakeLevels = ['Casual', 'Club', 'High Roller', 'Whale'];
  const turboModes = ['1x', '5x', '25x', '50x', '100x'];

  const renderGameComponent = () => {
    const common = {
      onClose: () => navigate('/arcade'),
      currentBalance: balance,
      onUpdateBalance: handleUpdateBalance,
      currentBet: betAmount,
      onBetChange: setBetAmount,
    };
    switch (gameId) {
      case 'miner':
        return <TimeMiner {...common} />;
      case 'crypto_slots':
        return <SlotMachine type="crypto" {...common} />;
      case 'wheel':
        return <LuckyWheel {...common} />;
      case 'heads':
        return <HeadsOrTails {...common} />;
      case 'rps':
        return <RockPaperScissors {...common} />;
      case 'mines':
        return <Mines {...common} />;
      case 'ace':
        return <CardFinding {...common} />;
      case 'double':
        return <DoubleOrNothing {...common} />;
      case 'dice':
        return <CosmicDice {...common} />;
      case 'guess':
        return <NumberGuessing {...common} />;
      case 'roulette':
        return <Roulette {...common} />;
      case 'keno':
        return <Keno {...common} />;
      case 'blackjack':
        return <BlackJack {...common} />;
      case 'color':
        return <ColorPrediction {...common} />;
      case 'crazy':
        return <CrazyTimes {...common} />;
      default:
        return <SlotMachine type="classic" {...common} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#121316] text-gray-100 flex flex-col p-4 md:p-8 gap-6 animate-in fade-in duration-500">
      {/* Top Arena Bar */}
      <header className="flex flex-wrap justify-between items-center gap-4 w-full max-w-[1440px] mx-auto">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => navigate('/arcade')}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group cursor-pointer"
          >
            <div className="p-2 bg-[#17191d] border border-white/10 rounded-[5px] group-hover:border-[#fb8a55]/50">
              <ArrowLeft size={18} />
            </div>
            <span className="text-xs font-black uppercase tracking-wider">Back</span>
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tighter leading-none">
              Arcade Arena
            </h1>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.35em] mt-1.5">
              Active Gaming Environment
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsReviewOpen(true)}
            className="flex items-center gap-2 px-4 py-3 bg-[#17191d] hover:bg-[#fb8a55] border border-white/15 hover:border-[#fb8a55] rounded-[6px] text-xs font-black uppercase tracking-wider text-white hover:text-black transition-all cursor-pointer tabular-nums"
          >
            <Star size={15} className="text-yellow-400 fill-yellow-400" />
            <span>Review ({avgRating})</span>
          </button>

          <div className="flex items-center gap-3 px-5 py-3 bg-[#17191d] border border-white/10 rounded-[6px] shadow-xl">
            <Coins size={20} className="text-[#fb8a55]" />
            <span className="font-mono font-black text-xl text-white tabular-nums tracking-tighter">
              {balance.toLocaleString()} LSC
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate('/points')}
            className="hidden sm:flex items-center gap-2 px-5 py-3.5 bg-[#fb8a55] hover:bg-[#ffa57a] rounded-[6px] text-[11px] font-black uppercase tracking-widest text-black shadow-lg shadow-[#fb8a55]/20 transition-all cursor-pointer"
          >
            <Plus size={16} strokeWidth={3} /> Deposit Credits
          </button>
        </div>
      </header>

      {/* Main Arena Frame */}
      <div className="flex-1 max-w-[1440px] mx-auto w-full rounded-[8px] border border-white/10 bg-[#17191d] shadow-2xl overflow-hidden flex flex-col">
        {/* Arena Top Control Header with Overview | Comic | Collectables Tabs */}
        <div className="flex flex-wrap justify-between items-center gap-4 px-5 py-4 border-b border-white/10 bg-[#121316]">
          <div className="flex items-center gap-3.5">
            <div className="bg-[#fb8a55]/15 p-2.5 rounded-[5px] border border-[#fb8a55]/30">
              <Trophy size={22} className="text-[#fb8a55]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-black text-lg sm:text-xl uppercase tracking-tight text-white leading-none">
                  {gameMeta?.title || gameId}
                </h2>
                {unlockSource ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[9px] font-black uppercase">
                    <Unlock size={10} /> Arcade Item {unlockSource === 'dropped' ? 'Dropped' : 'Paid'}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleUnlockArcadeItem}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-white/10 hover:bg-[#fb8a55] hover:text-black text-gray-200 text-[9px] font-black uppercase transition-all cursor-pointer tabular-nums"
                  >
                    <Lock size={10} /> Unlock Arcade Item ({gameMeta?.unlockCost || 200} LSC)
                  </button>
                )}
              </div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1 tabular-nums">
                Balance: {(balance || 0).toLocaleString()} LSC · {gameMeta?.category || 'Arcade'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {activePetForGame && (
              <div
                className={`relative overflow-hidden px-3 py-1.5 rounded-[5px] border flex items-center gap-2 text-[10px] font-black uppercase ${
                  activeSynergy?.hasSynergy
                    ? 'bg-amber-950/60 border-amber-400/60 text-amber-200'
                    : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                }`}
              >
                {activeSynergy?.hasSynergy && (
                  <SynergyParticles
                    primaryColor={activePetForGame.accentFrom}
                    secondaryColor="#fbbf24"
                    density="compact"
                  />
                )}
                <Bot size={13} className="relative z-10" />
                <span className="relative z-10 tabular-nums">
                  {activePetForGame.name} · +
                  {activeRates?.activeRatePerMin || activePetForGame.onlineIncomePerMin}/m
                </span>
              </div>
            )}

            {/* Arena Mode Tabs: Overview · Comic · Collectables */}
            <nav className="flex items-center bg-[#17191d] border border-white/10 rounded-[6px] p-1">
              {(
                [
                  { id: 'overview', label: 'Overview', icon: Gamepad2 },
                  { id: 'comic', label: 'Comic', icon: BookOpen },
                  { id: 'collectables', label: 'Collectables', icon: Layers },
                ] as Array<{ id: ArenaTab; label: string; icon: React.ComponentType<any> }>
              ).map(({ id: tabId, label, icon: TabIcon }) => {
                const active = arenaTab === tabId;
                return (
                  <button
                    key={tabId}
                    type="button"
                    onClick={() => setArenaTab(tabId)}
                    className={`px-3.5 py-1.5 rounded-[4px] text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#fb8a55] text-black shadow-md'
                        : 'text-gray-300 hover:text-white'
                    }`}
                  >
                    <TabIcon size={13} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => navigate('/arcade')}
              className="w-9 h-9 bg-white/5 hover:bg-white/10 border border-white/10 rounded-[5px] flex items-center justify-center text-gray-400 hover:text-white transition-all cursor-pointer"
              aria-label="Exit Arena"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {latestDrop && (
          <div className="mx-5 mt-4 p-3 rounded-[6px] bg-purple-950/70 border border-purple-400/50 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs font-bold text-purple-100">
              <Gift size={16} className="text-purple-300 shrink-0" />
              <span>
                Play Drop Unlocked: <strong className="text-white">{latestDrop.title}</strong>!
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/arcade')}
              className="px-3 py-1.5 rounded bg-purple-400 hover:bg-purple-300 text-black text-[10px] font-black uppercase tracking-wider shrink-0 cursor-pointer"
            >
              Manage Pets
            </button>
          </div>
        )}

        {/* Arena Body Content */}
        {arenaTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 flex-1">
            {/* Left Column: Round Specification & Multipliers */}
            <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#121316]/80 p-5 sm:p-6 space-y-6">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Zap className="text-[#fb8a55]" size={18} fill="currentColor" />
                  <h3 className="text-xs font-black text-white uppercase tracking-wider">
                    Round Specification &amp; Multipliers
                  </h3>
                </div>
                <span className="text-[11px] font-black text-[#fb8a55] tabular-nums">
                  {gameMeta?.multiplier || 'Variable'}
                </span>
              </div>

              {/* Stake Hierarchy */}
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2.5 block">
                  Stake Hierarchy
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {stakeLevels.map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setStakeLevel(level)}
                      className={`py-2.5 px-2 rounded-[5px] text-[10px] font-black uppercase tracking-wider border transition-all cursor-pointer ${
                        stakeLevel === level
                          ? 'bg-[#fb8a55] text-black border-[#fb8a55]'
                          : 'bg-[#17191d] border-white/10 text-gray-300 hover:border-white/25'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Wager Value */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                    Wager Value
                  </label>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tabular-nums">
                    Cap: 2000 LSC
                  </span>
                </div>
                <div className="flex items-center bg-[#17191d] border border-white/10 rounded-[5px] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setBetAmount(Math.max(10, betAmount - 50))}
                    className="p-4 hover:bg-white/5 text-gray-300 border-r border-white/10 transition-colors cursor-pointer"
                  >
                    <Minus size={16} />
                  </button>
                  <div className="flex-1 flex flex-col items-center py-2.5">
                    <span className="text-2xl font-black text-white leading-none tabular-nums">
                      {betAmount}
                    </span>
                    <span className="text-[9px] font-bold text-gray-500 uppercase mt-1">LSC</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBetAmount(Math.min(2000, betAmount + 50))}
                    className="p-4 hover:bg-white/5 text-gray-300 border-l border-white/10 transition-colors cursor-pointer"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {/* Processing Speed */}
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2.5 block">
                  Processing Speed &amp; Multipliers
                </label>
                <div className="flex bg-[#17191d] border border-white/10 rounded-[5px] p-1 gap-1">
                  {turboModes.map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setTurboMode(mode)}
                      className={`flex-1 py-2.5 rounded-[4px] text-[10px] font-black uppercase transition-all cursor-pointer tabular-nums ${
                        turboMode === mode
                          ? 'bg-[#fb8a55] text-black'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Compact Multipliers & Efficiency Summary */}
              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
                <div className="bg-[#17191d] border border-white/10 rounded-[5px] p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-black text-gray-400 uppercase">
                    <BarChart size={12} className="text-[#fb8a55]" /> Efficiency
                  </div>
                  <p className="text-base font-black text-white mt-1 tabular-nums">98.4%</p>
                </div>
                <div className="bg-[#17191d] border border-white/10 rounded-[5px] p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-black text-gray-400 uppercase">
                    <History size={12} className="text-[#fb8a55]" /> Peak Yield
                  </div>
                  <p className="text-base font-black text-[#fb8a55] mt-1 tabular-nums">2,450 LSC</p>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-white/10 text-[11px] font-black uppercase tracking-wider text-gray-400">
                <div className="flex justify-between">
                  <span>Session Rounds</span>
                  <span className="text-white tabular-nums">{rounds}</span>
                </div>
                <div className="flex justify-between">
                  <span>Cumulative Yield</span>
                  <span className={`tabular-nums ${netProfit >= 0 ? 'text-[#fb8a55]' : 'text-red-400'}`}>
                    {netProfit > 0 ? '+' : ''}
                    {netProfit} LSC
                  </span>
                </div>
              </div>
            </aside>

            {/* Right Column: Arcade Game Viewport */}
            <main className="lg:col-span-8 flex flex-col bg-[#0e0f13]">
              <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 bg-[#17191d]/70">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-white">
                  <Gamepad2 size={15} className="text-[#fb8a55]" />
                  <span>Arcade Game</span>
                </div>
                <span className="text-[11px] font-bold text-gray-400 tabular-nums">
                  {stakeLevel} · {betAmount} LSC · Speed {turboMode}
                </span>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 overflow-auto">
                {renderGameComponent()}
              </div>
            </main>
          </div>
        )}

        {arenaTab === 'comic' && (
          <div className="p-5 sm:p-7 space-y-6 bg-[#121316]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-[#fb8a55]">
                  v2.4 Ongoing Lore Issue
                </span>
                <h3 className="text-xl font-black text-white uppercase tracking-tight mt-0.5">
                  {gameMeta?.title || 'Arcade'} — Origins Strip
                </h3>
              </div>
              <button
                type="button"
                onClick={() => navigate('/comics')}
                className="px-4 py-2 rounded-[5px] bg-[#fb8a55] hover:bg-[#ffa57a] text-black text-[11px] font-black uppercase tracking-wider cursor-pointer"
              >
                Open Full Comics Hub
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  issue: 'Issue #01',
                  title: 'Neon Ignition',
                  progress: '84%',
                  image: SHATTER_IMAGES.comic,
                  caption: `Inside sector 7, every spin inside ${gameMeta?.title || 'the arena'} fractures crystalline shards into pure LSC.`,
                },
                {
                  issue: 'Issue #02',
                  title: 'Bot Protocol',
                  progress: '60%',
                  image: SHATTER_IMAGES.city,
                  caption: 'Partner bots synchronize frequency multipliers when assigned directly to an unlocked Arcade Item.',
                },
                {
                  issue: 'Issue #03',
                  title: 'Omega Multiplier',
                  progress: '35%',
                  image: SHATTER_IMAGES.crystal,
                  caption: 'High-stakes challengers chase the legendary 100x overdrive resonance.',
                },
              ].map((panel) => (
                <div
                  key={panel.issue}
                  className="bg-[#17191d] border border-white/10 rounded-[6px] overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-[#0e0f13]">
                    <img
                      src={panel.image}
                      alt={panel.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-[4px] bg-[#fb8a55] text-black text-[9px] font-black uppercase">
                      {panel.issue}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-black text-white uppercase">{panel.title}</h4>
                      <p className="text-xs text-gray-300 mt-1.5 leading-relaxed">{panel.caption}</p>
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] font-bold text-gray-400 mb-1 tabular-nums">
                        <span>Watch Line</span>
                        <span>{panel.progress}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full bg-[#fb8a55] rounded-full" style={{ width: panel.progress }} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {arenaTab === 'collectables' && (
          <div className="p-5 sm:p-7 space-y-8 bg-[#121316]">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-2">
                    <Sparkles size={18} className="text-[#fb8a55]" /> Collector Arcade Items
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Equip compatible collector cards for active table auras and multiplier prestige.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="px-3.5 py-2 rounded-[5px] bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-black uppercase tracking-wider text-white cursor-pointer"
                >
                  Open LuciStyle Shop
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {collectorItems.map((card) => (
                  <ArcadeTcgCardPreview
                    key={card.id}
                    item={card}
                    size="md"
                    showCardFooter
                    isEquipped={Boolean(equippedMapById[card.id])}
                    onToggleEquip={toggleEquip}
                    onOpenDetail={(cid) => navigate(`/lucistyle/${cid}`)}
                  />
                ))}
              </div>
            </div>

            {compatiblePets.length > 0 && (
              <div className="space-y-3 pt-5 border-t border-white/10">
                <h4 className="text-sm font-black uppercase tracking-wider text-white">
                  Synergy Pets for {gameMeta?.title}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {compatiblePets.map((pet) => (
                    <div
                      key={pet.id}
                      className="p-4 rounded-[6px] bg-[#17191d] border border-white/10 flex items-center justify-between gap-3"
                    >
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#fb8a55]">
                          {pet.rarity} · {pet.variety}
                        </span>
                        <h5 className="text-sm font-black text-white mt-0.5">{pet.name}</h5>
                        <p className="text-[11px] text-emerald-400 font-bold mt-1 tabular-nums">
                          +{pet.synergyBonusPct}% Synergy · +{pet.onlineIncomePerMin} LSC/m
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/arcade')}
                        className="px-3 py-1.5 rounded-[5px] bg-white/10 hover:bg-[#fb8a55] hover:text-black text-white text-[10px] font-black uppercase tracking-wider cursor-pointer transition-colors"
                      >
                        Manage
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Interactive Game Review Modal */}
      {isReviewOpen && (
        <div className="fixed inset-0 z-[130] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-[8px] bg-[#14151c] border border-[#fb8a55]/50 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-[#17191d]">
              <div className="flex items-center gap-2.5">
                <Star size={18} className="text-[#fb8a55]" fill="currentColor" />
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-white">
                    Review · {gameMeta?.title || gameId}
                  </h3>
                  <p className="text-[11px] text-gray-400 tabular-nums">
                    Average Rating: {avgRating} / 5.0 ({reviews.length} reviews)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsReviewOpen(false)}
                className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-4 space-y-4 max-h-[75vh] overflow-y-auto">
              <form
                onSubmit={handleSubmitReview}
                className="space-y-3 bg-[#101116] border border-white/10 rounded-[6px] p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-wider text-gray-300">
                    Select Rating
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="p-1 cursor-pointer"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          size={18}
                          className={star <= reviewRating ? 'text-yellow-400' : 'text-gray-600'}
                          fill={star <= reviewRating ? 'currentColor' : 'none'}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {['Fast Rounds', 'Fair Odds', 'Great Art', 'High Multiplier'].map((tag) => {
                    const active = reviewTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          setReviewTags((prev) =>
                            prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
                          )
                        }
                        className={`px-2.5 py-1 rounded-[4px] text-[10px] font-bold uppercase border cursor-pointer ${
                          active
                            ? 'bg-[#fb8a55] text-black border-[#fb8a55]'
                            : 'bg-white/5 text-gray-300 border-white/10'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>

                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows={3}
                  placeholder="Share your review of payouts, game feel, or synergy drops..."
                  className="w-full rounded-[5px] bg-[#17191d] border border-white/10 p-2.5 text-xs text-white placeholder:text-gray-500 focus:border-[#fb8a55] outline-none"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!reviewComment.trim()}
                    className="px-4 py-2 rounded-[5px] bg-[#fb8a55] hover:bg-[#ffa57a] disabled:opacity-40 text-black text-[11px] font-black uppercase tracking-wider cursor-pointer"
                  >
                    Submit Review
                  </button>
                </div>
              </form>

              <div className="space-y-2.5">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3 rounded-[5px] bg-[#101116] border border-white/10 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-black text-white">{rev.author}</span>
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-0.5 text-yellow-400 font-bold tabular-nums">
                          <Star size={11} fill="currentColor" /> {rev.rating}.0
                        </span>
                        <span className="text-[10px] text-gray-500">{rev.date}</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}