import React, { useState, useEffect } from 'react';
import { Loader2, Star, Heart, Gamepad2, User, Settings, Plus, Coins, Compass, Smile, Users } from 'lucide-react';
import { SHATTER_IMAGES, getShatterImage } from '../../utils/shatterMedia';
import { RandomCamArcadeDrawer } from './RandomCamArcadeDrawer';
import { api } from '../../services/api';
import { useCategoryReviewStats } from '../../services/reviewRatingService';

interface RandomCamVideoProps {
  isSearching: boolean;
  isConnected: boolean;
  partner: any;
  onStartSearch: () => void;
  onStop: () => void;
  onNext: () => void;
  showPreferences: boolean;
  onShowPreferences: () => void;
}

export const RandomCamVideo: React.FC<RandomCamVideoProps> = ({
  isSearching,
  isConnected,
  partner,
  onStartSearch,
  onStop,
  onNext,
  showPreferences
}) => {
  const [prefs, setPrefs] = useState({ Gender: 'Any', Orientation: 'Any', Mood: 'Any' });
  const [isChatSticky, setIsChatSticky] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [tipNotice, setTipNotice] = useState<string | null>(null);
  const [isArcadeOpen, setIsArcadeOpen] = useState(false);
  const [showNextReviewPrompt, setShowNextReviewPrompt] = useState(false);
  const [pendingStars, setPendingStars] = useState(5);
  const { randomCamRating, submitReview } = useCategoryReviewStats();

  useEffect(() => {
    const saved = localStorage.getItem('cam-prefs');
    if (saved) setPrefs(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (!isConnected) {
      setShowNextReviewPrompt(false);
    }
  }, [isConnected, partner?.id]);

  const updatePref = (key: string, val: string) => {
    const newPrefs = { ...prefs, [key]: val };
    setPrefs(newPrefs);
    localStorage.setItem('cam-prefs', JSON.stringify(newPrefs));
  };

  const handleQuickTip = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await api.post('/wallet/update', { delta: -25 });
    setTipNotice('Sent 25 LSC Tip!');
    setTimeout(() => setTipNotice(null), 2200);
  };

  const handleConfirmNextWithReview = (stars?: number) => {
    if (typeof stars === 'number') {
      submitReview('randomCam', stars);
    }
    setShowNextReviewPrompt(false);
    setIsArcadeOpen(false);
    setPendingStars(5);
    onNext();
  };

  return (
    <div className="w-full h-full relative overflow-hidden bg-[#151820]" onClick={() => isChatSticky && setIsChatSticky(false)}>
      {/* Random Cam Arcade Play Window (opens on joystick click, hides partner info card while open) */}
      <RandomCamArcadeDrawer
        isOpen={isArcadeOpen}
        onClose={() => setIsArcadeOpen(false)}
        isConnected={isConnected}
        partnerName={partner?.username}
      />

      {/* Partner Video */}
      <div className="w-full h-full bg-[#151820] flex items-center justify-center">
        {showPreferences ? (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#151820]/85 backdrop-blur-md overflow-hidden">
            <div className="absolute inset-0 opacity-10 pointer-events-none bg-pattern"></div>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-[500px] h-[500px] bg-[#fb8a55]/15 rounded-full blur-[120px] animate-pulse"></div>
            </div>

            <div className="text-center p-6 md:p-8 bg-[#1a1e28] rounded-[10px] shadow-[0_25px_80px_rgba(0,0,0,0.45)] max-w-md w-full mx-4 relative z-10 overflow-auto max-h-[85vh] no-scrollbar" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-center mb-3">
                    <div className="flex items-center gap-2 px-2.5 py-1 bg-emerald-500/15 rounded-[5px]">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400 tabular-nums">12.4k Real Users Online</span>
                    </div>
                </div>
                <h2 className="text-2xl font-black mb-1 uppercase tracking-tighter text-white">Discovery Settings</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-6">Refine your matching criteria</p>
                
                <div className="mb-6 text-left flex flex-col gap-4">
                    {[
                        { label: 'Gender', icon: <Users size={11} />, options: ['Male', 'Female', 'Any'] },
                        { label: 'Orientation', icon: <Compass size={11} />, options: ['Straight', 'LGBTQ+', 'Any'] },
                        { label: 'Mood', icon: <Smile size={11} />, options: ['Chill', 'Wild', 'Any'] }
                    ].map((item) => (
                        <div key={item.label}>
                          <div className="flex items-center gap-2 mb-2">
                             <div className="p-1 bg-[#fb8a55]/20 text-[#fb8a55] rounded-md">{item.icon}</div>
                             <label className="text-[9px] text-[#fb8a55] font-black uppercase tracking-widest">{item.label}</label>
                          </div>
                          <div className="grid grid-cols-3 gap-1.5">
                             {item.options.map((opt) => (
                                 <button 
                                    key={opt} 
                                    type="button"
                                    onClick={() => updatePref(item.label, opt)}
                                    className={`relative py-2.5 rounded-[5px] text-[10px] font-black transition-all cursor-pointer whitespace-nowrap ${prefs[item.label as keyof typeof prefs] === opt ? 'bg-[#fb8a55] text-[#14161e] shadow-lg' : 'bg-[#232836] text-gray-300 hover:text-white'}`}
                                >
                                    {opt}
                                </button>
                             ))}
                          </div>
                      </div>
                    ))}
                </div>

                <div className="space-y-3">
                    <button 
                        type="button"
                        onClick={onStartSearch} 
                        className="group relative px-8 py-4 w-full bg-[#fb8a55] hover:bg-[#ffa57a] text-[#14161e] font-black uppercase tracking-widest rounded-[6px] shadow-lg transition-all overflow-hidden cursor-pointer whitespace-nowrap"
                    >
                        <span className="relative flex items-center justify-center gap-2 text-[11px]">
                            Launch Cam <Plus size={16} />
                        </span>
                    </button>
                    
                    <div className="bg-[#232836] p-3 rounded-[6px] transition-all">
                        <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[9px] font-black text-[#fb8a55] uppercase tracking-widest">Nitro Benefits</span>
                            <div className="px-1.5 py-0.5 bg-[#fb8a55] text-[#14161e] text-[7px] font-black uppercase rounded">Plus</div>
                        </div>
                        <p className="text-[9px] text-gray-400 font-bold leading-tight mb-2">Priority Matching · HD Quality · No Ads</p>
                        <a href="#/subscriptions" className="text-[9px] font-black text-white uppercase tracking-widest flex items-center justify-center gap-1 hover:text-[#fb8a55] transition-colors">
                            Level Up <Star size={10} className="fill-[#fb8a55] text-[#fb8a55]" />
                        </a>
                    </div>
                </div>
            </div>
          </div>
        ) : isSearching ? (
          <div className="absolute inset-0 z-10 flex items-center justify-center">
            <img src={SHATTER_IMAGES.studio} referrerPolicy="no-referrer" className="w-full h-full object-cover blur-3xl opacity-50" alt="" />
            <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 size={48} className="animate-spin text-[#fb8a55]" />
            </div>
          </div>
        ) : isConnected && partner ? (
            <div className="w-full h-full relative overflow-hidden group">
              <img 
                src={getShatterImage(partner.id)} 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover sm:object-contain bg-[#151820] transition-all duration-700" 
                alt="Partner stream"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
        ) : null}
      </div>

      {/* Top-Right Self Cam View */}
      <div className="absolute top-4 right-4 z-[110] pointer-events-none">
        <div className="w-44 sm:w-48 bg-[#1a1e28] rounded-[8px] overflow-hidden group shadow-2xl pointer-events-auto" onClick={(e) => e.stopPropagation()}>
          <div className="relative h-28 sm:h-32">
            <img src={SHATTER_IMAGES.portrait} referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity" alt="Self cam" />
            <div className="absolute top-2 right-2 flex gap-1">
              <button type="button" className="p-1.5 bg-[#151820]/80 rounded-[4px] hover:bg-[#fb8a55] hover:text-[#14161e] text-white transition-colors cursor-pointer"><Settings size={12}/></button>
            </div>
          </div>
          <div className="p-2.5 bg-[#232836] flex items-center justify-between">
              <div className="text-[10px] font-black uppercase tracking-tighter flex items-center gap-1 text-white"><User size={10} className="text-[#fb8a55]"/> You</div>
              <div className="text-[10px] font-black text-pink-400 uppercase tabular-nums flex items-center gap-1">
                <span>{randomCamRating}</span>
                <Heart size={10} fill="currentColor" className="text-pink-400" />
              </div>
          </div>
        </div>
      </div>

      {/* Bottom-Left Partner Info Card (hidden while Arcade window is open) */}
      {isConnected && partner && !isArcadeOpen && (
        <div className="absolute bottom-4 left-4 z-[110] pointer-events-auto" onClick={(e) => e.stopPropagation()}>
          {showNextReviewPrompt ? (
            <div className="bg-[#1a1e28] p-5 rounded-[8px] w-[360px] max-w-[calc(100vw-2rem)] text-white shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
              <div>
                <h4 className="text-sm font-black uppercase tracking-wider text-white">
                  Rate Session with {partner.username}
                </h4>
                <p className="text-xs text-gray-400 mt-0.5">
                  Select 1 to 5 stars to update their Random Cam heart score before moving on.
                </p>
              </div>

              <div className="flex items-center justify-center gap-2 py-2 bg-[#232836] rounded-[6px]">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setPendingStars(star)}
                    className="p-1.5 cursor-pointer transition-transform hover:scale-110"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      size={24}
                      className={star <= pendingStars ? 'text-yellow-400' : 'text-gray-600'}
                      fill={star <= pendingStars ? 'currentColor' : 'none'}
                    />
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleConfirmNextWithReview()}
                  className="px-4 py-2.5 bg-[#232836] hover:bg-[#2d3344] text-gray-300 rounded-[5px] font-black text-xs uppercase cursor-pointer whitespace-nowrap"
                >
                  Skip
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmNextWithReview(pendingStars)}
                  className="flex-1 py-2.5 bg-[#fb8a55] hover:bg-[#ffa57a] text-[#14161e] rounded-[5px] font-black text-xs uppercase cursor-pointer whitespace-nowrap"
                >
                  Submit {pendingStars} ★ &amp; Next
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-[#1a1e28] p-5 rounded-[8px] w-[420px] max-w-[calc(100vw-2rem)] text-white shadow-2xl">
              <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                      <img src={partner.avatar} referrerPolicy="no-referrer" alt={partner.username} className="w-14 h-14 object-cover rounded-[6px] mb-1"/>
                      <span className="text-xs text-pink-400 font-bold flex items-center gap-1 tabular-nums">
                        {randomCamRating} <Heart size={11} className="fill-pink-400 text-pink-400" />
                      </span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-2">
                          <div className="flex items-center gap-2 min-w-0">
                              <span className="font-bold text-lg truncate">{partner.username}</span>
                              <button type="button" className="p-1 rounded bg-[#232836] text-gray-300 hover:text-[#fb8a55] transition-colors cursor-pointer shrink-0" title="Add Friend">
                                  <Plus size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setIsArcadeOpen(true)}
                                className="p-1.5 rounded bg-[#232836] text-[#fb8a55] hover:bg-[#fb8a55] hover:text-[#14161e] transition-colors cursor-pointer shrink-0"
                                title="Play Arcade"
                                aria-label="Open Arcade Window"
                              >
                                <Gamepad2 size={15} />
                              </button>
                          </div>
                      </div>
                      
                      <div className="text-xs text-gray-300 mb-2 leading-relaxed">{partner.description || 'User loves meeting new people and sharing stories.'}</div>
                  </div>
              </div>
              
              <div className="flex gap-2 mt-4 pt-3 border-t border-white/10">
                  <button type="button" onClick={() => { setIsArcadeOpen(false); onStop(); }} className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-[5px] font-black text-xs uppercase cursor-pointer whitespace-nowrap">Stop</button>
                  <button type="button" onClick={() => setShowNextReviewPrompt(true)} className="flex-1 py-2.5 bg-[#fb8a55] hover:bg-[#ffa57a] text-[#14161e] rounded-[5px] font-black text-xs uppercase cursor-pointer whitespace-nowrap">Next</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bottom Right Message Bar */}
      {isConnected && partner && (
        <div id="message-bar-container" className="absolute bottom-4 right-4 z-[100] w-[380px] max-w-[calc(100vw-2rem)] group" onClick={(e) => { e.stopPropagation(); setIsChatSticky(!isChatSticky); }}>
            {tipNotice && (
              <div className="mb-2 px-3 py-1.5 rounded-[5px] bg-emerald-500/20 text-emerald-300 text-xs font-bold text-right">
                {tipNotice}
              </div>
            )}
            <div className="bg-[#1a1e28] p-3 rounded-[8px] shadow-2xl relative">
              <div className="relative flex items-center gap-2">
                  <div className="relative flex-1">
                    <input 
                      id="message-input"
                      type="text" 
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Type a message..." 
                      className="w-full bg-[#232836] text-sm pl-4 pr-20 py-2.5 rounded-[5px] text-white outline-none transition-all placeholder:text-gray-400"
                      onClick={(e) => { e.stopPropagation(); setIsChatSticky(true); }}
                    />
                    <button 
                      id="send-message-button"
                      type="button"
                      className={`absolute right-1 top-1 bottom-1 px-4 rounded-[4px] font-black text-[10px] uppercase tracking-wider transition-all duration-300 cursor-pointer whitespace-nowrap ${messageText.trim() ? 'bg-[#fb8a55] text-[#14161e]' : 'bg-[#151820] text-gray-400 cursor-not-allowed'}`}
                      onClick={(e) => { e.stopPropagation(); if(messageText.trim()) setMessageText(''); }}
                    >
                      Send
                    </button>
                  </div>
                  <button 
                    type="button"
                    className="p-2.5 bg-[#fb8a55]/15 hover:bg-[#fb8a55] text-[#fb8a55] hover:text-[#14161e] rounded-[5px] transition-all cursor-pointer"
                    title="Send 25 LSC Tip"
                    onClick={handleQuickTip}
                  >
                    <Coins size={18} />
                  </button>
              </div>
            </div>
            
            <div 
              id="message-history-popup"
              className={`absolute bottom-[calc(100%+12px)] right-0 w-full bg-[#1a1e28] p-5 rounded-[8px] transition-all duration-500 z-[101] shadow-2xl ${isChatSticky ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-4 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0'}`}
              onClick={(e) => { e.stopPropagation(); setIsChatSticky(true); }}
            >
                 <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/10">
                     <h4 className="text-xs font-black uppercase tracking-widest text-[#fb8a55]">Live Chat</h4>
                 </div>
                 <div className="text-[12px] text-gray-200 space-y-3 max-h-60 overflow-y-auto no-scrollbar pr-1">
                     <div className="bg-[#232836] p-3.5 rounded-[8px]">
                        <span className="text-[10px] font-black text-[#fb8a55] block mb-1 uppercase tracking-wider">Partner</span>
                        Hey! I'm glad we connected. Ready to play in the Arcade?
                     </div>
                     <div className="bg-[#fb8a55] text-[#14161e] p-3.5 rounded-[8px]">
                        <span className="text-[10px] font-black block mb-1 uppercase tracking-wider opacity-75">You</span>
                        Thanks! Running some Cosmic Dice right now.
                     </div>
                 </div>
            </div>
        </div>
      )}
    </div>
  );
};
