import React, { useState } from 'react';
import { Camera } from 'lucide-react';
import { RandomCamVideo } from '../components/random-cam/RandomCamVideo';
import { getShatterAvatar } from '../utils/shatterMedia';

export default function RandomCam() {
  const [isSearching, setIsSearching] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [partner, setPartner] = useState<any>(null);
  const [showPreferences, setShowPreferences] = useState(true);

  const handleStartSearch = () => {
    setShowPreferences(false);
    setIsSearching(true);
    setIsConnected(false);
    setPartner(null);
    setTimeout(() => {
      setIsSearching(false);
      setIsConnected(true);
      setPartner({
        id: 'user_123',
        username: 'Partner',
        avatar: getShatterAvatar('randomcam_123'),
        rating: 4.9,
        description: 'Enjoys exploring neon art, live digital music sets, and arcade bot tournaments.',
      });
    }, 1800);
  };

  const handleNext = () => handleStartSearch();
  const handleStop = () => {
    setIsConnected(false);
    setShowPreferences(true);
  };

  const isLiveFullscreen = !showPreferences;

  return (
    <div className="w-full h-[calc(100vh-76px)] overflow-hidden bg-[#151820] flex flex-col">
      {/* Header Bar (shown only during discovery setup before live cam starts) */}
      {!isLiveFullscreen && (
        <div className="px-6 py-4 bg-[#1a1e28] flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[6px] bg-[#fb8a55] text-[#14161e] flex items-center justify-center shrink-0">
              <Camera size={20} />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">
                Random Cam
              </h1>
              <p className="text-xs text-gray-400 mt-0.5">
                Connect globally in live video sessions and play Arcade games on demand.
              </p>
            </div>
          </div>

          <div className="px-3 py-2 rounded-[6px] bg-[#232836] text-emerald-300 text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 tabular-nums">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>12.4K Online</span>
          </div>
        </div>
      )}

      <div className="flex-1 w-full min-h-0 relative bg-[#151820]">
        <RandomCamVideo
          isSearching={isSearching}
          isConnected={isConnected}
          partner={partner}
          onStartSearch={handleStartSearch}
          onStop={handleStop}
          onNext={handleNext}
          showPreferences={showPreferences}
          onShowPreferences={() => setShowPreferences(true)}
        />
      </div>
    </div>
  );
}
