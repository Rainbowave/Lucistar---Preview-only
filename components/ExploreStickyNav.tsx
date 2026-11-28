
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Zap, Image as ImageIcon, Video, BookOpen, Palette, 
  ShoppingBag, FileText, Camera as CameraIcon, Gamepad2, Sparkles 
} from 'lucide-react';

export const EXPLORE_SECTIONS = [
  { label: 'Feed', path: '/home', icon: Zap },
  { label: 'Photos', path: '/photos', icon: ImageIcon },
  { label: 'Videos', path: '/videos', icon: Video },
  { label: 'Comics', path: '/comics', icon: BookOpen },
  { label: 'Commission', path: '/commissions', icon: Palette },
  { label: 'Collection', path: '/collection', icon: ShoppingBag },
  { label: 'LuciStyle', path: '/lucistyle', icon: Sparkles },
  { label: 'Knowledge', path: '/knowledge-book', icon: FileText },
  { label: 'Live', path: '/live', icon: CameraIcon },
  { label: 'Arcade', path: '/arcade', icon: Gamepad2 }
];

export const ExploreStickyNav: React.FC = () => {
    const location = useLocation();
    
    return (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {EXPLORE_SECTIONS.map((section) => {
                const isActive = location.pathname === section.path || (section.path === '/home' && (location.pathname === '/' || location.pathname === '/home'));
                const SectionIcon = section.icon;
                return (
                    <Link
                        key={section.path}
                        to={section.path}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                            isActive 
                                ? 'bg-[#fb8a55] text-[#14161e] shadow-lg shadow-[#fb8a55]/20' 
                                : 'bg-[#212531] text-gray-300 hover:bg-[#2a2f3e] hover:text-white'
                        }`}
                    >
                        <SectionIcon size={12} />
                        {section.label}
                    </Link>
                );
            })}
        </div>
    );
};

export const StickyContainer: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => {
    return (
        <div className={`sticky top-0 z-40 pt-0 pb-4 w-full origin-top overflow-visible ${className}`}>
            <div className="w-full bg-[#181b23]/95 backdrop-blur-xl p-4 md:px-6 shadow-2xl flex flex-col gap-4 relative overflow-visible group">
                {children}
            </div>
        </div>
    );
};
