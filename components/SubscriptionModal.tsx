import React, { useState } from 'react';
import { X, Check, Crown, Zap, Star, Loader2 } from 'lucide-react';
import { api } from '../services/api';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  creatorName: string;
  avatarUrl: string;
  basePrice?: string;
}

export const SubscriptionModal = ({ isOpen, onClose, creatorName, avatarUrl, basePrice = "4.99" }: SubscriptionModalProps) => {
  const [selectedTier, setSelectedTier] = useState('1');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  // 6 original tiers defined, first 3 removed as requested ("Remove in subscriptions page the first 3 tiers")
  const tiers = [
    { id: '1', name: 'Spark Tier', duration: '1 Month', price: basePrice, save: '', icon: Star },
    { id: '3', name: 'Flame Tier', duration: '3 Months', price: (parseFloat(basePrice) * 3 * 0.85).toFixed(2), save: '15%', icon: Zap },
    { id: '12', name: 'Inferno Tier', duration: '1 Year', price: (parseFloat(basePrice) * 12 * 0.80).toFixed(2), save: '20%', icon: Crown },
  ];

  const handleSubscribe = async () => {
      setIsProcessing(true);
      try {
          await api.post('/transactions/subscribe', { tier: selectedTier, creator: creatorName });
          setTimeout(() => {
              setIsProcessing(false);
              onClose();
          }, 1500);
      } catch (e) {
          setIsProcessing(false);
      }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-dark-800 border border-dark-700 rounded-[6px] w-full max-w-md overflow-hidden relative shadow-2xl flex flex-col">
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-white p-1.5 hover:bg-white/10 rounded-full transition-colors z-10">
          <X size={18} />
        </button>

        {/* Reduced height header */}
        <div className="p-5 text-center bg-gradient-to-b from-brand-900/20 to-dark-800 border-b border-white/5">
            <div className="w-14 h-14 rounded-[5px] mx-auto mb-2.5 p-0.5 bg-gradient-to-tr from-brand-500 to-yellow-500 shadow-lg">
                <img src={avatarUrl} className="w-full h-full rounded-[5px] object-cover border border-dark-900" alt={creatorName} />
            </div>
            <h2 className="text-xl font-black text-white uppercase tracking-tight mb-0.5">Subscribe to {creatorName}</h2>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Unlock exclusive creator tiers & benefits</p>
        </div>

        {/* Reduced height expansion container with compact spacing */}
        <div className="p-5 space-y-2.5 max-h-[50vh] overflow-y-auto">
            {tiers.map((tier) => (
                <div 
                    key={tier.id}
                    onClick={() => setSelectedTier(tier.id)}
                    className={`relative p-3 rounded-[5px] border cursor-pointer transition-all flex items-center justify-between group ${selectedTier === tier.id ? 'bg-brand-500/15 border-brand-500 shadow-md' : 'bg-dark-900 border-white/5 hover:border-white/20'}`}
                >
                    <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-[4px] flex items-center justify-center ${selectedTier === tier.id ? 'bg-brand-500 text-white' : 'bg-dark-800 text-gray-500 group-hover:text-white'}`}>
                            <tier.icon size={16} fill={selectedTier === tier.id ? "currentColor" : "none"} />
                        </div>
                        <div>
                            <h4 className={`text-xs font-black uppercase tracking-tight ${selectedTier === tier.id ? 'text-white' : 'text-gray-300'}`}>{tier.name}</h4>
                            <p className="text-[10px] font-bold text-gray-400">{tier.duration}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-sm font-black text-white tabular-nums">${tier.price}</div>
                        {tier.save && <div className="text-[8px] font-black text-green-400 bg-green-900/20 px-1.5 py-0.5 rounded-[3px] uppercase">Save {tier.save}</div>}
                    </div>
                    {selectedTier === tier.id && (
                        <div className="absolute top-1/2 -translate-y-1/2 -left-2.5 bg-brand-500 rounded-full p-0.5 border-2 border-dark-800 shadow-md">
                            <Check size={10} className="text-white" strokeWidth={4} />
                        </div>
                    )}
                </div>
            ))}
        </div>

        <div className="p-4 bg-dark-900 border-t border-white/5">
            <button 
                onClick={handleSubscribe}
                disabled={isProcessing}
                className="btn-pride-glow w-full font-black py-3 rounded-[5px] uppercase tracking-[0.15em] text-[11px] flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
                {isProcessing ? <Loader2 size={14} className="animate-spin" /> : <Crown size={14} fill="currentColor" />}
                {isProcessing ? 'Processing...' : 'Confirm Subscription'}
            </button>
            <p className="text-center text-[8px] text-gray-500 font-bold uppercase tracking-widest mt-2.5">Recurring billing • Cancel anytime</p>
        </div>
      </div>
    </div>
  );
};
