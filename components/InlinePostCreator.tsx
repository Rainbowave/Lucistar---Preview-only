import React, { useState, useRef } from 'react';
import {
    Image as ImageIcon, Video, BookOpen,
    BarChart2, Smile, Send, Loader2,
    Film, Grid, Layout, Heart, ChevronDown, Ticket, CheckCircle2, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { api } from '../services/api';
import { PostType } from './CreatePostModal';

interface InlinePostCreatorProps {
    userAvatar: string;
    userId: string;
    onPostCreated: () => void;
}

const POST_TYPES = [
    { id: 'POST', label: 'Post', icon: Layout },
    { id: 'PHOTO', label: 'Photo', icon: ImageIcon },
    { id: 'VIDEO', label: 'Video', icon: Video },
    { id: 'SHORT', label: 'Short', icon: Film },
    { id: 'COMIC', label: 'Comic', icon: Grid },
    { id: 'COLLECTION', label: 'Collection', icon: BookOpen },
    { id: 'POLL', label: 'Poll', icon: BarChart2 },
    { id: 'TICKET', label: 'Ticket', icon: Ticket },
    { id: 'INTIMACY', label: 'Intimacy', icon: Heart },
];

const CIRCLES = ['Neon Nights', 'Creators Hub', 'VIP Lounge', 'Close Friends'];

export const InlinePostCreator: React.FC<InlinePostCreatorProps> = ({ userAvatar, userId, onPostCreated }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [postType, setPostType] = useState<string>('POST');
    const [intimacyCircle, setIntimacyCircle] = useState<string>(CIRCLES[0]);
    const [content, setContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [processingStage, setProcessingStage] = useState<number>(0);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handleInput = () => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
        }
    };

    const handleSubmit = async () => {
        if (!content.trim()) return;

        setIsSubmitting(true);
        setProcessingStage(1);
        try {
            await new Promise((r) => setTimeout(r, 320));
            setProcessingStage(2);
            const resolvedType = (postType === 'INTIMACY' ? 'PHOTO' : postType === 'TICKET' ? 'POLL' : postType) as PostType;
            await api.post('/posts', {
                userId,
                type: resolvedType,
                content,
                title: content.substring(0, 50) + (content.length > 50 ? '...' : ''),
                timestamp: Date.now(),
                privacy: postType === 'INTIMACY' ? 'subscribers' : 'public',
                circleId: postType === 'INTIMACY' ? intimacyCircle : undefined,
                isAdult: postType === 'INTIMACY'
            });
            setProcessingStage(3);
            await new Promise((r) => setTimeout(r, 260));

            setContent('');
            setIsExpanded(false);
            if (textareaRef.current) textareaRef.current.style.height = 'auto';
            onPostCreated();
        } catch (error) {
            console.error('Failed to create post:', error);
        } finally {
            setIsSubmitting(false);
            setProcessingStage(0);
        }
    };

    const activeTypeObj = POST_TYPES.find((t) => t.id === postType) || POST_TYPES[0];
    const isIntimacy = postType === 'INTIMACY';

    return (
        <div className="mb-8 bg-[#17191d] border border-white/10 rounded-[6px] shadow-xl overflow-hidden transition-all duration-300 relative group">
            {/* Top accent hairline */}
            <div className="h-[2px] w-full bg-gradient-to-r from-[#fb8a55] via-amber-400/70 to-transparent" />

            <div className="p-4 flex items-start gap-4">
                <img
                    src={userAvatar}
                    alt="User"
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-[5px] object-cover border border-white/15 shrink-0 mt-1"
                />

                <div className="flex-1 flex flex-col min-w-0">
                    {/* Drop Menu Selector including Intimacy */}
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                        <div className="relative">
                            <select
                                aria-label="Content Format"
                                value={postType}
                                onChange={(e) => {
                                    setPostType(e.target.value);
                                    setIsExpanded(true);
                                }}
                                className="bg-[#21232a] border border-white/15 focus:border-[#fb8a55] rounded-[4px] pl-3 pr-7 py-1.5 text-[11px] font-black uppercase tracking-wider text-white outline-none appearance-none cursor-pointer"
                            >
                                {POST_TYPES.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.label}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#fb8a55] pointer-events-none" />
                        </div>

                        {isIntimacy && (
                            <div className="relative">
                                <select
                                    aria-label="Intimacy Circle"
                                    value={intimacyCircle}
                                    onChange={(e) => setIntimacyCircle(e.target.value)}
                                    className="bg-[#21232a] border border-pink-500/40 focus:border-pink-400 rounded-[4px] pl-2.5 pr-7 py-1.5 text-[11px] font-bold text-pink-200 outline-none appearance-none cursor-pointer"
                                >
                                    {CIRCLES.map((c) => (
                                        <option key={c} value={c}>
                                            Circle: {c}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-pink-300 pointer-events-none" />
                            </div>
                        )}
                    </div>

                    <textarea
                        ref={textareaRef}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        onInput={handleInput}
                        onFocus={() => setIsExpanded(true)}
                        placeholder={
                            isIntimacy
                                ? `Share privately in ${intimacyCircle}...`
                                : `What's on your mind? Create a ${activeTypeObj.label.toLowerCase()}...`
                        }
                        className="w-full bg-transparent text-white placeholder-gray-500 resize-none outline-none text-base min-h-[44px] py-1.5"
                        rows={1}
                    />

                    {/* Refreshed Post Processing Pipeline Bar */}
                    {isSubmitting && (
                        <div className="mt-2 p-3 rounded-[5px] bg-[#21232a] border border-[#fb8a55]/40 space-y-2 animate-in fade-in duration-200">
                            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider">
                                <span className="text-[#fb8a55] flex items-center gap-1.5">
                                    <Sparkles size={12} className="animate-pulse" />
                                    {processingStage === 1
                                        ? 'Preparing Post Payload...'
                                        : processingStage === 2
                                        ? 'Verifying Audience & Tags...'
                                        : 'Broadcast Complete'}
                                </span>
                                <span className="font-mono text-gray-300 tabular-nums">
                                    {processingStage === 1 ? '35%' : processingStage === 2 ? '75%' : '100%'}
                                </span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-[#121316] overflow-hidden">
                                <div
                                    className="h-full bg-[#fb8a55] transition-all duration-300"
                                    style={{ width: processingStage === 1 ? '35%' : processingStage === 2 ? '75%' : '100%' }}
                                />
                            </div>
                        </div>
                    )}

                    <AnimatePresence>
                        {isExpanded && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="flex flex-col pt-3.5 mt-2 border-t border-white/10 overflow-hidden"
                            >
                                {postType === 'PHOTO' && (
                                    <div className="mb-3 p-4 border border-dashed border-white/20 rounded-[5px] flex flex-col items-center justify-center text-gray-400 hover:text-white hover:border-[#fb8a55] transition-colors cursor-pointer bg-[#21232a]/60">
                                        <ImageIcon size={22} className="mb-1.5 text-[#fb8a55]" />
                                        <span className="text-[10px] font-bold uppercase tracking-widest">Click to upload photo</span>
                                    </div>
                                )}
                                {postType === 'VIDEO' && (
                                    <div className="mb-3 p-4 border border-dashed border-white/20 rounded-[5px] flex flex-col items-center justify-center text-gray-400 hover:text-white hover:border-[#fb8a55] transition-colors cursor-pointer bg-[#21232a]/60">
                                        <Video size={22} className="mb-1.5 text-[#fb8a55]" />
                                        <span className="text-[10px] font-bold uppercase tracking-widest">Click to upload video</span>
                                    </div>
                                )}
                                {postType === 'POLL' && (
                                    <div className="mb-3 space-y-2">
                                        <input type="text" placeholder="Option 1" className="w-full bg-[#21232a] border border-white/10 rounded-[4px] px-3 py-2 text-xs text-white focus:border-[#fb8a55] outline-none" />
                                        <input type="text" placeholder="Option 2" className="w-full bg-[#21232a] border border-white/10 rounded-[4px] px-3 py-2 text-xs text-white focus:border-[#fb8a55] outline-none" />
                                    </div>
                                )}

                                <div className="flex items-center justify-between mt-1 gap-3">
                                    <div className="flex items-center gap-1">
                                        <button type="button" onClick={() => setPostType('PHOTO')} className="p-2 text-gray-400 hover:text-[#fb8a55] hover:bg-[#fb8a55]/10 rounded-[4px] transition-colors">
                                            <ImageIcon size={18} />
                                        </button>
                                        <button type="button" onClick={() => setPostType('VIDEO')} className="p-2 text-gray-400 hover:text-[#fb8a55] hover:bg-[#fb8a55]/10 rounded-[4px] transition-colors">
                                            <Video size={18} />
                                        </button>
                                        <button type="button" onClick={() => setPostType('POLL')} className="p-2 text-gray-400 hover:text-[#fb8a55] hover:bg-[#fb8a55]/10 rounded-[4px] transition-colors">
                                            <BarChart2 size={18} />
                                        </button>
                                        <button type="button" onClick={() => setPostType('INTIMACY')} className="p-2 text-gray-400 hover:text-pink-400 hover:bg-pink-500/10 rounded-[4px] transition-colors" title="Intimacy Mode">
                                            <Smile size={18} />
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-2.5">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsExpanded(false);
                                                setContent('');
                                                if (textareaRef.current) textareaRef.current.style.height = 'auto';
                                            }}
                                            className="text-xs font-bold text-gray-400 hover:text-white px-3 py-1.5 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleSubmit}
                                            disabled={!content.trim() || isSubmitting}
                                            className="flex items-center gap-2 bg-[#fb8a55] hover:bg-[#ffa57a] disabled:opacity-50 text-black px-4 py-2 rounded-[5px] text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
                                        >
                                            {isSubmitting ? <Loader2 size={15} className="animate-spin" /> : processingStage === 3 ? <CheckCircle2 size={15} /> : <Send size={14} />}
                                            <span>Start Post Publishing</span>
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};
