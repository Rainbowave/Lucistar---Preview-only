
import React from 'react';
import { Lock, Crown } from 'lucide-react';
import { getShatterAvatar, getShatterImage } from '../utils/shatterMedia';

interface PostCardLockedProps {
    id: number;
    price: string;
    onUnlock: () => void;
}

export const PostCardLocked: React.FC<PostCardLockedProps> = ({ id, price, onUnlock }) => {
    return (
        <div className="mb-8">
            <div className="bg-transparent rounded-[5px] overflow-hidden border border-white/10 hover:border-white/20 transition-all relative group">
                <div className="p-4 flex items-center gap-3 border-b border-white/5">
                    <div className="w-10 h-10 rounded-[5px] bg-white/5 border border-white/10 overflow-hidden">
                        <img src={getShatterAvatar(`locked_${id}`)} referrerPolicy="no-referrer" className="w-full h-full object-cover" alt="User" />
                    </div>
                    <div>
                        <h4 className="font-bold text-white text-sm">Creator {id}</h4>
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Subscribers Only</span>
                    </div>
                </div>
                
                <div className="relative aspect-video bg-black/40 overflow-hidden group">
                    {/* Blurred Content */}
                    <img 
                        src={getShatterImage(`locked_${id}`)} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover blur-xl scale-110 opacity-30" 
                        alt="Locked" 
                    />
                    
                    {/* Lock Overlay */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-6 text-center">
                        <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-[5px] flex items-center justify-center text-white mb-3 border border-white/15 shadow-xl">
                            <Lock size={26} className="text-[#fb8a55]" />
                        </div>
                        <h3 className="text-lg font-bold text-white mb-1.5 uppercase tracking-tight">Exclusive Content</h3>
                        <p className="text-gray-300 text-xs mb-5 max-w-xs font-normal">This post is available for subscribers or by one-time unlock.</p>
                        
                        <button 
                            onClick={onUnlock}
                            className="bg-white hover:bg-[#fb8a55] text-black hover:text-white font-bold py-2.5 px-6 rounded-[5px] text-xs uppercase tracking-wider shadow-lg flex items-center gap-2 transition-all active:scale-95"
                        >
                            <Crown size={15} /> Unlock for {price}
                        </button>
                    </div>
                </div>
                
                <div className="p-3 bg-white/[0.02] border-t border-white/5 text-center">
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Premium Access Required</p>
                </div>
            </div>
        </div>
    );
};
