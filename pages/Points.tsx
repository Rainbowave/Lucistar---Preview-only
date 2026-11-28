import React, { useState, useEffect } from 'react';
import {
    Wallet, TrendingUp, ArrowUpRight,
    CreditCard, Settings, Shield, Lock,
    Users, Activity, Calendar, Download,
    ChevronDown, Plus, Send, Zap,
    Play, Image, MessageCircle, Gift, LayoutGrid,
    X, Globe, Smartphone,
    Database, Loader2, Coins,
    Crown, ShoppingBag, BarChart2, Save, FileText,
    Target, Video, ChevronLeft, ChevronRight, Star,
    Flame, Heart, Gamepad2, Palette, CheckCircle2, ClipboardCheck, ShieldCheck
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { SHATTER_IMAGES, getShatterImage } from '../utils/shatterMedia';

type Tab = 'STATISTICS' | 'VAULT' | 'AGENDA' | 'PROFIT';
type HistoryFilter = 'ALL' | 'POINTS IN' | 'POINTS OUT';

interface Transaction {
    id: string;
    type: string;
    source: string;
    amount: number;
    status: 'Completed' | 'Pending' | 'Failed';
    date: string;
    refId: string;
}

interface AgendaCriterion {
    id: string;
    label: string;
    current: number;
    target: number;
    unit: string;
}

interface AgendaMission {
    id: string;
    title: string;
    sender: string;
    summary: string;
    rewardLsc: number;
    deadline: string;
    claimed: boolean;
    criteria: AgendaCriterion[];
}

interface ProfitCriterion {
    id: string;
    title: string;
    description: string;
    currentLabel: string;
    requiredLabel: string;
    met: boolean;
}

const performanceData = [
    { date: 'Mon', revenue: 12500 },
    { date: 'Tue', revenue: 18200 },
    { date: 'Wed', revenue: 15400 },
    { date: 'Thu', revenue: 22100 },
    { date: 'Fri', revenue: 28500 },
    { date: 'Sat', revenue: 35200 },
    { date: 'Sun', revenue: 31800 },
];

const audienceData = [
    { name: '18-24', value: 35 },
    { name: '25-34', value: 45 },
    { name: '35-44', value: 15 },
    { name: '45+', value: 5 },
];

const mockTransactions: (Transaction & { image?: string })[] = [
    { id: 'tx1', type: 'TIP', source: 'Live Stream Fan Tip', amount: 450, status: 'Completed', date: 'Today, 14:20', refId: '#TX-9041' },
    { id: 'tx2', type: 'COLL', source: 'Cyber Sanctuary Pack Sale', amount: 1200, status: 'Completed', date: 'Yesterday', refId: '#TX-9028' },
    { id: 'tx3', type: 'GAME', source: 'Random Cam Arcade Win', amount: 280, status: 'Completed', date: '2d ago', refId: '#TX-8995' },
    { id: 'tx4', type: 'BUY', source: 'LuciStyle Avatar Frame', amount: -300, status: 'Completed', date: '3d ago', refId: '#TX-8912' },
];

const INITIAL_AGENDA_MISSIONS: AgendaMission[] = [
    {
        id: 'mission-creator-launch',
        title: 'Weekly Showcase Engagement Sprint',
        sender: 'Creator Operations Agenda',
        summary: 'Publish curated visual updates and interact directly with fans across live discussions.',
        rewardLsc: 650,
        deadline: '3d remaining',
        claimed: false,
        criteria: [
            { id: 'c1', label: 'Publish Visual / Short Posts', current: 2, target: 3, unit: 'posts' },
            { id: 'c2', label: 'Reply to Discussion Comments', current: 10, target: 10, unit: 'replies' },
            { id: 'c3', label: 'Heat Score Accumulated', current: 480, target: 500, unit: 'heat' },
        ],
    },
    {
        id: 'mission-cam-arcade',
        title: 'Random Cam & Arcade Live Crossover',
        sender: 'Arena Promotions Team',
        summary: 'Host live Random Cam rooms alongside synced LSC Arcade bet rounds.',
        rewardLsc: 900,
        deadline: '5d remaining',
        claimed: false,
        criteria: [
            { id: 'c4', label: 'Complete Live Random Cam Sessions', current: 3, target: 3, unit: 'sessions' },
            { id: 'c5', label: 'Synced Arcade Rounds Played', current: 5, target: 5, unit: 'rounds' },
        ],
    },
    {
        id: 'mission-commission-deliver',
        title: 'Commission Persona Delivery Milestone',
        sender: 'Marketplace Curators',
        summary: 'Deliver finished artwork inside order chat and enable Persona export for clients.',
        rewardLsc: 1200,
        deadline: '6d remaining',
        claimed: false,
        criteria: [
            { id: 'c6', label: 'Upload Final Order Content', current: 1, target: 1, unit: 'order' },
            { id: 'c7', label: 'Enable Provide as Persona Option', current: 0, target: 1, unit: 'persona' },
        ],
    },
];

const INITIAL_PROFIT_CRITERIA: ProfitCriterion[] = [
    {
        id: 'p-verify',
        title: 'Identity & Account Verification',
        description: 'Creator KYC & verified profile status active with zero open policy flags.',
        currentLabel: 'Verified Creator',
        requiredLabel: 'Verified Required',
        met: true,
    },
    {
        id: 'p-quality',
        title: 'Content Quality & Originality Audit',
        description: 'Minimum 4.5 average community rating across posts, comics, and commissions.',
        currentLabel: '4.8 / 5.0 Avg',
        requiredLabel: '4.5+ Rating',
        met: true,
    },
    {
        id: 'p-engage',
        title: '30-Day Active Engagement Threshold',
        description: 'Reach 10,000 combined Heat reactions, views, and verified followers.',
        currentLabel: '12,480 Score',
        requiredLabel: '10,000 Score',
        met: true,
    },
    {
        id: 'p-payout',
        title: 'Payout Settlement Method Linked',
        description: 'Connect Crypto USDT, PayPal, or Bank payout rail for automated withdrawals.',
        currentLabel: 'PayPal Connected',
        requiredLabel: '1+ Active Rail',
        met: true,
    },
    {
        id: 'p-agenda',
        title: 'Compliance & Agenda Mission Audit',
        description: 'Complete onboarding creator agenda checklist to activate instant 90% profit split.',
        currentLabel: 'Pending Confirmation',
        requiredLabel: 'Audit Verified',
        met: false,
    },
];

const VaultDashboard = () => (
    <div className="relative overflow-hidden rounded-2xl bg-[#1a1e28] shadow-2xl mb-8 group">
        <div className="absolute top-0 right-0 w-[420px] h-[420px] bg-[#fb8a55]/10 rounded-full blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/3"></div>

        <div className="relative z-10 p-6 md:p-8 space-y-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-white/10 pb-6">
                <div className="flex items-center gap-5">
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[#fb8a55] to-amber-500 flex items-center justify-center text-[#14161e] shadow-xl transform group-hover:scale-105 transition-transform duration-500">
                        <Crown size={32} fill="currentColor" />
                    </div>
                    <div>
                        <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight leading-none mb-1">Diamond Hands</h2>
                        <span className="text-[10px] font-bold text-[#fb8a55] uppercase tracking-wider">Top 5% Creator Vault</span>
                    </div>
                </div>

                <div className="w-full md:max-w-md">
                    <div className="flex justify-between items-end mb-2">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2"><Activity size={12}/> Level Progress</span>
                        <span className="text-sm font-black text-white tabular-nums">3,450 <span className="text-gray-500">/</span> 5,000 XP</span>
                    </div>
                    <div className="w-full h-3 bg-[#151820] rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-[#fb8a55] to-amber-400 w-[69%]"></div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="space-y-3">
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                        <Star size={12} /> Skills
                    </h4>
                    {[
                        { label: 'Create', val: '1,500 / 2,500', pct: '60%', icon: Image, color: 'text-blue-400', bar: 'bg-blue-500' },
                        { label: 'Social', val: '1,250 / 1,500', pct: '83%', icon: MessageCircle, color: 'text-purple-400', bar: 'bg-purple-500' },
                        { label: 'Play', val: '700 / 1,000', pct: '70%', icon: Gamepad2, color: 'text-yellow-400', bar: 'bg-yellow-500' },
                    ].map((s) => (
                        <div key={s.label} className="bg-[#232836] rounded-xl p-3 flex items-center gap-3">
                            <div className={`p-2 rounded-lg bg-[#151820] ${s.color}`}><s.icon size={16} /></div>
                            <div className="flex-1">
                                <div className="flex justify-between mb-1">
                                    <span className="text-[10px] font-black text-white uppercase">{s.label}</span>
                                    <span className={`text-[9px] font-bold tabular-nums ${s.color}`}>{s.val}</span>
                                </div>
                                <div className="h-1.5 bg-[#151820] rounded-full overflow-hidden"><div className={`h-full ${s.bar}`} style={{ width: s.pct }}></div></div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="space-y-3">
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                        <Heart size={12} /> Impact
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-[#232836] rounded-xl text-center">
                            <span className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Heat</span>
                            <div className="flex items-center justify-center gap-1 text-xl font-black text-white tabular-nums">
                                24.5K <Flame size={14} className="text-[#fb8a55]" fill="currentColor" />
                            </div>
                        </div>
                        <div className="p-3 bg-[#232836] rounded-xl text-center">
                            <span className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Comments</span>
                            <div className="flex items-center justify-center gap-1 text-xl font-black text-white tabular-nums">
                                8.2K <MessageCircle size={14} className="text-blue-400" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-[#232836] rounded-xl p-3">
                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block mb-2">Content Count</span>
                        <div className="flex justify-between items-center gap-2 tabular-nums">
                            <div className="flex flex-col items-center gap-1"><Video size={14} className="text-pink-400"/><span className="text-[10px] font-bold text-white">85</span></div>
                            <div className="flex flex-col items-center gap-1"><Image size={14} className="text-blue-400"/><span className="text-[10px] font-bold text-white">142</span></div>
                            <div className="flex flex-col items-center gap-1"><ShoppingBag size={14} className="text-emerald-400"/><span className="text-[10px] font-bold text-white">12</span></div>
                            <div className="flex flex-col items-center gap-1"><FileText size={14} className="text-yellow-400"/><span className="text-[10px] font-bold text-white">40</span></div>
                        </div>
                    </div>
                </div>

                <div className="space-y-3">
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                        <Coins size={12} /> Arcade
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-emerald-500/15 rounded-xl flex flex-col justify-between h-20">
                            <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">Winnings</span>
                            <span className="text-xl font-black text-white tabular-nums">+13.1K</span>
                        </div>
                        <div className="p-3 bg-rose-500/15 rounded-xl flex flex-col justify-between h-20">
                            <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest">Losses</span>
                            <span className="text-xl font-black text-white tabular-nums">-2.1K</span>
                        </div>
                    </div>
                    <div className="bg-[#232836] rounded-xl p-3 flex justify-between items-center">
                        <div>
                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block">Net PnL</span>
                            <span className="text-lg font-black text-[#fb8a55] tabular-nums">+11,000 LSC</span>
                        </div>
                        <div className="text-right">
                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block">Played</span>
                            <span className="text-sm font-bold text-white tabular-nums">1,240 Rounds</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

const MetricCard = ({ label, value, subValue, icon: Icon, active = false, colorClass = 'text-[#fb8a55]' }: any) => (
    <div className={`p-6 rounded-2xl transition-all ${active ? 'bg-[#232836] ring-1 ring-[#fb8a55]/40' : 'bg-[#1a1e28] hover:bg-[#232836]'}`}>
        <div className="flex justify-between items-start mb-4">
            <div className={`flex items-center justify-center ${colorClass}`}>
                <Icon size={24} />
            </div>
            {subValue && (
                <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded ${subValue.startsWith('+') ? 'text-emerald-400 bg-emerald-500/15' : 'text-gray-300 bg-[#151820]'}`}>
                    {subValue}
                </span>
            )}
        </div>
        <div className="space-y-1">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] block">{label}</span>
            <span className="text-2xl font-black text-white tabular-nums tracking-tight">{value}</span>
        </div>
    </div>
);

const SourceCard = ({ title, amount, growth, icon: Icon, colorClass, onClick, isSelected }: any) => {
    const baseColorClass = colorClass.replace('group-hover:', '');
    return (
        <div onClick={onClick} className={`bg-[#1a1e28] rounded-xl p-5 hover:bg-[#232836] transition-all group cursor-pointer ${isSelected ? 'ring-2 ring-[#fb8a55]' : ''}`}>
            <div className="flex items-center gap-4 mb-4">
                <div className={`flex items-center justify-center ${baseColorClass}`}>
                    <Icon size={24} />
                </div>
                <div>
                    <h4 className="font-bold text-white text-sm uppercase tracking-tight">{title}</h4>
                    <div className="flex items-center gap-1.5 mt-1">
                        <TrendingUp size={12} className="text-emerald-400" />
                        <span className="text-[10px] font-black text-emerald-400 tabular-nums">{growth}</span>
                    </div>
                </div>
            </div>
            <div className="flex justify-between items-end border-t border-white/10 pt-4">
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Revenue</span>
                <span className="text-lg font-black text-white tabular-nums">{amount}</span>
            </div>
        </div>
    );
};

const EarningCard = ({ title, amount, icon: Icon, colorClass }: any) => {
    const baseColorClass = colorClass.replace('group-hover:', '');
    return (
        <div className="bg-[#232836] rounded-xl p-5 flex items-center justify-between hover:bg-[#2d3344] transition-all cursor-pointer group">
            <div className="flex items-center gap-4">
                <div className={`flex items-center justify-center ${baseColorClass}`}>
                    <Icon size={24} />
                </div>
                <div>
                    <h4 className="font-bold text-white text-sm uppercase tracking-wider">{title}</h4>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Quick Quest</span>
                </div>
            </div>
            <div className="text-right">
                <span className="text-yellow-400 font-black text-base tabular-nums">+{amount} LSC</span>
            </div>
        </div>
    );
};

const AcquireCreditsModal = ({ isOpen, onClose, onAcquired }: any) => {
    const [selectedPack, setSelectedPack] = useState(2);
    const [processing, setProcessing] = useState(false);

    if (!isOpen) return null;

    const packs = [
        { id: 1, amount: 500, bonus: 0, price: 4.99 },
        { id: 2, amount: 1200, bonus: 200, price: 9.99, popular: true },
        { id: 3, amount: 3500, bonus: 1000, price: 24.99 },
        { id: 4, amount: 8000, bonus: 3000, price: 49.99 },
    ];

    const handlePurchase = async () => {
        const chosen = packs.find((p) => p.id === selectedPack);
        const creditTotal = (chosen?.amount || 0) + (chosen?.bonus || 0);
        setProcessing(true);
        await new Promise((r) => setTimeout(r, 700));
        await api.post('/wallet/update', { delta: creditTotal });
        setProcessing(false);
        onAcquired(creditTotal);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in">
            <div className="bg-[#1a1e28] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
                <div className="p-6 border-b border-white/10 flex justify-between items-center">
                    <h3 className="font-black text-white uppercase tracking-tighter text-xl">Buy Credits</h3>
                    <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-[#232836] text-gray-400 hover:text-white cursor-pointer">
                        <X size={18} />
                    </button>
                </div>
                <div className="p-6 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {packs.map((pack) => (
                            <div
                                key={pack.id}
                                onClick={() => setSelectedPack(pack.id)}
                                className={`p-4 rounded-xl cursor-pointer relative transition-all ${selectedPack === pack.id ? 'bg-[#fb8a55]/20 ring-2 ring-[#fb8a55]' : 'bg-[#232836] hover:bg-[#2d3344]'}`}
                            >
                                {pack.popular && <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#fb8a55] text-[#14161e] text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest">Creator Choice</div>}
                                <div className="text-center">
                                    <div className="text-2xl font-black text-white mb-1 tabular-nums">{pack.amount.toLocaleString()}</div>
                                    {pack.bonus > 0 && <div className="text-[10px] font-bold text-[#fb8a55] uppercase mb-2 tabular-nums">+{pack.bonus} Bonus</div>}
                                    <div className={`text-sm font-bold py-1 px-3 rounded-lg inline-block tabular-nums ${selectedPack === pack.id ? 'bg-[#fb8a55] text-[#14161e]' : 'bg-[#151820] text-gray-300'}`}>${pack.price}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="bg-[#232836] rounded-xl p-4 mt-4">
                        <div className="flex justify-between items-center text-sm mb-2">
                            <span className="text-gray-400 font-bold">Payment Method</span>
                            <span className="text-white font-bold flex items-center gap-2"><CreditCard size={14}/> Visa ···· 4242</span>
                        </div>
                        <div className="h-px bg-white/10 my-3"></div>
                        <div className="flex justify-between items-center text-lg">
                            <span className="text-white font-black uppercase">Total</span>
                            <span className="text-[#fb8a55] font-black tabular-nums">${packs.find((p) => p.id === selectedPack)?.price}</span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handlePurchase}
                        disabled={processing}
                        className="w-full bg-[#fb8a55] hover:bg-[#ffa57a] text-[#14161e] font-black py-4 rounded-xl uppercase tracking-[0.2em] text-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                    >
                        {processing ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} fill="currentColor" />}
                        {processing ? 'Processing...' : 'Confirm Transaction'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const PerformanceDashboard = ({ sourceName, onBack }: { sourceName: string; onBack: () => void }) => {
    const [selectedStatIndex, setSelectedStatIndex] = useState(0);
    const [timeframe, setTimeframe] = useState<'Week' | 'Month'>('Week');

    const stats =
        sourceName === 'Subscription'
            ? [
                  { label: 'Active Subscribers', value: '1,250', trend: '+12%' },
                  { label: 'New Subs vs. Expired', value: '45 / 12', trend: '+5%' },
                  { label: 'Churn Rate', value: '2.4%', trend: '-0.5%' },
                  { label: 'MRR', value: '$12,450', trend: '+15%' },
              ]
            : [
                  { label: 'Total Views', value: '45.2K', trend: '+15%' },
                  { label: 'Unique Visitors', value: '12.4K', trend: '+8%' },
                  { label: 'Engagement Rate', value: '8.4%', trend: '+1.2%' },
                  { label: 'Revenue per View', value: '$0.05', trend: '+0.01' },
              ];

    const selectedStat = stats[selectedStatIndex];
    const points = timeframe === 'Week' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
    const chartData = points.map((name, idx) => ({ name, current: 180 + idx * 45 }));

    return (
        <div className="min-h-screen bg-[#151820] text-white font-sans pb-20 animate-in fade-in">
            <div className="sticky top-0 z-40 bg-[#1a1e28]/95 backdrop-blur-md">
                <div className="max-w-[1400px] mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button type="button" onClick={onBack} className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#232836] hover:bg-[#fb8a55] hover:text-[#14161e] transition-all cursor-pointer">
                            <ChevronLeft size={20} />
                        </button>
                        <div>
                            <h1 className="text-xl font-black uppercase tracking-tighter leading-none text-white">{sourceName} Performance</h1>
                            <span className="text-[10px] font-bold text-[#fb8a55] uppercase tracking-widest">Analytics & Breakdown</span>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button type="button" onClick={() => setTimeframe(timeframe === 'Week' ? 'Month' : 'Week')} className="px-4 py-2 rounded-lg bg-[#232836] text-[10px] font-black uppercase tracking-widest hover:bg-[#2d3344] transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap">
                            <Calendar size={14} /> {timeframe}
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-[1400px] mx-auto px-6 py-8 space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {stats.map((stat, idx) => (
                        <div key={idx} onClick={() => setSelectedStatIndex(idx)} className={`p-6 rounded-2xl cursor-pointer transition-all ${selectedStatIndex === idx ? 'bg-[#232836] ring-2 ring-[#fb8a55]' : 'bg-[#1a1e28]'}`}>
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">{stat.label}</span>
                            <div className="flex items-end justify-between tabular-nums">
                                <span className="text-2xl font-black text-white">{stat.value}</span>
                                <span className={`text-[10px] font-bold ${stat.trend.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}`}>{stat.trend}</span>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-[#1a1e28] rounded-2xl p-8">
                    <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                        <BarChart2 size={16} className="text-[#fb8a55]" /> {selectedStat.label} Trend
                    </h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#fb8a55" stopOpacity={0.35}/>
                                        <stop offset="95%" stopColor="#fb8a55" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#232836" vertical={false} />
                                <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                                <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} dx={-10} />
                                <Tooltip contentStyle={{ backgroundColor: '#1a1e28', borderColor: '#232836', borderRadius: '8px' }} />
                                <Area type="monotone" dataKey="current" stroke="#fb8a55" strokeWidth={3} fillOpacity={1} fill="url(#colorCurrent)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SourceStatsInline = ({ sourceName, onViewPerformance }: { sourceName: string; onViewPerformance: () => void }) => {
    const weeklyData = [
        { day: 'Mon', income: 2400 },
        { day: 'Tue', income: 3900 },
        { day: 'Wed', income: 3100 },
        { day: 'Thu', income: 4700 },
        { day: 'Fri', income: 5200 },
        { day: 'Sat', income: 6100 },
        { day: 'Sun', income: 4850 },
    ];
    const totalIncome = weeklyData.reduce((acc, curr) => acc + curr.income, 0);

    return (
        <div className="bg-[#1a1e28] rounded-2xl p-6 mt-4 animate-in fade-in slide-in-from-top-4">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-black text-white uppercase tracking-tighter text-lg">{sourceName} · Weekly Income</h3>
                <p className="text-lg font-black text-emerald-400 flex items-center gap-1 tabular-nums"><TrendingUp size={16}/> +12.5%</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 h-[180px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={weeklyData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#232836" vertical={false} />
                            <XAxis dataKey="day" stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                            <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} dx={-10} />
                            <Tooltip cursor={{ fill: '#232836' }} contentStyle={{ backgroundColor: '#1a1e28', borderColor: '#232836', borderRadius: '8px', fontSize: '12px', fontWeight: 'bold', color: '#fff' }} />
                            <Bar dataKey="income" fill="#fb8a55" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="space-y-4 flex flex-col justify-center">
                    <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total This Week</p>
                        <p className="text-2xl font-black text-[#fb8a55] tabular-nums">{totalIncome.toLocaleString()} LSC</p>
                    </div>
                    <button
                        type="button"
                        onClick={onViewPerformance}
                        className="w-full bg-[#232836] hover:bg-[#fb8a55] text-white hover:text-[#14161e] font-black py-3 rounded-xl uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                        <BarChart2 size={16} /> Content Performance
                    </button>
                </div>
            </div>
        </div>
    );
};

export default function Points() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const initialTabParam = (searchParams.get('tab') || '').toUpperCase();
    const resolveTab = (val: string): Tab =>
        val === 'VAULT' || val === 'AGENDA' || val === 'PROFIT' ? val : 'STATISTICS';

    const [activeTab, setActiveTab] = useState<Tab>(() => resolveTab(initialTabParam));
    const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('ALL');
    const [isAcquireOpen, setIsAcquireOpen] = useState(false);
    const [selectedSourceStats, setSelectedSourceStats] = useState<string | null>(null);
    const [performanceSource, setPerformanceSource] = useState<string | null>(null);
    const [walletNotice, setWalletNotice] = useState<string | null>(null);

    const [liveBalance, setLiveBalance] = useState<number>(2500);
    const [earnPage, setEarnPage] = useState(0);
    const itemsPerPage = 4;

    // Agenda Missions State
    const [missions, setMissions] = useState<AgendaMission[]>(INITIAL_AGENDA_MISSIONS);

    // Profit Approval Criteria & Status State
    const [profitCriteria, setProfitCriteria] = useState<ProfitCriterion[]>(INITIAL_PROFIT_CRITERIA);
    const [profitStatus, setProfitStatus] = useState<'ELIGIBLE' | 'UNDER_AUDIT' | 'APPROVED'>('ELIGIBLE');
    const [payoutMethodLabel, setPayoutMethodLabel] = useState('PayPal (Verified)');

    useEffect(() => {
        const paramTab = resolveTab((searchParams.get('tab') || '').toUpperCase());
        setActiveTab(paramTab);
    }, [searchParams]);

    useEffect(() => {
        api.get<any>('/wallet').then((data) => {
            if (typeof data?.balance === 'number') setLiveBalance(data.balance);
        }).catch(() => {});

        const onBalanceUpdated = (e: any) => {
            if (typeof e?.detail?.newBalance === 'number') {
                setLiveBalance(e.detail.newBalance);
            }
        };
        window.addEventListener('balance_updated', onBalanceUpdated);
        return () => window.removeEventListener('balance_updated', onBalanceUpdated);
    }, []);

    const switchTab = (next: Tab) => {
        setActiveTab(next);
        setSearchParams({ tab: next });
    };

    const handleAdvanceCriterion = (missionId: string, criterionId: string) => {
        setMissions((prev) =>
            prev.map((m) =>
                m.id !== missionId
                    ? m
                    : {
                          ...m,
                          criteria: m.criteria.map((c) =>
                              c.id === criterionId ? { ...c, current: c.target } : c
                          ),
                      }
            )
        );
    };

    const handleClaimMission = async (mission: AgendaMission) => {
        const allMet = mission.criteria.every((c) => c.current >= c.target);
        if (!allMet || mission.claimed) return;
        const res = await api.post<{ balance: number }>('/wallet/update', { delta: mission.rewardLsc });
        if (typeof res?.balance === 'number') setLiveBalance(res.balance);
        setMissions((prev) => prev.map((m) => (m.id === mission.id ? { ...m, claimed: true } : m)));
        setWalletNotice(`Mission "${mission.title}" completed! +${mission.rewardLsc} LSC credited.`);
        setTimeout(() => setWalletNotice(null), 3500);
    };

    const handleCompleteProfitCriterion = (id: string) => {
        setProfitCriteria((prev) =>
            prev.map((c) =>
                c.id === id
                    ? { ...c, met: true, currentLabel: c.id === 'p-agenda' ? 'Audit Verified' : c.currentLabel }
                    : c
            )
        );
    };

    const allProfitCriteriaMet = profitCriteria.every((c) => c.met);

    const handleRequestProfitApproval = () => {
        if (!allProfitCriteriaMet) return;
        setProfitStatus('UNDER_AUDIT');
        setTimeout(() => {
            setProfitStatus('APPROVED');
            setWalletNotice('Creator Profit Approval granted! 90% revenue split is now active.');
            setTimeout(() => setWalletNotice(null), 4000);
        }, 800);
    };

    const earnItems = [
        { title: 'Ad Views', amount: '150', icon: Play, colorClass: 'group-hover:text-blue-400' },
        { title: 'Stream View', amount: '500', icon: Video, colorClass: 'group-hover:text-rose-400' },
        { title: 'New Followers', amount: '1,200', icon: Users, colorClass: 'group-hover:text-purple-400' },
        { title: 'Checkpoint', amount: '50', icon: Target, colorClass: 'group-hover:text-emerald-400' },
        { title: 'Daily Login', amount: '100', icon: Calendar, colorClass: 'group-hover:text-yellow-400' },
        { title: 'Share Post', amount: '250', icon: Send, colorClass: 'group-hover:text-cyan-400' },
        { title: 'Referral', amount: '2,000', icon: Users, colorClass: 'group-hover:text-[#fb8a55]' },
        { title: 'Game Win', amount: '5,000', icon: Gamepad2, colorClass: 'group-hover:text-amber-400' },
    ];

    const mockDownloads = [
        { id: '1', title: 'Cyberpunk Cityscape', type: 'Collection', date: '2024-03-20', size: '1.2 GB', image: SHATTER_IMAGES.city },
        { id: '2', title: 'Personal Portrait', type: 'Commission', date: '2024-03-18', size: '450 MB', image: SHATTER_IMAGES.portrait },
        { id: '3', title: 'Neon Nights Pack', type: 'Collection', date: '2024-03-15', size: '2.5 GB', image: SHATTER_IMAGES.studio },
        { id: '4', title: 'Fantasy Character', type: 'Commission', date: '2024-03-10', size: '320 MB', image: SHATTER_IMAGES.comic },
    ];

    const totalEarnPages = Math.ceil(earnItems.length / itemsPerPage);
    const visibleEarnItems = earnItems.slice(earnPage * itemsPerPage, (earnPage + 1) * itemsPerPage);

    if (performanceSource) {
        return <PerformanceDashboard sourceName={performanceSource} onBack={() => setPerformanceSource(null)} />;
    }

    return (
        <div className="min-h-screen bg-[#151820] text-white font-sans pb-24">
            <AcquireCreditsModal
                isOpen={isAcquireOpen}
                onClose={() => setIsAcquireOpen(false)}
                onAcquired={(amt: number) => {
                    setWalletNotice(`+${amt.toLocaleString()} LSC acquired successfully!`);
                    setTimeout(() => setWalletNotice(null), 3500);
                }}
            />

            {/* Header */}
            <div className="sticky top-0 z-40 bg-[#1a1e28]/95 backdrop-blur-md">
                <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-[#fb8a55] bg-[#232836]">
                            <Wallet size={20} />
                        </div>
                        <div>
                            <h1 className="text-lg md:text-xl font-black uppercase tracking-tighter leading-none text-white">
                                LSC Wallet &amp; Points
                            </h1>
                            <p className="text-[11px] font-bold text-yellow-400 tabular-nums mt-0.5">
                                {liveBalance.toLocaleString()} LSC Available
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap bg-[#151820] p-1 rounded-lg gap-1">
                        {[
                            { id: 'STATISTICS' as Tab, label: 'Statistics' },
                            { id: 'VAULT' as Tab, label: 'Vault' },
                            { id: 'AGENDA' as Tab, label: 'Agenda Missions' },
                            { id: 'PROFIT' as Tab, label: 'Profit Approval' },
                        ].map((tabItem) => (
                            <button
                                key={tabItem.id}
                                type="button"
                                onClick={() => switchTab(tabItem.id)}
                                className={`px-4 py-2 rounded-[6px] text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer whitespace-nowrap ${
                                    activeTab === tabItem.id
                                        ? 'bg-[#fb8a55] text-[#14161e]'
                                        : 'text-gray-400 hover:text-white'
                                }`}
                            >
                                {tabItem.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-8 space-y-8">
                {walletNotice && (
                    <div className="px-4 py-3 rounded-xl bg-emerald-500/20 text-emerald-200 text-xs font-bold flex items-center justify-between">
                        <span className="flex items-center gap-2"><CheckCircle2 size={16} /> {walletNotice}</span>
                        <button type="button" onClick={() => setWalletNotice(null)} className="text-emerald-300 hover:text-white cursor-pointer">
                            <X size={14} />
                        </button>
                    </div>
                )}

                {/* --- STATISTICS TAB --- */}
                {activeTab === 'STATISTICS' && (
                    <div className="space-y-8 animate-in fade-in duration-300">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <MetricCard label="Live LSC Balance" value={`${liveBalance.toLocaleString()} LSC`} subValue="+12%" icon={Wallet} active={true} colorClass="text-[#fb8a55]" />
                            <MetricCard label="Lifetime Earned" value="482,900 LSC" subValue="+5%" icon={Database} colorClass="text-emerald-400" />
                            <MetricCard label="Locked Escrow" value="32,400 LSC" subValue="-2%" icon={Lock} colorClass="text-rose-400" />
                            <MetricCard label="Total Cashed Out" value="729,700 LSC" subValue="+18%" icon={ArrowUpRight} colorClass="text-blue-400" />
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2 bg-[#1a1e28] rounded-2xl p-6 md:p-8 shadow-xl">
                                <div className="flex justify-between items-center mb-8">
                                    <div>
                                        <h3 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                                            <Activity className="text-[#fb8a55]" /> Activity Trend
                                        </h3>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Growth trends over last 7 days</p>
                                    </div>
                                    <select className="bg-[#232836] text-[10px] font-black uppercase tracking-widest text-white px-4 py-2 rounded-lg outline-none">
                                        <option>Last 7 Days</option>
                                        <option>Last 30 Days</option>
                                    </select>
                                </div>
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={performanceData}>
                                            <defs>
                                                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#fb8a55" stopOpacity={0.35}/>
                                                    <stop offset="95%" stopColor="#fb8a55" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#232836" vertical={false} />
                                            <XAxis dataKey="date" stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                                            <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `${val / 1000}k`} dx={-10} />
                                            <Tooltip contentStyle={{ backgroundColor: '#1a1e28', borderColor: '#232836', borderRadius: '8px' }} />
                                            <Area type="monotone" dataKey="revenue" stroke="#fb8a55" strokeWidth={3} fillOpacity={1} fill="url(#revenueGradient)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="bg-[#1a1e28] rounded-2xl p-6 md:p-8 flex flex-col h-full">
                                <h3 className="text-sm font-black text-white uppercase tracking-widest mb-8 flex items-center gap-2">
                                    <Globe size={16} className="text-blue-400" /> Global Reach
                                </h3>
                                <div className="space-y-6 flex-1">
                                    {[
                                        { country: 'United States', amount: '240,000', pct: 45, code: 'US' },
                                        { country: 'United Kingdom', amount: '120,000', pct: 25, code: 'GB' },
                                        { country: 'Germany', amount: '85,000', pct: 15, code: 'DE' },
                                        { country: 'Brazil', amount: '35,000', pct: 8, code: 'BR' },
                                    ].map((loc, i) => (
                                        <div key={i}>
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-6 h-6 rounded bg-[#232836] flex items-center justify-center text-[10px] font-black text-gray-300">{loc.code}</div>
                                                    <div className="font-bold text-white text-sm">{loc.country}</div>
                                                </div>
                                                <div className="text-xs font-black text-white tabular-nums">{loc.amount} <span className="text-[10px] text-gray-400">LSC</span></div>
                                            </div>
                                            <div className="w-full h-1.5 bg-[#151820] rounded-full overflow-hidden">
                                                <div className="h-full bg-[#fb8a55] rounded-full" style={{ width: `${loc.pct}%` }}></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            <SourceCard title="Subscription" amount="125,000" growth="+5%" icon={Crown} colorClass="text-yellow-400" onClick={() => setSelectedSourceStats('Subscription')} isSelected={selectedSourceStats === 'Subscription'} />
                            <SourceCard title="Direct Tips" amount="85,000" growth="+22%" icon={Gift} colorClass="text-pink-400" onClick={() => setSelectedSourceStats('Direct Tips')} isSelected={selectedSourceStats === 'Direct Tips'} />
                            <SourceCard title="Referrals" amount="5,000" growth="+8%" icon={Users} colorClass="text-emerald-400" onClick={() => setSelectedSourceStats('Referrals')} isSelected={selectedSourceStats === 'Referrals'} />
                            <SourceCard title="Engagement" amount="12,400" growth="+10%" icon={BarChart2} colorClass="text-blue-400" onClick={() => setSelectedSourceStats('Engagement')} isSelected={selectedSourceStats === 'Engagement'} />
                            <SourceCard title="Live" amount="420,500" growth="+15%" icon={Play} colorClass="text-rose-400" onClick={() => setSelectedSourceStats('Live')} isSelected={selectedSourceStats === 'Live'} />
                            <SourceCard title="Shorts" amount="150,200" growth="+5%" icon={Smartphone} colorClass="text-purple-400" onClick={() => setSelectedSourceStats('Shorts')} isSelected={selectedSourceStats === 'Shorts'} />
                            <SourceCard title="Photos" amount="45,200" growth="+3%" icon={Image} colorClass="text-cyan-400" onClick={() => setSelectedSourceStats('Photos')} isSelected={selectedSourceStats === 'Photos'} />
                            <SourceCard title="Comics" amount="38,100" growth="+12%" icon={FileText} colorClass="text-[#fb8a55]" onClick={() => setSelectedSourceStats('Comics')} isSelected={selectedSourceStats === 'Comics'} />
                            <SourceCard title="Collection" amount="45,200" growth="+18%" icon={ShoppingBag} colorClass="text-emerald-400" onClick={() => setSelectedSourceStats('Collection')} isSelected={selectedSourceStats === 'Collection'} />
                            <SourceCard title="Arcade" amount="12,500" growth="+9%" icon={Gamepad2} colorClass="text-indigo-400" onClick={() => setSelectedSourceStats('Arcade')} isSelected={selectedSourceStats === 'Arcade'} />
                        </div>

                        {selectedSourceStats && (
                            <SourceStatsInline sourceName={selectedSourceStats} onViewPerformance={() => setPerformanceSource(selectedSourceStats)} />
                        )}

                        <div className="bg-[#1a1e28] rounded-2xl p-6 md:p-8 space-y-5">
                            <div className="flex flex-wrap justify-between items-center gap-3">
                                <h3 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                                    <Wallet className="text-emerald-400" /> Wallet Actions
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setIsAcquireOpen(true)}
                                    className="text-[10px] font-black uppercase bg-[#fb8a55] hover:bg-[#ffa57a] text-[#14161e] px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                                >
                                    <Plus size={12} /> Buy LSC Credits
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-[#232836] rounded-xl p-4">
                                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Withdraw Amount</label>
                                    <div className="relative">
                                        <input type="number" placeholder="50.00" min={50} max={10000} className="w-full bg-[#151820] rounded-lg py-3 px-4 text-white text-lg font-bold outline-none tabular-nums" />
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">LSC</div>
                                    </div>
                                </div>
                                <div className="flex flex-col justify-between gap-3">
                                    <button type="button" onClick={() => setPayoutMethodLabel(payoutMethodLabel === 'PayPal (Verified)' ? 'Crypto USDT (TRC20)' : 'PayPal (Verified)')} className="w-full bg-[#232836] hover:bg-[#2d3344] text-white font-bold py-3.5 rounded-xl text-xs transition-all flex items-center justify-between px-4 cursor-pointer whitespace-nowrap">
                                        <span className="flex items-center gap-2"><CreditCard size={14} className="text-[#fb8a55]" /> {payoutMethodLabel}</span>
                                        <ChevronRight size={16} className="text-gray-400" />
                                    </button>
                                    <button type="button" onClick={() => switchTab('PROFIT')} className="w-full bg-emerald-500 hover:bg-emerald-400 text-[#14161e] font-black py-3.5 rounded-xl uppercase tracking-[0.18em] text-xs transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap">
                                        <ArrowUpRight size={16} /> Manage Profit Approval
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* --- VAULT TAB --- */}
                {activeTab === 'VAULT' && (
                    <div className="space-y-8 animate-in fade-in duration-300">
                        <VaultDashboard />

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="bg-[#1a1e28] rounded-2xl p-6 md:p-8">
                                <h3 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-3 mb-6">
                                    <Palette className="text-[#fb8a55]" /> Commission Vault
                                </h3>
                                <div className="space-y-4">
                                    {mockDownloads.filter((d) => d.type === 'Commission').map((item) => (
                                        <div key={item.id} className="bg-[#232836] rounded-xl p-4 flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <img src={item.image} className="w-12 h-12 rounded-lg object-cover" alt="" referrerPolicy="no-referrer" />
                                                <div>
                                                    <h4 className="text-sm font-bold text-white">{item.title}</h4>
                                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{item.date} · {item.size}</p>
                                                </div>
                                            </div>
                                            <button type="button" className="p-2 bg-[#151820] rounded-lg text-gray-300 hover:text-[#14161e] hover:bg-[#fb8a55] transition-all cursor-pointer">
                                                <Download size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-[#1a1e28] rounded-2xl p-6 md:p-8">
                                <h3 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-3 mb-6">
                                    <ShoppingBag className="text-blue-400" /> Collection Vault
                                </h3>
                                <div className="space-y-4">
                                    {mockDownloads.filter((d) => d.type === 'Collection').map((item) => (
                                        <div key={item.id} className="bg-[#232836] rounded-xl p-4 flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <img src={item.image} className="w-12 h-12 rounded-lg object-cover" alt="" referrerPolicy="no-referrer" />
                                                <div>
                                                    <h4 className="text-sm font-bold text-white">{item.title}</h4>
                                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{item.date} · {item.size}</p>
                                                </div>
                                            </div>
                                            <button type="button" className="p-2 bg-[#151820] rounded-lg text-gray-300 hover:text-[#14161e] hover:bg-[#fb8a55] transition-all cursor-pointer">
                                                <Download size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="bg-[#1a1e28] rounded-2xl p-6 md:p-8">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                                    <Zap className="text-yellow-400" /> Earn Points
                                </h3>
                                <div className="flex gap-2">
                                    <button type="button" onClick={() => setEarnPage(Math.max(0, earnPage - 1))} disabled={earnPage === 0} className="p-2 bg-[#232836] rounded-lg text-white disabled:opacity-30 cursor-pointer">
                                        <ChevronLeft size={16} />
                                    </button>
                                    <button type="button" onClick={() => setEarnPage(Math.min(totalEarnPages - 1, earnPage + 1))} disabled={earnPage >= totalEarnPages - 1} className="p-2 bg-[#232836] rounded-lg text-white disabled:opacity-30 cursor-pointer">
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {visibleEarnItems.map((item, idx) => (
                                    <EarningCard key={idx} {...item} />
                                ))}
                            </div>
                        </div>

                        <div className="bg-[#1a1e28] rounded-2xl overflow-hidden flex flex-col shadow-2xl">
                            <div className="p-6 border-b border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-[#fb8a55]/15 flex items-center justify-center">
                                        <Activity size={18} className="text-[#fb8a55]" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-black text-white uppercase tracking-tighter">Recent Activity</h3>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Your latest LSC transactions</p>
                                    </div>
                                </div>
                                <div className="flex bg-[#151820] p-1 rounded-xl gap-1">
                                    {['ALL', 'POINTS IN', 'POINTS OUT'].map((f) => (
                                        <button
                                            key={f}
                                            type="button"
                                            onClick={() => setHistoryFilter(f as HistoryFilter)}
                                            className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap cursor-pointer ${historyFilter === f ? 'bg-[#fb8a55] text-[#14161e]' : 'text-gray-400 hover:text-white'}`}
                                        >
                                            {f}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="divide-y divide-white/5 p-2">
                                {mockTransactions.filter((t) => {
                                    if (historyFilter === 'ALL') return true;
                                    if (historyFilter === 'POINTS IN') return t.amount > 0;
                                    return t.amount < 0;
                                }).map((tx) => (
                                    <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-[#232836] rounded-xl transition-all">
                                        <div>
                                            <div className="text-sm font-bold text-white mb-0.5">{tx.source}</div>
                                            <div className="flex items-center gap-2 text-[10px] text-gray-400 font-medium tabular-nums">
                                                <span className={tx.amount > 0 ? 'text-emerald-400' : 'text-rose-400'}>{tx.amount > 0 ? 'Points In' : 'Points Out'}</span>
                                                <span>·</span>
                                                <span>{tx.date}</span>
                                                <span>·</span>
                                                <span className="font-mono">{tx.refId}</span>
                                            </div>
                                        </div>
                                        <div className="text-right tabular-nums">
                                            <div className={`text-sm font-black ${tx.amount > 0 ? 'text-emerald-400' : 'text-white'}`}>
                                                {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString()} LSC
                                            </div>
                                            <div className="text-[9px] font-bold uppercase tracking-wider text-emerald-400 mt-0.5">{tx.status}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* --- AGENDA MISSIONS TAB --- */}
                {activeTab === 'AGENDA' && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="bg-[#1a1e28] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-xl bg-[#fb8a55]/20 text-[#fb8a55] flex items-center justify-center shrink-0">
                                    <ClipboardCheck size={22} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-black uppercase tracking-tight text-white">Creator Agenda Missions</h2>
                                    <p className="text-xs text-gray-400 mt-0.5">
                                        Missions assigned based on platform criteria — complete every requirement to unlock LSC payouts.
                                    </p>
                                </div>
                            </div>
                            <span className="px-3 py-1.5 rounded-lg bg-[#232836] text-xs font-black text-[#fb8a55] tabular-nums self-start sm:self-auto">
                                {missions.filter((m) => !m.claimed).length} Open Missions
                            </span>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {missions.map((mission) => {
                                const metCount = mission.criteria.filter((c) => c.current >= c.target).length;
                                const allMet = metCount === mission.criteria.length;

                                return (
                                    <div key={mission.id} className="bg-[#1a1e28] rounded-2xl p-6 flex flex-col justify-between gap-5">
                                        <div className="space-y-4">
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <span className="text-[10px] font-black uppercase tracking-wider text-[#fb8a55] block">
                                                        {mission.sender}
                                                    </span>
                                                    <h3 className="text-lg font-black text-white leading-snug mt-1">{mission.title}</h3>
                                                </div>
                                                <span className="px-2.5 py-1 rounded-md bg-yellow-500/15 text-yellow-300 text-xs font-black tabular-nums shrink-0">
                                                    +{mission.rewardLsc} LSC
                                                </span>
                                            </div>

                                            <p className="text-xs text-gray-300 leading-relaxed">{mission.summary}</p>

                                            <div className="space-y-2.5">
                                                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-gray-400">
                                                    <span>Provided Criteria</span>
                                                    <span className="tabular-nums text-white">{metCount}/{mission.criteria.length} Met</span>
                                                </div>

                                                {mission.criteria.map((c) => {
                                                    const done = c.current >= c.target;
                                                    const pct = Math.min(100, Math.round((c.current / Math.max(1, c.target)) * 100));
                                                    return (
                                                        <div key={c.id} className="bg-[#232836] rounded-xl p-3 space-y-2">
                                                            <div className="flex items-center justify-between gap-2 text-xs">
                                                                <span className={`font-bold ${done ? 'text-emerald-300' : 'text-gray-200'}`}>
                                                                    {c.label}
                                                                </span>
                                                                <span className="font-mono font-black text-[11px] tabular-nums text-gray-300 shrink-0">
                                                                    {c.current}/{c.target} {c.unit}
                                                                </span>
                                                            </div>
                                                            <div className="h-1.5 w-full rounded-full bg-[#151820] overflow-hidden">
                                                                <div
                                                                    className={`h-full transition-all ${done ? 'bg-emerald-400' : 'bg-[#fb8a55]'}`}
                                                                    style={{ width: `${pct}%` }}
                                                                />
                                                            </div>
                                                            {!done && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleAdvanceCriterion(mission.id, c.id)}
                                                                    className="text-[10px] font-black uppercase tracking-wider text-[#fb8a55] hover:text-white cursor-pointer"
                                                                >
                                                                    Verify & Complete Criterion
                                                                </button>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        <div className="pt-2 space-y-2">
                                            <div className="flex items-center justify-between text-[10px] font-bold text-gray-400">
                                                <span>Deadline</span>
                                                <span>{mission.deadline}</span>
                                            </div>
                                            <button
                                                type="button"
                                                disabled={!allMet || mission.claimed}
                                                onClick={() => handleClaimMission(mission)}
                                                className={`w-full py-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
                                                    mission.claimed
                                                        ? 'bg-emerald-500/20 text-emerald-300 cursor-default'
                                                        : allMet
                                                            ? 'bg-[#fb8a55] hover:bg-[#ffa57a] text-[#14161e] cursor-pointer'
                                                            : 'bg-[#232836] text-gray-500 cursor-not-allowed'
                                                }`}
                                            >
                                                {mission.claimed ? (
                                                    <>
                                                        <CheckCircle2 size={15} /> Reward Claimed
                                                    </>
                                                ) : allMet ? (
                                                    <>
                                                        <Coins size={15} /> Claim +{mission.rewardLsc} LSC
                                                    </>
                                                ) : (
                                                    'Complete Criteria Above'
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* --- PROFIT APPROVAL TAB --- */}
                {activeTab === 'PROFIT' && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="bg-[#1a1e28] rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                                    <ShieldCheck size={24} />
                                </div>
                                <div>
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight text-white">
                                            Creator Profit Approval
                                        </h2>
                                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                                            profitStatus === 'APPROVED'
                                                ? 'bg-emerald-500/20 text-emerald-300'
                                                : profitStatus === 'UNDER_AUDIT'
                                                    ? 'bg-amber-500/20 text-amber-300'
                                                    : 'bg-[#232836] text-[#fb8a55]'
                                        }`}>
                                            {profitStatus === 'APPROVED'
                                                ? 'Approved for Profit (90% Split)'
                                                : profitStatus === 'UNDER_AUDIT'
                                                    ? 'Auditing Requirements...'
                                                    : 'Ready for Submission'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1 max-w-2xl">
                                        Review every required platform benchmark below and submit your channel for official Creator Profit Settlement approval.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                disabled={!allProfitCriteriaMet || profitStatus !== 'ELIGIBLE'}
                                onClick={handleRequestProfitApproval}
                                className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 ${
                                    profitStatus === 'APPROVED'
                                        ? 'bg-emerald-500 text-[#14161e] cursor-default'
                                        : allProfitCriteriaMet
                                            ? 'bg-[#fb8a55] hover:bg-[#ffa57a] text-[#14161e] cursor-pointer'
                                            : 'bg-[#232836] text-gray-500 cursor-not-allowed'
                                }`}
                            >
                                {profitStatus === 'APPROVED'
                                    ? 'Profit Enabled'
                                    : profitStatus === 'UNDER_AUDIT'
                                        ? 'Reviewing...'
                                        : 'Approve Profit Program'}
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {profitCriteria.map((criterion) => (
                                <div key={criterion.id} className="bg-[#1a1e28] rounded-2xl p-5 flex items-start justify-between gap-4">
                                    <div className="space-y-1.5">
                                        <div className="flex items-center gap-2">
                                            <span className={`w-2.5 h-2.5 rounded-full ${criterion.met ? 'bg-emerald-400' : 'bg-[#fb8a55]'}`} />
                                            <h3 className="text-sm font-black text-white uppercase tracking-tight">{criterion.title}</h3>
                                        </div>
                                        <p className="text-xs text-gray-400 leading-relaxed">{criterion.description}</p>
                                        <div className="flex items-center gap-3 pt-1 text-[11px] font-bold tabular-nums">
                                            <span className="text-gray-300">Current: {criterion.currentLabel}</span>
                                            <span className="text-gray-500">·</span>
                                            <span className="text-[#fb8a55]">Target: {criterion.requiredLabel}</span>
                                        </div>
                                    </div>

                                    {criterion.met ? (
                                        <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase shrink-0">
                                            Passed
                                        </span>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => handleCompleteProfitCriterion(criterion.id)}
                                            className="px-3 py-1.5 rounded-lg bg-[#fb8a55] hover:bg-[#ffa57a] text-[#14161e] text-[10px] font-black uppercase tracking-wider shrink-0 cursor-pointer whitespace-nowrap"
                                        >
                                            Confirm
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
