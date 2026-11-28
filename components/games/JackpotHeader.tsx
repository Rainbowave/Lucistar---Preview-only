import React, { useState } from 'react';
import {
  Flame,
  Calendar,
  Ticket,
  Trophy,
  Check,
  X,
  Clock,
  Users,
  Coins,
  ChevronRight,
} from 'lucide-react';
import dailyBannerImg from '../../src/assets/images/jackpot_daily_banner_1795359104236.jpg';
import weeklyBannerImg from '../../src/assets/images/jackpot_weekly_banner_1795359103909.jpg';

export type JackpotPoolType = 'daily' | 'weekly';

export interface JackpotHeaderProps {
  points: number;
  dailyPool: number;
  weeklyPool: number;
  dailyEntries: number;
  weeklyEntries: number;
  dailySecondsLeft: number;
  weeklySecondsLeft: number;
  feedback: JackpotPoolType | null;
  onEnterPool: (pool: JackpotPoolType, quantity?: number) => void;
}

const DAILY_ENTRY_FEE = 25;
const WEEKLY_ENTRY_FEE = 100;

const formatCountdown = (totalSeconds: number) => {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(clamped / 86400);
  const hrs = Math.floor((clamped % 86400) / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (days > 0) return `${days}d ${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
};

export const JackpotHeader: React.FC<JackpotHeaderProps> = ({
  points,
  dailyPool,
  weeklyPool,
  dailyEntries,
  weeklyEntries,
  dailySecondsLeft,
  weeklySecondsLeft,
  feedback,
  onEnterPool,
}) => {
  const [activeModalPool, setActiveModalPool] = useState<JackpotPoolType | null>(null);
  const [ticketQuantity, setTicketQuantity] = useState<number>(1);
  const [dailyImgError, setDailyImgError] = useState(false);
  const [weeklyImgError, setWeeklyImgError] = useState(false);

  const totalDailyTickets = 120 + dailyEntries;
  const totalWeeklyTickets = 340 + weeklyEntries;

  const dailyOdds = dailyEntries > 0 ? ((dailyEntries / totalDailyTickets) * 100).toFixed(1) : '0.0';
  const weeklyOdds = weeklyEntries > 0 ? ((weeklyEntries / totalWeeklyTickets) * 100).toFixed(1) : '0.0';

  const modalFee = activeModalPool === 'weekly' ? WEEKLY_ENTRY_FEE : DAILY_ENTRY_FEE;
  const modalTotalCost = modalFee * ticketQuantity;
  const modalPoolAmount = activeModalPool === 'weekly' ? weeklyPool : dailyPool;
  const modalEntries = activeModalPool === 'weekly' ? weeklyEntries : dailyEntries;
  const modalTotalTickets = activeModalPool === 'weekly' ? totalWeeklyTickets : totalDailyTickets;
  const modalSecondsLeft = activeModalPool === 'weekly' ? weeklySecondsLeft : dailySecondsLeft;
  const projectedOdds = (((modalEntries + ticketQuantity) / (modalTotalTickets + ticketQuantity)) * 100).toFixed(1);

  const openPoolModal = (pool: JackpotPoolType) => {
    setTicketQuantity(1);
    setActiveModalPool(pool);
  };

  return (
    <>
      {/* Separated Daily & Weekly Jackpot Banner Cards flush at header bottom with no bottom border */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {/* ONE DAILY JACKPOT BANNER */}
        <div
          onClick={() => openPoolModal('daily')}
          className="relative overflow-hidden rounded-t-[10px] rounded-b-none border-0 p-4 md:p-5 flex items-center justify-between gap-4 shadow-xl cursor-pointer transition-all group bg-[#0d0e14]"
        >
          <div className="absolute inset-0 pointer-events-none">
            {!dailyImgError ? (
              <img
                src={dailyBannerImg}
                alt="Daily Jackpot Pool"
                referrerPolicy="no-referrer"
                onError={() => setDailyImgError(true)}
                className="w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-700"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-amber-500/20 via-[#11131b] to-black" />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#090a0f]/95 via-[#090a0f]/75 to-[#090a0f]/35" />
          </div>

          <div className="relative z-10 min-w-0 space-y-1.5">
            <div className="flex items-center gap-2 text-[11px] font-bold text-amber-400">
              <Flame size={13} className="shrink-0" />
              <span>Daily Jackpot</span>
              {dailyEntries > 0 && (
                <>
                  <span className="text-gray-500">·</span>
                  <span className="text-amber-200 tabular-nums">
                    {dailyEntries}x ({dailyOdds}%)
                  </span>
                </>
              )}
            </div>

            <div className="flex items-baseline gap-2.5 flex-wrap">
              <span className="text-xl md:text-2xl font-black text-white tracking-tight tabular-nums">
                {dailyPool.toLocaleString()} LSC
              </span>
              <span className="text-xs font-mono font-bold text-amber-200/90 tabular-nums flex items-center gap-1">
                <Clock size={11} /> {formatCountdown(dailySecondsLeft)}
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-semibold text-gray-300 group-hover:text-amber-200 transition-colors">
              <span className="tabular-nums">{totalDailyTickets} Tickets</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-0.5">
                Pool Details <ChevronRight size={12} />
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEnterPool('daily', 1);
            }}
            disabled={points < DAILY_ENTRY_FEE}
            className="relative z-10 px-4 py-2.5 rounded-[5px] bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black text-[11px] font-black uppercase tracking-wider shrink-0 whitespace-nowrap flex items-center gap-1.5 shadow-lg transition-all"
          >
            {feedback === 'daily' ? (
              <>
                <Check size={13} /> Entered
              </>
            ) : (
              <>
                <Ticket size={13} /> Enter · {DAILY_ENTRY_FEE} LSC
              </>
            )}
          </button>
        </div>

        {/* ONE WEEKLY JACKPOT BANNER */}
        <div
          onClick={() => openPoolModal('weekly')}
          className="relative overflow-hidden rounded-t-[10px] rounded-b-none border-0 p-4 md:p-5 flex items-center justify-between gap-4 shadow-xl cursor-pointer transition-all group bg-[#0d0e14]"
        >
          <div className="absolute inset-0 pointer-events-none">
            {!weeklyImgError ? (
              <img
                src={weeklyBannerImg}
                alt="Weekly Jackpot Pool"
                referrerPolicy="no-referrer"
                onError={() => setWeeklyImgError(true)}
                className="w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-700"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#fb8a55]/20 via-[#11131b] to-black" />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#090a0f]/95 via-[#090a0f]/75 to-[#090a0f]/35" />
          </div>

          <div className="relative z-10 min-w-0 space-y-1.5">
            <div className="flex items-center gap-2 text-[11px] font-bold text-[#fb8a55]">
              <Calendar size={13} className="shrink-0" />
              <span>Weekly Jackpot</span>
              {weeklyEntries > 0 && (
                <>
                  <span className="text-gray-500">·</span>
                  <span className="text-orange-200 tabular-nums">
                    {weeklyEntries}x ({weeklyOdds}%)
                  </span>
                </>
              )}
            </div>

            <div className="flex items-baseline gap-2.5 flex-wrap">
              <span className="text-xl md:text-2xl font-black text-white tracking-tight tabular-nums">
                {weeklyPool.toLocaleString()} LSC
              </span>
              <span className="text-xs font-mono font-bold text-orange-200/90 tabular-nums flex items-center gap-1">
                <Clock size={11} /> {formatCountdown(weeklySecondsLeft)}
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-semibold text-gray-300 group-hover:text-orange-200 transition-colors">
              <span className="tabular-nums">{totalWeeklyTickets} Tickets</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-0.5">
                Pool Details <ChevronRight size={12} />
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEnterPool('weekly', 1);
            }}
            disabled={points < WEEKLY_ENTRY_FEE}
            className="relative z-10 px-4 py-2.5 rounded-[5px] bg-[#fb8a55] hover:bg-orange-400 disabled:opacity-40 text-black text-[11px] font-black uppercase tracking-wider shrink-0 whitespace-nowrap flex items-center gap-1.5 shadow-lg transition-all"
          >
            {feedback === 'weekly' ? (
              <>
                <Check size={13} /> Entered
              </>
            ) : (
              <>
                <Trophy size={13} /> Enter · {WEEKLY_ENTRY_FEE} LSC
              </>
            )}
          </button>
        </div>
      </div>

      {/* JACKPOT POOL ACCESS MODAL */}
      {activeModalPool && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setActiveModalPool(null)}
        >
          <div
            className="w-full max-w-lg bg-[#0d0e13] border border-white/15 rounded-[8px] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Switcher */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between gap-3 bg-black/50">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModalPool('daily')}
                  className={`px-3 py-1.5 rounded-[5px] text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                    activeModalPool === 'daily'
                      ? 'bg-amber-500 text-black'
                      : 'bg-white/5 text-gray-300 hover:text-white'
                  }`}
                >
                  <Flame size={12} /> Daily Pool
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModalPool('weekly')}
                  className={`px-3 py-1.5 rounded-[5px] text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                    activeModalPool === 'weekly'
                      ? 'bg-[#fb8a55] text-black'
                      : 'bg-white/5 text-gray-300 hover:text-white'
                  }`}
                >
                  <Trophy size={12} /> Weekly Pool
                </button>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalPool(null)}
                className="p-1.5 rounded text-gray-400 hover:text-white hover:bg-white/10"
                aria-label="Close Jackpot Modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Total Pool Banner with Generated Artwork */}
              <div className="relative overflow-hidden p-4 rounded-[6px] border border-white/10 flex items-center justify-between gap-4 bg-[#11131a]">
                <img
                  src={activeModalPool === 'daily' ? dailyBannerImg : weeklyBannerImg}
                  alt={activeModalPool === 'daily' ? 'Daily Grand Prize' : 'Weekly Grand Prize'}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
                />
                <div className="relative z-10">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-300">
                    {activeModalPool === 'daily' ? 'Daily Grand Prize Pool' : 'Weekly Grand Prize Pool'}
                  </span>
                  <div className="text-3xl font-black text-white tabular-nums mt-1">
                    {modalPoolAmount.toLocaleString()} LSC
                  </div>
                </div>
                <div className="relative z-10 text-right space-y-1">
                  <div className="text-[10px] font-mono font-bold text-gray-200 flex items-center justify-end gap-1.5 tabular-nums">
                    <Clock size={12} className="text-[#fb8a55]" />
                    {formatCountdown(modalSecondsLeft)}
                  </div>
                  <div className="text-[10px] font-bold text-gray-300 flex items-center justify-end gap-1">
                    <Users size={11} /> {modalTotalTickets} Active Tickets
                  </div>
                </div>
              </div>

              {/* Prize Split Breakdown */}
              <div className="grid grid-cols-3 gap-2.5 text-center">
                {[
                  { rank: '1st Place', pct: '60%', share: Math.floor(modalPoolAmount * 0.6) },
                  { rank: '2nd Place', pct: '25%', share: Math.floor(modalPoolAmount * 0.25) },
                  { rank: '3rd Place', pct: '15%', share: Math.floor(modalPoolAmount * 0.15) },
                ].map((tier) => (
                  <div
                    key={tier.rank}
                    className="bg-black/50 border border-white/10 rounded-[5px] p-2.5"
                  >
                    <div className="text-[9px] font-black uppercase tracking-wider text-gray-400">
                      {tier.rank} ({tier.pct})
                    </div>
                    <div className="text-xs font-black text-yellow-400 tabular-nums mt-1">
                      {tier.share.toLocaleString()} LSC
                    </div>
                  </div>
                ))}
              </div>

              {/* Ticket Selector */}
              <div className="bg-black/45 border border-white/10 rounded-[6px] p-3.5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-gray-300">
                    Your Current Entries:{' '}
                    <strong className="text-white tabular-nums">{modalEntries}x</strong>
                  </span>
                  <span className="text-emerald-400 font-bold tabular-nums">
                    Projected Odds: {projectedOdds}%
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {[1, 5, 10, 25].map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() => setTicketQuantity(qty)}
                      className={`py-2 rounded-[4px] text-[10px] font-black uppercase tracking-wider border transition-all ${
                        ticketQuantity === qty
                          ? 'bg-white text-black border-white'
                          : 'bg-black/60 text-gray-300 border-white/10 hover:border-white/30'
                      }`}
                    >
                      +{qty} {qty === 1 ? 'Ticket' : 'Tickets'}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <div className="flex items-center gap-1.5 text-xs font-black text-yellow-400 tabular-nums">
                    <Coins size={14} /> {modalTotalCost.toLocaleString()} LSC
                    <span className="text-[10px] text-gray-400 font-bold">
                      (Bal: {points.toLocaleString()})
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={points < modalTotalCost}
                    onClick={() => onEnterPool(activeModalPool, ticketQuantity)}
                    className="px-4 py-2 rounded-[5px] bg-[#fb8a55] hover:bg-orange-400 disabled:opacity-40 text-black text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5"
                  >
                    {feedback === activeModalPool ? (
                      <>
                        <Check size={12} /> Entered
                      </>
                    ) : (
                      <>
                        <Ticket size={12} /> Enter Pool
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
