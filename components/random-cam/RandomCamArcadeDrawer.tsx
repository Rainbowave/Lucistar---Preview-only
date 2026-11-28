import React, { useEffect, useState } from 'react';
import {
  Coins,
  Dices,
  Disc3,
  Flame,
  Gamepad2,
  RotateCw,
  Sparkles,
  Trophy,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { authService } from '../../services/authService';
import {
  CAM_ARCADE_UPDATED_EVENT,
  CamArcadeGameId,
  getCamArcadeState,
  recordCamArcadeRound,
  saveCamArcadeState,
} from '../../services/camArcadeBridge';
import { haptics } from '../../utils/haptics';

interface RandomCamArcadeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isConnected: boolean;
  partnerName?: string;
}

const STAKE_PRESETS = [10, 25, 50, 100, 250];

const WHEEL_SEGMENTS = [
  { label: '0x', multiplier: 0, color: '#374151' },
  { label: '1.5x', multiplier: 1.5, color: '#06b6d4' },
  { label: '0.5x', multiplier: 0.5, color: '#6366f1' },
  { label: '2.0x', multiplier: 2.0, color: '#10b981' },
  { label: '0x', multiplier: 0, color: '#1f2937' },
  { label: '3.5x', multiplier: 3.5, color: '#f59e0b' },
  { label: '1.2x', multiplier: 1.2, color: '#8b5cf6' },
  { label: '5.0x', multiplier: 5.0, color: '#fb8a55' },
];

export const RandomCamArcadeDrawer: React.FC<RandomCamArcadeDrawerProps> = ({
  isOpen,
  onClose,
  isConnected,
  partnerName,
}) => {
  const navigate = useNavigate();
  const initialBridge = getCamArcadeState();

  const [activeGame, setActiveGame] = useState<CamArcadeGameId>(initialBridge.activeGame);
  const [balance, setBalance] = useState<number>(() => {
    const user = authService.getCurrentUser();
    return user?.walletBalance ?? user?.coins ?? 2500;
  });
  const [betAmount, setBetAmount] = useState<number>(initialBridge.betAmount);
  const [isPlaying, setIsPlaying] = useState(false);

  // Flip Fate state
  const [flipChoice, setFlipChoice] = useState<'HEADS' | 'TAILS'>(initialBridge.flipChoice);
  const [flipResultSide, setFlipResultSide] = useState<'HEADS' | 'TAILS' | null>(null);

  // Cosmic Dice state
  const [diceTarget, setDiceTarget] = useState<'under45' | 'over50' | 'lucky75'>(initialBridge.diceTarget);
  const [lastDiceRoll, setLastDiceRoll] = useState<number | null>(null);

  // Shatter Wheel state
  const [wheelRotation, setWheelRotation] = useState<number>(0);
  const [lastWheelSeg, setLastWheelSeg] = useState<string | null>(null);

  // Outcome & History
  const [outcomeBanner, setOutcomeBanner] = useState<{
    won: boolean;
    message: string;
    delta: number;
  } | null>(null);
  const [history, setHistory] = useState(initialBridge.recentRounds);

  useEffect(() => {
    saveCamArcadeState({
      camConnected: isConnected,
      partnerName: partnerName || undefined,
    });
  }, [isConnected, partnerName]);

  useEffect(() => {
    let mounted = true;
    api
      .get<{ balance: number }>('/wallet')
      .then((res) => {
        if (mounted && typeof res?.balance === 'number') {
          setBalance(res.balance);
        }
      })
      .catch(() => {});

    const handleBalanceEvent = (e: any) => {
      if (typeof e?.detail?.newBalance === 'number') {
        setBalance(e.detail.newBalance);
      } else {
        const user = authService.getCurrentUser();
        if (user) setBalance(user.walletBalance ?? user.coins ?? 2500);
      }
    };

    const handleBridgeEvent = (e: any) => {
      const next = e?.detail || getCamArcadeState();
      setActiveGame(next.activeGame);
      setBetAmount(next.betAmount);
      setFlipChoice(next.flipChoice);
      setDiceTarget(next.diceTarget);
      setHistory(next.recentRounds || []);
    };

    window.addEventListener('balance_updated', handleBalanceEvent);
    window.addEventListener(CAM_ARCADE_UPDATED_EVENT, handleBridgeEvent);
    return () => {
      mounted = false;
      window.removeEventListener('balance_updated', handleBalanceEvent);
      window.removeEventListener(CAM_ARCADE_UPDATED_EVENT, handleBridgeEvent);
    };
  }, []);

  const updateWalletViaEndpoint = async (delta: number) => {
    try {
      const res = await api.post<{ balance: number }>('/wallet/update', { delta });
      if (typeof res?.balance === 'number') {
        setBalance(res.balance);
        return res.balance;
      }
    } catch {
      // fallback below
    }
    const next = Math.max(0, balance + delta);
    setBalance(next);
    return next;
  };

  const clampBet = (val: number) => {
    const maxAllowed = Math.max(5, balance);
    return Math.max(5, Math.min(maxAllowed, Math.round(val)));
  };

  const updateGame = (nextGame: CamArcadeGameId) => {
    setActiveGame(nextGame);
    setOutcomeBanner(null);
    saveCamArcadeState({ activeGame: nextGame });
  };

  const updateBet = (val: number) => {
    const clamped = clampBet(val);
    setBetAmount(clamped);
    saveCamArcadeState({ betAmount: clamped });
  };

  const playRound = async () => {
    if (isPlaying) return;
    const wager = clampBet(betAmount);
    if (balance < wager || wager <= 0) {
      setOutcomeBanner({
        won: false,
        message: `Insufficient balance for ${wager} LSC round.`,
        delta: 0,
      });
      return;
    }

    haptics.tap();
    setIsPlaying(true);
    setOutcomeBanner(null);
    await updateWalletViaEndpoint(-wager);

    setTimeout(async () => {
      let won = false;
      let multiplier = 0;
      let label = '';
      let gameName = 'Neon Flip';

      if (activeGame === 'flip') {
        gameName = 'Neon Flip';
        const outcome: 'HEADS' | 'TAILS' = Math.random() < 0.5 ? 'HEADS' : 'TAILS';
        setFlipResultSide(outcome);
        won = outcome === flipChoice;
        multiplier = won ? 1.95 : 0;
        label = won
          ? `${outcome} HIT! +${Math.round(wager * multiplier)} LSC (1.95x)`
          : `${outcome} landed — lost ${wager} LSC`;
      } else if (activeGame === 'dice') {
        gameName = 'Cosmic Dice';
        const roll = Math.floor(Math.random() * 100) + 1;
        setLastDiceRoll(roll);
        if (diceTarget === 'under45') {
          won = roll <= 45;
          multiplier = won ? 2.1 : 0;
        } else if (diceTarget === 'over50') {
          won = roll > 50;
          multiplier = won ? 1.95 : 0;
        } else {
          won = roll >= 75;
          multiplier = won ? 3.8 : 0;
        }
        label = won
          ? `Rolled ${roll}! Won ${Math.round(wager * multiplier)} LSC (${multiplier}x)`
          : `Rolled ${roll} — missed target (-${wager} LSC)`;
      } else {
        gameName = 'Shatter Wheel';
        const segIdx = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
        const seg = WHEEL_SEGMENTS[segIdx];
        const segAngle = 360 / WHEEL_SEGMENTS.length;
        const targetOffset = 360 - (segIdx * segAngle + segAngle / 2);
        setWheelRotation((prev) => prev + 720 + targetOffset - (prev % 360));
        setLastWheelSeg(seg.label);
        multiplier = seg.multiplier;
        won = multiplier >= 1;
        const payout = Math.round(wager * multiplier);
        label =
          multiplier > 0
            ? `Wheel ${seg.label}! Returned ${payout} LSC`
            : `Wheel 0x — lost ${wager} LSC`;
      }

      const payout = Math.round(wager * multiplier);
      if (payout > 0) {
        await updateWalletViaEndpoint(payout);
        haptics.success();
      }

      setOutcomeBanner({
        won: payout >= wager,
        message: label,
        delta: payout - wager,
      });

      const roundItem = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        game: gameName,
        source: 'Random Cam' as const,
        bet: wager,
        multiplier,
        payout,
        won: payout >= wager,
        timestamp: Date.now(),
      };
      const nextBridge = recordCamArcadeRound(roundItem);
      setHistory(nextBridge.recentRounds);
      setIsPlaying(false);
    }, activeGame === 'wheel' ? 750 : 420);
  };

  if (!isOpen) return null;

  return (
    <div
      className="absolute bottom-4 left-4 z-[120] flex flex-col items-start gap-2.5 pointer-events-none"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Live Random Cam Arcade Play Window */}
      <div className="pointer-events-auto w-[320px] sm:w-[380px] max-h-[calc(100vh-120px)] overflow-y-auto no-scrollbar bg-[#1a1e28]/95 backdrop-blur-xl rounded-[10px] text-white shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
        {/* Header */}
        <div className="px-4 py-3 bg-[#232836] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-[5px] bg-[#fb8a55] text-[#14161e] flex items-center justify-center shrink-0">
              <Gamepad2 size={14} />
            </div>
            <div className="min-w-0">
              <h3 className="text-xs font-black uppercase tracking-wider text-white truncate">
                Arcade Window
              </h3>
              <p className="text-[9px] font-bold text-gray-400 truncate">
                {balance.toLocaleString()} LSC
                {isConnected && partnerName ? ` · Live w/ ${partnerName}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/arcade')}
              title="Open Full Arcade"
              className="px-2.5 py-1 rounded-[5px] bg-[#151820] hover:bg-[#fb8a55] text-[9px] font-black uppercase tracking-wider text-gray-200 hover:text-[#14161e] flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
            >
              Arcade <ArrowUpRight size={10} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Arcade Window"
              className="p-1.5 rounded-[5px] bg-[#151820] text-gray-400 hover:text-white cursor-pointer"
            >
              <X size={13} />
            </button>
          </div>
        </div>

          {/* Game Selector Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-3 pb-2">
            {[
              { id: 'flip' as const, label: 'Neon Flip', icon: Sparkles },
              { id: 'dice' as const, label: 'Cosmic Dice', icon: Dices },
              { id: 'wheel' as const, label: 'Spin Wheel', icon: Disc3 },
            ].map((g) => {
              const Icon = g.icon;
              const active = activeGame === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => updateGame(g.id)}
                  className={`py-2 px-2 rounded-[5px] text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#fb8a55] text-[#14161e]'
                      : 'bg-[#232836] text-gray-300 hover:text-white'
                  }`}
                >
                  <Icon size={12} />
                  <span>{g.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Mini-Game Arena */}
          <div className="px-3 pb-3 space-y-3">
            <div className="bg-[#232836] rounded-[8px] p-3 space-y-2.5">
              {activeGame === 'flip' && (
                <>
                  <div className="flex items-center justify-between text-[10px] font-bold text-gray-400">
                    <span>Pick Coin Face (1.95x Payout)</span>
                    {flipResultSide && (
                      <span className="text-[#fb8a55] font-black uppercase">Last: {flipResultSide}</span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['HEADS', 'TAILS'] as const).map((side) => (
                      <button
                        key={side}
                        type="button"
                        onClick={() => {
                          setFlipChoice(side);
                          saveCamArcadeState({ flipChoice: side });
                        }}
                        className={`py-2.5 rounded-[5px] text-xs font-black uppercase tracking-widest transition-all cursor-pointer whitespace-nowrap ${
                          flipChoice === side
                            ? 'bg-[#fb8a55]/25 text-[#fb8a55]'
                            : 'bg-[#151820] text-gray-400 hover:text-white'
                        }`}
                      >
                        {side}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {activeGame === 'dice' && (
                <>
                  <div className="flex items-center justify-between text-[10px] font-bold text-gray-400">
                    <span>Roll 1–100 Target Zone</span>
                    {lastDiceRoll !== null && (
                      <span className="text-cyan-300 font-black tabular-nums">Last Roll: {lastDiceRoll}</span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'under45' as const, label: 'Under 45', mult: '2.1x' },
                      { id: 'over50' as const, label: 'Over 50', mult: '1.95x' },
                      { id: 'lucky75' as const, label: '75+ Surge', mult: '3.8x' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setDiceTarget(opt.id);
                          saveCamArcadeState({ diceTarget: opt.id });
                        }}
                        className={`py-2 px-1.5 rounded-[5px] text-center transition-all cursor-pointer ${
                          diceTarget === opt.id
                            ? 'bg-cyan-500/25 text-cyan-200'
                            : 'bg-[#151820] text-gray-400 hover:text-white'
                        }`}
                      >
                        <div className="text-[10px] font-black uppercase whitespace-nowrap">{opt.label}</div>
                        <div className="text-[9px] font-mono text-[#fb8a55] mt-0.5 tabular-nums">{opt.mult}</div>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {activeGame === 'wheel' && (
                <div className="flex items-center justify-between gap-3">
                  <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                    <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-r-[5px] border-t-[8px] border-l-transparent border-r-transparent border-t-[#fb8a55] z-20" />
                    <div
                      className="w-16 h-16 rounded-full shadow-lg transition-transform duration-700 ease-out flex items-center justify-center"
                      style={{
                        transform: `rotate(${wheelRotation}deg)`,
                        background:
                          'conic-gradient(#374151 0deg 45deg, #06b6d4 45deg 90deg, #6366f1 90deg 135deg, #10b981 135deg 180deg, #1f2937 180deg 225deg, #f59e0b 225deg 270deg, #8b5cf6 270deg 315deg, #fb8a55 315deg 360deg)',
                      }}
                    >
                      <div className="w-6 h-6 rounded-full bg-[#151820] flex items-center justify-center text-[8px] font-black text-white">
                        {lastWheelSeg || 'SPIN'}
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-black uppercase tracking-wider text-white">
                      8-Slot Multiplier Wheel
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5 leading-snug">
                      Hit up to <span className="text-[#fb8a55] font-black">5.0x</span> instant LSC payout on spin.
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1.5 text-[9px] font-mono text-gray-300 tabular-nums">
                      <span>0.5x</span>
                      <span className="text-gray-500">·</span>
                      <span className="text-cyan-300">1.5x</span>
                      <span className="text-gray-500">·</span>
                      <span className="text-emerald-300">2x</span>
                      <span className="text-gray-500">·</span>
                      <span className="text-amber-300">3.5x</span>
                      <span className="text-gray-500">·</span>
                      <span className="text-[#fb8a55]">5x</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Entry Stake Controls */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                  Round Entry (LSC)
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateBet(betAmount / 2)}
                    className="px-2 py-1 rounded bg-[#232836] hover:bg-[#2d3344] text-[9px] font-mono font-bold text-gray-200 cursor-pointer whitespace-nowrap"
                  >
                    1/2
                  </button>
                  <button
                    type="button"
                    onClick={() => updateBet(betAmount * 2)}
                    className="px-2 py-1 rounded bg-[#232836] hover:bg-[#2d3344] text-[9px] font-mono font-bold text-gray-200 cursor-pointer whitespace-nowrap"
                  >
                    2x
                  </button>
                  <input
                    type="number"
                    min={5}
                    max={Math.max(5, balance)}
                    value={betAmount}
                    onChange={(e) => updateBet(Number(e.target.value) || 5)}
                    className="w-16 bg-[#151820] rounded-[4px] px-2 py-1 text-right text-xs font-mono font-black text-yellow-300 outline-none tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-5 gap-1">
                {STAKE_PRESETS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => updateBet(amt)}
                    className={`py-1.5 rounded-[4px] text-[10px] font-mono font-black tabular-nums transition-all cursor-pointer ${
                      betAmount === amt
                        ? 'bg-yellow-400 text-[#14161e]'
                        : 'bg-[#232836] text-gray-300 hover:text-white'
                    }`}
                  >
                    {amt}
                  </button>
                ))}
              </div>
            </div>

            {/* Play Action Button */}
            <button
              type="button"
              disabled={isPlaying || balance < 5}
              onClick={playRound}
              className="w-full py-2.5 rounded-[6px] bg-[#fb8a55] hover:bg-[#ffa57a] text-[#14161e] disabled:opacity-50 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              {isPlaying ? (
                <>
                  <RotateCw size={14} className="animate-spin" />
                  <span>Rolling...</span>
                </>
              ) : (
                <>
                  <Flame size={14} fill="currentColor" />
                  <span>Play {clampBet(betAmount)} LSC</span>
                </>
              )}
            </button>

            {/* Result Banner */}
            {outcomeBanner && (
              <div
                className={`px-3 py-2 rounded-[5px] text-[11px] font-bold flex items-center justify-between gap-2 ${
                  outcomeBanner.won
                    ? 'bg-emerald-500/20 text-emerald-200'
                    : 'bg-rose-500/20 text-rose-200'
                }`}
              >
                <span className="truncate">{outcomeBanner.message}</span>
                <span className="font-mono font-black tabular-nums shrink-0">
                  {outcomeBanner.delta >= 0 ? `+${outcomeBanner.delta}` : outcomeBanner.delta} LSC
                </span>
              </div>
            )}

            {/* Recent Session Feed */}
            {history.length > 0 && (
              <div className="pt-2 border-t border-white/10 space-y-1">
                <div className="text-[9px] font-black uppercase tracking-widest text-gray-400">
                  Session Rounds
                </div>
                {history.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-[10px] font-bold tabular-nums text-gray-300"
                  >
                    <span className="truncate">
                      {item.game} · {item.bet} LSC
                    </span>
                    <span className={item.won ? 'text-emerald-400 font-black' : 'text-rose-400'}>
                      {item.payout > 0 ? `+${item.payout} (${item.multiplier}x)` : `-${item.bet}`} LSC
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
      </div>
    </div>
  );
};
