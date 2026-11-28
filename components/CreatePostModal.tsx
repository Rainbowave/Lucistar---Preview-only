
import React, { useState, useRef, useEffect } from 'react';
import { 
    X, UploadCloud, Image as ImageIcon, Video, BookOpen, 
    BarChart2, PlusCircle,
    Target, Loader2, Sparkles,
    MapPin, Hash, Trash2, Send, Lock,
    FileText, Smartphone, Film, Grid, Layout, Plus, Heart,
    Archive, Save, ChevronLeft, ChevronRight, Layers, Clock, List, ChevronDown, Ticket, Users, Vote, CircleDot, CheckCircle2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { uploadService } from '../services/uploadService';
import { analyzeImageForTags } from '../services/geminiService';
import { db } from '../services/db'; 
import { UserRole } from '../types';

// Updated Post Types
export type PostType = 'POST' | 'PHOTO' | 'VIDEO' | 'SHORT' | 'COMIC' | 'COLLECTION' | 'POLL' | 'PRODUCT' | 'RESOURCE';

export type TicketVariant = 'standard' | 'ticket_pool' | 'pointer_ticket';
export type PointerSelectionMode = 'single' | 'per_section' | 'multiple';

interface CreatePostModalProps {
    isOpen: boolean;
    onClose: () => void;
    userAvatar: string;
    userId: string;
    isPremium?: boolean;
    contentPreference?: string;
    initialType?: PostType;
    initialTicketType?: TicketVariant;
    initialCircleId?: string;
    initialTags?: string[];
    initialMediaUrl?: string;
    context?: 'general' | 'intimacy';
    onSuccess?: () => void;
    variant?: 'modal' | 'inline' | 'page';
    userRole?: UserRole; 
}

interface UploadFile {
    id: string;
    file: File | null;
    preview: string;
    progress: number;
    status: 'pending' | 'uploading' | 'completed' | 'error';
    url?: string;
    tags: string[]; // Per-file tags
    title?: string; // Optional per-file title
}

interface ImageMarker {
    id: string;
    x: number;
    y: number;
    label: string;
    sectionId: string;
}

interface PointerSectionItem {
    id: string;
    title: string;
    selectionMode: 'single' | 'multiple';
}

interface PollOptionItem {
    id: string;
    text: string;
    logo?: string;
}

interface CurriculumItem {
    id: string;
    title: string;
    type: 'head' | 'sub';
    duration: string;
}

export const CreatePostModal: React.FC<CreatePostModalProps> = ({ 
    isOpen, 
    onClose, 
    userAvatar, 
    userId, 
    initialType,
    initialTicketType,
    initialCircleId,
    initialTags,
    initialMediaUrl,
    context = 'general',
    onSuccess,
    userRole = 'user' 
}) => {
    const [publishMode, setPublishMode] = useState<'general' | 'intimacy'>(context);
    const [postType, setPostType] = useState<PostType>(initialType || 'POST');
    const [files, setFiles] = useState<UploadFile[]>([]);
    const [activeFileIndex, setActiveFileIndex] = useState(0);
    
    // Metadata (Global)
    const [caption, setCaption] = useState(''); 
    const [category, setCategory] = useState('Photography');
    
    // Intimacy Circle Selection
    const [selectedCircle, setSelectedCircle] = useState('');
    
    // Tag Input State
    const [tagInput, setTagInput] = useState('');
    const [postTags, setPostTags] = useState<string[]>([]);
    
    // Curriculum State (For Knowledge Book)
    const [curriculum, setCurriculum] = useState<CurriculumItem[]>([]);
    const [newLessonTitle, setNewLessonTitle] = useState('');
    const [newLessonType, setNewLessonType] = useState<'head' | 'sub'>('sub');
    const [newLessonDuration, setNewLessonDuration] = useState('');

    // Monetization & Access
    const [privacy, setPrivacy] = useState<'public' | 'subscribers' | 'unlock'>('public');
    const [price, setPrice] = useState(''); 
    
    // Ticket/Poll State
    const [showTicketConfig, setShowTicketConfig] = useState(false);
    const [ticketType, setTicketType] = useState<TicketVariant>('ticket_pool');
    const [ticketMode, setTicketMode] = useState<'text' | 'media' | 'interactive'>('text');
    const [ticketQuestion, setTicketQuestion] = useState('');
    const [ticketPrice, setTicketPrice] = useState('10');
    const [ticketOptions, setTicketOptions] = useState<PollOptionItem[]>([
        { id: '1', text: '' },
        { id: '2', text: '' }
    ]);

    // Pointer Ticket State (Organized Head Sections + Image Pointer Pins + Single/Multiple Selection)
    const [pointerSelectionMode, setPointerSelectionMode] = useState<PointerSelectionMode>('per_section');
    const [pointerSections, setPointerSections] = useState<PointerSectionItem[]>([
        { id: 'sec_1', title: 'Ducks eat', selectionMode: 'single' },
        { id: 'sec_2', title: 'Ducks like to wear', selectionMode: 'multiple' }
    ]);
    const [activePointerSectionId, setActivePointerSectionId] = useState<string>('sec_1');
    const [repinMarkerId, setRepinMarkerId] = useState<string | null>(null);
    const [pointerImagePreview, setPointerImagePreview] = useState<string>('');
    const [markers, setMarkers] = useState<ImageMarker[]>([
        { id: 'pt_1', x: 28, y: 46, label: 'Point 1', sectionId: 'sec_1' },
        { id: 'pt_2', x: 42, y: 62, label: 'Point 2', sectionId: 'sec_1' },
        { id: 'pt_3', x: 64, y: 34, label: 'Point 1', sectionId: 'sec_2' },
        { id: 'pt_4', x: 76, y: 54, label: 'Point 2', sectionId: 'sec_2' }
    ]);

    const [isUploading, setIsUploading] = useState(false);
    const [isPublishing, setIsPublishing] = useState(false);
    const [processingStage, setProcessingStage] = useState<0 | 1 | 2 | 3 | 4>(0);
    const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
    const [isGeneratingAi, setIsGeneratingAi] = useState(false);
    const [draftCount, setDraftCount] = useState(3);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const pointerImageInputRef = useRef<HTMLInputElement>(null);

    const canMonetize = userRole !== 'user'; 

    const CONTENT_MENU = [
        { id: 'POST', label: 'Standard Post', icon: FileText },
        { id: 'PHOTO', label: 'Photo Set', icon: ImageIcon },
        { id: 'VIDEO', label: 'Video', icon: Film },
        { id: 'SHORT', label: 'Shorts', icon: Smartphone },
        { id: 'COMIC', label: 'Comic Strip', icon: BookOpen },
        { id: 'COLLECTION', label: 'Collection', icon: PlusCircle },
    ];
    
    // Mock Circles for selection
    const availableCircles = [
        { id: 'c1', name: 'Neon Nights' },
        { id: 'c2', name: 'Creators Hub' },
        { id: 'c3', name: 'VIP Lounge' },
        { id: 'c4', name: 'Close Friends' }
    ];

    // Initialize State
    useEffect(() => {
        if (isOpen) {
            setPostType(initialType || 'POST');
            setCaption('');
            setPrice('');
            setCategory('Photography');
            setTagInput('');
            setPostTags(initialTags || []);
            
            if (initialType === 'POLL' || initialTicketType) {
                setShowTicketConfig(true);
                if (initialTicketType) {
                    setTicketType(initialTicketType);
                    setTicketMode(initialTicketType === 'pointer_ticket' ? 'interactive' : 'text');
                }
            } else {
                setShowTicketConfig(false);
            }
            
            if (initialMediaUrl) {
                setFiles([{
                    id: 'prefilled-media',
                    file: null,
                    preview: initialMediaUrl,
                    progress: 100,
                    status: 'completed',
                    tags: initialTags || []
                }]);
                setActiveFileIndex(0);
                setPointerImagePreview(initialMediaUrl);
            } else {
                setFiles([]);
                setActiveFileIndex(0);
            }
            
            // Default circle selection if in intimacy mode
            setPublishMode(context);
            if (context === 'intimacy' && availableCircles.length > 0) {
                setSelectedCircle(initialCircleId || availableCircles[0].id);
                setPrivacy('subscribers'); // Default to restricted for intimacy
            } else {
                setSelectedCircle(initialCircleId || availableCircles[0].id);
                setPrivacy('public');
            }
        }
    }, [isOpen, initialType, initialTicketType, initialCircleId, initialTags, initialMediaUrl, context]);

    const handleClose = (force = false) => {
        if (force) {
            setShowDiscardConfirm(false);
            setProcessingStage(0);
            onClose();
            return;
        }
        if (isPublishing) return;

        const hasContent = Boolean(caption || files.length > 0 || ticketQuestion || ticketOptions.some(o => o.text));
        if (isUploading || hasContent) {
            setShowDiscardConfirm(true);
            return;
        }
        onClose();
    };

    // --- AI TAGS ---
    const handleAiTags = async (mode: 'single' | 'all') => {
        if (files.length === 0) return;
        
        setIsGeneratingAi(true);
        try {
            if (mode === 'single') {
                // Tag active file only
                const activeFile = files[activeFileIndex];
                if (!activeFile.file) return;

                const generatedTags = await analyzeImageForTags(activeFile.file);
                const finalTags = generatedTags.length > 0 ? generatedTags : ['Trending', 'Viral', 'New', postType];
                
                const updatedFiles = [...files];
                updatedFiles[activeFileIndex].tags = [...new Set([...updatedFiles[activeFileIndex].tags, ...finalTags])];
                setFiles(updatedFiles);

            } else {
                // Batch Tag All Files
                const updatedFiles = [...files];
                // Process sequentially to simulate processing and avoid rate limits in mock
                for (let i = 0; i < updatedFiles.length; i++) {
                    if (updatedFiles[i].file) {
                        const generatedTags = await analyzeImageForTags(updatedFiles[i].file!);
                        const finalTags = generatedTags.length > 0 ? generatedTags : ['Trending', 'Viral', 'Collection'];
                        updatedFiles[i].tags = [...new Set([...updatedFiles[i].tags, ...finalTags])];
                    }
                }
                setFiles(updatedFiles);
            }

        } catch (e) {
            console.error("AI Tag Error", e);
        } finally {
            setIsGeneratingAi(false);
        }
    };

    const handleAddTag = () => {
        if (tagInput.trim()) {
            const newTag = tagInput.trim().replace(/^#/, '');
            if (!newTag) return;
            if (files.length > 0) {
                const updatedFiles = [...files];
                if (!updatedFiles[activeFileIndex].tags.includes(newTag)) {
                    updatedFiles[activeFileIndex].tags = [...updatedFiles[activeFileIndex].tags, newTag];
                    setFiles(updatedFiles);
                }
            } else if (!postTags.includes(newTag)) {
                setPostTags(prev => [...prev, newTag]);
            }
            setTagInput('');
        }
    };
    
    const removeTag = (tag: string) => {
        if (files.length > 0) {
            const updatedFiles = [...files];
            updatedFiles[activeFileIndex].tags = updatedFiles[activeFileIndex].tags.filter(t => t !== tag);
            setFiles(updatedFiles);
        } else {
            setPostTags(prev => prev.filter(t => t !== tag));
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.length) {
            const newFiles = Array.from(e.target.files).map((file: File) => {
                const fileName = file.name.split('.').slice(0, -1).join('.') || file.name;
                return {
                    id: Date.now().toString() + Math.random(),
                    file: file,
                    preview: URL.createObjectURL(file),
                    progress: 0,
                    status: 'completed' as const,
                    tags: [...postTags],
                    title: fileName
                };
            });
            
            if (postType !== 'VIDEO' && postType !== 'SHORT') {
                setFiles(prev => {
                    const merged = [...prev, ...newFiles];
                    setActiveFileIndex(prev.length);
                    return merged;
                });
            } else {
                setFiles(newFiles.slice(0, 1));
                setActiveFileIndex(0);
            }
            e.target.value = '';
        }
    };

    const resolvedPointerImage = pointerImagePreview || files[0]?.preview || '/assets/shatter/arena.jpg';

    const handlePointerImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (re) => {
            if (typeof re.target?.result === 'string') {
                setPointerImagePreview(re.target.result);
            }
        };
        reader.readAsDataURL(file);
    };

    const handlePointerCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
        const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
        const clampedX = Math.max(4, Math.min(96, x));
        const clampedY = Math.max(6, Math.min(94, y));

        if (repinMarkerId) {
            setMarkers(prev => prev.map(m => m.id === repinMarkerId ? { ...m, x: clampedX, y: clampedY } : m));
            setRepinMarkerId(null);
            return;
        }

        const targetSectionId = activePointerSectionId || pointerSections[0]?.id || 'sec_1';
        const sectionMarkersCount = markers.filter(m => m.sectionId === targetSectionId).length;
        const newMarker: ImageMarker = {
            id: `pt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            x: clampedX,
            y: clampedY,
            label: `Point ${sectionMarkersCount + 1}`,
            sectionId: targetSectionId
        };
        setMarkers(prev => [...prev, newMarker]);
    };

    const handleAddPointerSection = () => {
        const nextId = `sec_${Date.now()}`;
        const nextNum = pointerSections.length + 1;
        setPointerSections(prev => [...prev, { id: nextId, title: `Category ${nextNum}`, selectionMode: pointerSelectionMode === 'multiple' ? 'multiple' : 'single' }]);
        setActivePointerSectionId(nextId);
    };

    const handleAddPointToSection = (sectionId: string) => {
        const sectionMarkers = markers.filter(m => m.sectionId === sectionId);
        const offset = (sectionMarkers.length % 4) * 12;
        const newMarker: ImageMarker = {
            id: `pt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            x: Math.min(86, 24 + offset),
            y: Math.min(84, 30 + ((pointerSections.findIndex(s => s.id === sectionId) * 18) % 45)),
            label: `Point ${sectionMarkers.length + 1}`,
            sectionId
        };
        setMarkers(prev => [...prev, newMarker]);
        setActivePointerSectionId(sectionId);
    };

    const handlePublish = async () => {
        setIsPublishing(true);
        setShowDiscardConfirm(false);
        setProcessingStage(1);
        try {
            await new Promise(r => setTimeout(r, 380));
            setProcessingStage(2);
            await new Promise(r => setTimeout(r, 420));
            setProcessingStage(3);
            await new Promise(r => setTimeout(r, 360));
            
            if (postType === 'COLLECTION') {
                // Split collection into individual posts
                for (const f of files) {
                    const isVideo = f.file?.type.startsWith('video') || f.preview.includes('.mp4');
                    const itemType = isVideo ? 'VIDEO' : 'COLLECTION';
                    
                    const newPost: Record<string, any> = {
                        type: itemType,
                        title: f.title || 'Untitled',
                        content: caption,
                        category,
                        privacy,
                        userId: userId,
                        media: [{
                            url: f.preview,
                            tags: f.tags,
                            type: isVideo ? 'video' : 'image'
                        }],
                        thumbnailUrl: f.preview,
                    };
                    if (privacy === 'unlock' && price) newPost.price = price;
                    if (publishMode === 'intimacy' && selectedCircle) newPost.circleId = selectedCircle;
                    db.createPost(newPost);
                }
            } else {
                const buildPollData = () => {
                    if (!showTicketConfig) return null;
                    if (ticketType === 'pointer_ticket') {
                        const structuredOptions: any[] = [];
                        pointerSections.forEach((sec, sIdx) => {
                            structuredOptions.push({
                                id: sec.id,
                                label: `${sIdx + 1}. ${sec.title}`,
                                votes: 0,
                                isHeader: true
                            });
                            markers
                                .filter(m => m.sectionId === sec.id)
                                .forEach(m => {
                                    structuredOptions.push({
                                        id: m.id,
                                        label: m.label,
                                        votes: 0
                                    });
                                });
                        });

                        return {
                            question: ticketQuestion || 'Pointer Ticket Selection',
                            type: 'pointer_ticket',
                            mode: 'interactive',
                            selectionMode: pointerSelectionMode,
                            ticketPrice: ticketPrice || '0',
                            image: resolvedPointerImage,
                            sections: pointerSections,
                            markers: markers.map(m => ({ ...m, votes: 0 })),
                            options: structuredOptions,
                            endsAt: '24H'
                        };
                    }
                    const firstVideoFile = files.find(f => f.file?.type.startsWith('video') || f.preview.includes('.mp4'));
                    return {
                        question: ticketQuestion || 'Community Poll',
                        type: ticketType,
                        mode: firstVideoFile ? 'media' : ticketMode,
                        ...(firstVideoFile ? { videoUrl: firstVideoFile.preview } : {}),
                        ...(ticketType === 'ticket_pool' ? { ticketPrice } : {}),
                        options: ticketOptions.map(o => ({
                            id: o.id,
                            label: o.text,
                            votes: 0,
                            ...(o.logo ? { logo: o.logo } : {})
                        })),
                        endsAt: '24H'
                    };
                };

                const builtPollData = buildPollData();
                const mergedTags = files.length > 0
                    ? Array.from(new Set(files.flatMap(f => f.tags)))
                    : postTags;
                const resolvedPostType = showTicketConfig
                    ? (postType === 'VIDEO' || postType === 'SHORT' ? postType : 'POLL')
                    : postType;
                const newPost: Record<string, any> = {
                    type: resolvedPostType,
                    title: 'Untitled',
                    content: caption,
                    category,
                    privacy,
                    userId: userId,
                    tags: mergedTags,
                    media: files.map(f => ({
                        url: f.preview,
                        tags: f.tags,
                        type: f.file?.type.startsWith('video') ? 'video' : 'image'
                    })),
                    thumbnailUrl: ticketType === 'pointer_ticket' && showTicketConfig
                        ? resolvedPointerImage
                        : (files[0]?.preview || ''),
                };
                if (privacy === 'unlock' && price) newPost.price = price;
                if (builtPollData) newPost.pollData = builtPollData;
                if (publishMode === 'intimacy' && selectedCircle) newPost.circleId = selectedCircle;
                db.createPost(newPost);
            }

            setProcessingStage(4);
            await new Promise(r => setTimeout(r, 340));
            if (onSuccess) onSuccess();
            handleClose(true);
        } catch (e) {
            console.error("Failed to publish", e);
        } finally {
            setIsPublishing(false);
            setProcessingStage(0);
        }
    };

    if (!isOpen) return null;

    const isMultiFile = postType !== 'VIDEO' && postType !== 'SHORT';
    const activeFile = files[activeFileIndex];
    const displayedTags = activeFile ? activeFile.tags : postTags;
    const EXPLORE_CATEGORIES = [
        'Photography',
        'Digital Art',
        'Cyberpunk',
        'Cosplay',
        'Gaming',
        'Video & Film',
        'Comics',
        'Audio & Music',
        'Lifestyle',
        'Tech & Gear'
    ];

    return (
        <div className="fixed inset-0 z-[100] flex justify-center items-center p-2 sm:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
            {/* Background Close Area */}
            <div 
                className="absolute inset-0 cursor-pointer" 
                onClick={() => handleClose()}
            />
            
            {/* Compact Content Dialog */}
            <div className="bg-[#17191d] w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl border border-white/10 rounded-[6px] relative overflow-hidden">
                {/* Compact Header */}
                <div className="h-12 border-b border-white/10 flex items-center justify-between px-4 sm:px-5 shrink-0 bg-[#121316]">
                    <div className="flex items-center gap-2.5">
                        <span className={`w-2 h-2 rounded-full ${publishMode === 'intimacy' ? 'bg-pink-400' : 'bg-[#fb8a55]'}`} />
                        <h2 className="text-xs font-black text-white uppercase tracking-wider">
                            {publishMode === 'intimacy'
                              ? `New Intimacy Post · ${availableCircles.find((c) => c.id === selectedCircle)?.name || 'Circle'}`
                              : `Create ${postType}`}
                        </h2>
                        <span className="text-[9px] text-gray-500 font-mono hidden sm:inline">Auto-Saved</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <button 
                            type="button"
                            onClick={() => {/* Drafts logic */}}
                            className="text-gray-400 text-[10px] font-bold tracking-wider hover:text-white transition-colors flex items-center gap-1.5"
                        >
                            <Archive size={13}/> Drafts ({draftCount})
                        </button>
                        <button type="button" onClick={() => handleClose()} className="text-gray-400 hover:text-white transition-colors p-1">
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {/* Inline Discard Confirmation Banner (replaces window.confirm) */}
                {showDiscardConfirm && (
                    <div className="px-4 sm:px-5 py-2.5 bg-[#21232a] border-b border-[#fb8a55]/40 flex flex-wrap items-center justify-between gap-2 animate-in fade-in duration-150">
                        <span className="text-xs font-bold text-gray-200">
                            Save draft before closing or discard changes?
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setShowDiscardConfirm(false)}
                                className="px-2.5 py-1 rounded-[4px] bg-white/5 hover:bg-white/10 text-[10px] font-bold text-gray-300"
                            >
                                Keep Editing
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setDraftCount(d => d + 1);
                                    handleClose(true);
                                }}
                                className="px-2.5 py-1 rounded-[4px] bg-[#fb8a55] text-black text-[10px] font-black uppercase"
                            >
                                Save Draft & Close
                            </button>
                            <button
                                type="button"
                                onClick={() => handleClose(true)}
                                className="px-2.5 py-1 rounded-[4px] bg-red-500/20 text-red-300 border border-red-500/30 text-[10px] font-bold"
                            >
                                Discard
                            </button>
                        </div>
                    </div>
                )}

                {/* TOP NAVIGATION - Destination Switch (Post Content vs Intimacy) + Content Type */}
                <div className="bg-[#121316] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-2 shrink-0">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                        {CONTENT_MENU.map((item) => {
                            const isActive = postType === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => {
                                        setPostType(item.id as PostType);
                                        setShowTicketConfig(false);
                                        setFiles([]);
                                        setActiveFileIndex(0);
                                    }}
                                    className={`px-3 py-1.5 text-[10px] font-black tracking-wider flex items-center gap-1.5 transition-all rounded-[4px] border whitespace-nowrap shrink-0 ${
                                        isActive 
                                        ? 'bg-[#fb8a55] text-black border-[#fb8a55]' 
                                        : 'text-gray-400 border-white/10 hover:bg-white/5 hover:text-white'
                                    }`}
                                >
                                    <item.icon size={12} />
                                    {item.label}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex items-center bg-[#17191d] border border-white/10 rounded-[5px] p-0.5 shrink-0">
                        <button
                            type="button"
                            onClick={() => {
                                setPublishMode('general');
                                setPrivacy('public');
                            }}
                            className={`px-2.5 py-1 rounded-[4px] text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                                publishMode === 'general'
                                    ? 'bg-[#fb8a55] text-black'
                                    : 'text-gray-400 hover:text-white'
                            }`}
                        >
                            Post Content
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setPublishMode('intimacy');
                                if (!selectedCircle && availableCircles.length > 0) {
                                    setSelectedCircle(availableCircles[0].id);
                                }
                                setPrivacy('subscribers');
                            }}
                            className={`px-2.5 py-1 rounded-[4px] text-[9px] font-black uppercase tracking-wider inline-flex items-center gap-1 transition-all cursor-pointer ${
                                publishMode === 'intimacy'
                                    ? 'bg-pink-500 text-white'
                                    : 'text-pink-300 hover:bg-pink-500/15'
                            }`}
                        >
                            <Heart size={10} fill={publishMode === 'intimacy' ? 'currentColor' : 'none'} />
                            <span>Intimacy</span>
                        </button>
                    </div>
                </div>

                {/* Refreshed Post Processing Pipeline HUD Overlay */}
                {isPublishing && (
                    <div className="px-4 sm:px-5 py-3.5 bg-[#21232a] border-b border-[#fb8a55]/40 space-y-3 animate-in fade-in duration-200">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <Loader2 size={15} className={`text-[#fb8a55] ${processingStage < 4 ? 'animate-spin' : 'hidden'}`} />
                                {processingStage === 4 && <CheckCircle2 size={15} className="text-emerald-400" />}
                                <span className="text-xs font-black uppercase tracking-wider text-white">
                                    {processingStage === 1 && 'Step 1/3 · Optimizing Media & Previews'}
                                    {processingStage === 2 && 'Step 2/3 · Applying Tags & Audience Rules'}
                                    {processingStage === 3 && 'Step 3/3 · Publishing to Timeline'}
                                    {processingStage === 4 && 'Published Successfully'}
                                </span>
                            </div>
                            <span className="text-[11px] font-mono font-black text-[#fb8a55] tabular-nums">
                                {processingStage === 1 ? '32%' : processingStage === 2 ? '68%' : processingStage === 3 ? '92%' : '100%'}
                            </span>
                        </div>

                        <div className="w-full h-1.5 rounded-full bg-[#121316] overflow-hidden">
                            <div
                                className="h-full bg-[#fb8a55] transition-all duration-300"
                                style={{
                                    width: processingStage === 1 ? '32%' : processingStage === 2 ? '68%' : processingStage === 3 ? '92%' : '100%'
                                }}
                            />
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                            {[
                                { step: 1, label: 'Media Encode' },
                                { step: 2, label: 'Privacy & Tags' },
                                { step: 3, label: 'Feed Broadcast' }
                            ].map((s) => {
                                const done = processingStage > s.step;
                                const active = processingStage === s.step;
                                return (
                                    <div
                                        key={s.step}
                                        className={`px-2.5 py-1.5 rounded-[4px] border text-[10px] font-bold flex items-center justify-between ${
                                            done
                                                ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
                                                : active
                                                ? 'bg-[#fb8a55]/15 border-[#fb8a55]/50 text-[#fb8a55]'
                                                : 'bg-[#121316] border-white/10 text-gray-500'
                                        }`}
                                    >
                                        <span>{s.label}</span>
                                        {done && <CheckCircle2 size={11} />}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* MAIN CONTENT */}
                <div className="flex-1 flex flex-col min-h-0">
                    <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 custom-scrollbar">
                        
                        {/* Intimacy Circle Selection (Interactive Picker + Dropdown) */}
                        {publishMode === 'intimacy' && (
                            <div className="bg-[#21232a] border border-pink-500/40 rounded-[6px] p-3 space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <label className="text-[10px] font-black text-pink-300 uppercase tracking-wider flex items-center gap-1.5 shrink-0">
                                        <CircleDot size={13} /> Select Intimacy Circle
                                    </label>
                                    <div className="relative min-w-[165px]">
                                        <select 
                                            value={selectedCircle}
                                            onChange={(e) => setSelectedCircle(e.target.value)}
                                            aria-label="Select Intimacy Circle"
                                            className="w-full bg-[#121316] border border-pink-500/35 rounded-[4px] px-3 py-1.5 pr-7 text-white text-xs font-bold focus:border-pink-400 outline-none appearance-none cursor-pointer"
                                        >
                                            {availableCircles.map(c => (
                                                <option key={c.id} value={c.id}>{c.name}</option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-pink-400 pointer-events-none" size={13} />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                                    {availableCircles.map((c) => {
                                        const isPicked = selectedCircle === c.id;
                                        return (
                                            <button
                                                key={c.id}
                                                type="button"
                                                onClick={() => setSelectedCircle(c.id)}
                                                className={`px-2.5 py-1.5 rounded-[4px] border text-[10px] font-black uppercase tracking-tight transition-all cursor-pointer truncate ${
                                                    isPicked
                                                        ? 'bg-pink-500 text-white border-pink-400 shadow-md shadow-pink-500/20'
                                                        : 'bg-[#121316] text-gray-300 border-white/10 hover:border-pink-400/50 hover:text-white'
                                                }`}
                                            >
                                                {c.name}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* 1. One-Line Side-by-Side: Image Uploader w/ Point Carousel Preview + Description */}
                        <div className="flex flex-col sm:flex-row gap-3 items-stretch">
                            {/* Left: Compact Media Uploader & Point Carousel Preview */}
                            <div className="w-full sm:w-44 md:w-48 shrink-0 flex flex-col">
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileSelect}
                                    className="hidden"
                                    accept={postType === 'VIDEO' || postType === 'SHORT' ? 'video/*,image/*' : 'image/*,video/*'}
                                    multiple={isMultiFile}
                                />
                                {files.length === 0 ? (
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="w-full h-40 sm:h-full min-h-[160px] border border-dashed border-white/15 rounded-[5px] bg-[#21232a] flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:border-[#fb8a55] hover:bg-white/[0.03] transition-all group"
                                    >
                                        <UploadCloud size={22} className="text-gray-400 group-hover:text-[#fb8a55] transition-colors" />
                                        <span className="text-[10px] font-bold text-gray-300 uppercase tracking-wider">Add Media</span>
                                        <span className="text-[9px] text-gray-500">Preview carousel</span>
                                    </button>
                                ) : (
                                    <div className="w-full h-44 sm:h-full min-h-[160px] rounded-[5px] border border-white/15 bg-[#121316] relative overflow-hidden group">
                                        {activeFile?.file?.type.startsWith('video') ? (
                                            <video
                                                src={activeFile.preview}
                                                controls
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <img
                                                src={activeFile?.preview}
                                                referrerPolicy="no-referrer"
                                                className="w-full h-full object-cover"
                                                alt={`Preview ${activeFileIndex + 1}`}
                                            />
                                        )}

                                        {/* Top-right compact actions: Add Slide + Remove */}
                                        <div className="absolute top-1.5 right-1.5 flex items-center gap-1 z-20">
                                            {isMultiFile && (
                                                <button
                                                    type="button"
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="p-1.5 rounded-[4px] bg-black/75 border border-white/15 text-white hover:border-[#fb8a55] hover:text-[#fb8a55] transition-colors"
                                                    title="Add more media"
                                                >
                                                    <Plus size={12} />
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const newFiles = files.filter((_, i) => i !== activeFileIndex);
                                                    setFiles(newFiles);
                                                    if (activeFileIndex >= newFiles.length) {
                                                        setActiveFileIndex(Math.max(0, newFiles.length - 1));
                                                    }
                                                }}
                                                className="p-1.5 rounded-[4px] bg-black/75 border border-white/15 text-red-400 hover:bg-red-500 hover:text-white transition-colors"
                                                title="Remove media"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>

                                        {/* Prev / Next Arrows when > 1 */}
                                        {files.length > 1 && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => setActiveFileIndex(i => (i - 1 + files.length) % files.length)}
                                                    className="absolute left-1.5 top-1/2 -translate-y-1/2 p-1 rounded-full bg-black/70 text-white/80 hover:text-white hover:bg-black z-20 transition-opacity opacity-80 group-hover:opacity-100"
                                                    title="Previous"
                                                >
                                                    <ChevronLeft size={14} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setActiveFileIndex(i => (i + 1) % files.length)}
                                                    className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded-full bg-black/70 text-white/80 hover:text-white hover:bg-black z-20 transition-opacity opacity-80 group-hover:opacity-100"
                                                    title="Next"
                                                >
                                                    <ChevronRight size={14} />
                                                </button>
                                            </>
                                        )}

                                        {/* Point Carousel Scrim & Dots */}
                                        <div className="absolute inset-x-0 bottom-0 px-2.5 py-2 bg-gradient-to-t from-black/90 via-black/45 to-transparent flex items-center justify-between gap-2 z-20">
                                            <div className="flex items-center gap-1.5">
                                                {files.map((f, idx) => (
                                                    <button
                                                        key={f.id}
                                                        type="button"
                                                        onClick={() => setActiveFileIndex(idx)}
                                                        aria-label={`Preview slide ${idx + 1}`}
                                                        className={`h-1.5 rounded-full transition-all ${
                                                            idx === activeFileIndex
                                                                ? 'w-4 bg-[#fb8a55]'
                                                                : 'w-1.5 bg-white/45 hover:bg-white/80'
                                                        }`}
                                                    />
                                                ))}
                                            </div>
                                            <span className="text-[9px] font-mono font-bold text-gray-200 tabular-nums">
                                                {activeFileIndex + 1}/{files.length}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Right: Description / Caption + Compact Tags Row */}
                            <div className="flex-1 min-w-0 flex flex-col gap-2">
                                <textarea 
                                    value={caption}
                                    onChange={(e) => setCaption(e.target.value)}
                                    placeholder="Write post description or caption..." 
                                    className="w-full flex-1 min-h-[120px] bg-[#21232a] border border-white/10 rounded-[5px] p-3 text-white text-xs sm:text-sm font-medium focus:border-[#fb8a55] outline-none transition-colors placeholder:text-gray-500 resize-none"
                                />

                                {/* Compact Inline Tag Input + AI Tag */}
                                <div className="flex items-center gap-1.5 bg-[#21232a] border border-white/10 rounded-[5px] px-2.5 py-1.5 min-h-[34px]">
                                    <Hash size={12} className="text-gray-500 shrink-0" />
                                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-1 min-w-0">
                                        {displayedTags.map(t => (
                                            <span key={t} className="text-[10px] font-bold text-[#fb8a55] flex items-center gap-1 shrink-0 whitespace-nowrap">
                                                #{t}
                                                <button type="button" onClick={() => removeTag(t)} className="text-gray-400 hover:text-white">
                                                    <X size={10} />
                                                </button>
                                            </span>
                                        ))}
                                        <input
                                            type="text"
                                            value={tagInput}
                                            onChange={(e) => setTagInput(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ',') {
                                                    e.preventDefault();
                                                    handleAddTag();
                                                }
                                            }}
                                            placeholder={displayedTags.length === 0 ? 'Add tags + Enter' : 'Add tag...'}
                                            className="bg-transparent text-[11px] text-white placeholder:text-gray-500 outline-none min-w-[80px] flex-1"
                                        />
                                    </div>
                                    {files.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => handleAiTags(files.length > 1 ? 'all' : 'single')}
                                            disabled={isGeneratingAi}
                                            className="text-[9px] font-black uppercase tracking-wider text-[#fb8a55] hover:text-white flex items-center gap-1 px-2 py-1 rounded-[3px] bg-[#fb8a55]/10 border border-[#fb8a55]/30 shrink-0 whitespace-nowrap"
                                        >
                                            {isGeneratingAi ? <Loader2 size={10} className="animate-spin" /> : <Sparkles size={10} />}
                                            {files.length > 1 ? 'AI Tag All' : 'AI Tag'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* 2. Single-Line Privacy (Left) + Price & Explore Category (Right) */}
                        {context !== 'intimacy' && (
                            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 bg-[#21232a] border border-white/10 rounded-[5px] p-1.5">
                                {/* Left: Privacy Toggle */}
                                <div className="flex items-center gap-1 bg-[#121316] p-0.5 rounded-[4px] border border-white/10 shrink-0">
                                    {[
                                        { id: 'public', label: 'Public' },
                                        { id: 'subscribers', label: 'Subscribers' },
                                        { id: 'unlock', label: 'Unlock' }
                                    ].map(opt => (
                                        <button
                                            key={opt.id}
                                            type="button"
                                            onClick={() => setPrivacy(opt.id as 'public' | 'subscribers' | 'unlock')}
                                            className={`px-2.5 py-1.5 rounded-[3px] text-[10px] font-bold tracking-wide whitespace-nowrap transition-all ${
                                                privacy === opt.id
                                                    ? opt.id === 'unlock'
                                                        ? 'bg-yellow-500 text-black'
                                                        : opt.id === 'subscribers'
                                                        ? 'bg-[#fb8a55] text-black'
                                                        : 'bg-white text-black'
                                                    : 'text-gray-400 hover:text-white'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>

                                {/* Right: Price (inline) + Explore Category */}
                                <div className="flex items-center gap-2 ml-auto flex-1 sm:flex-initial justify-end min-w-0">
                                    <div className={`relative w-24 shrink-0 transition-opacity ${privacy === 'unlock' ? 'opacity-100' : 'opacity-50'}`}>
                                        <input
                                            type="number"
                                            min={0}
                                            value={price}
                                            onChange={(e) => {
                                                setPrice(e.target.value);
                                                if (e.target.value && privacy !== 'unlock') {
                                                    setPrivacy('unlock');
                                                }
                                            }}
                                            placeholder="0"
                                            title="Unlock Price (LSC)"
                                            className="w-full bg-[#121316] border border-white/10 rounded-[4px] py-1.5 pl-2.5 pr-8 text-xs font-bold text-white focus:border-yellow-500 outline-none tabular-nums"
                                        />
                                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-black text-yellow-400 pointer-events-none">
                                            LSC
                                        </span>
                                    </div>

                                    <div className="relative min-w-[130px] sm:w-40 shrink-0">
                                        <select
                                            value={category}
                                            onChange={(e) => setCategory(e.target.value)}
                                            aria-label="Explore Category"
                                            className="w-full bg-[#121316] border border-white/10 rounded-[4px] py-1.5 pl-2.5 pr-7 text-[11px] font-bold text-gray-200 focus:border-[#fb8a55] outline-none appearance-none truncate"
                                        >
                                            {EXPLORE_CATEGORIES.map(cat => (
                                                <option key={cat} value={cat}>{cat}</option>
                                            ))}
                                        </select>
                                        <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 3. Ticket / Poll Config */}
                        {showTicketConfig && (
                             <div className="bg-[#21232a] border border-white/10 rounded-[5px] p-5 md:p-6 space-y-5 relative overflow-hidden animate-in slide-in-from-top-2">
                                 <div className="flex justify-between items-center gap-3">
                                     <div className="flex items-center gap-3">
                                         <div className={`w-10 h-10 rounded-[5px] flex items-center justify-center border ${
                                             ticketType === 'pointer_ticket'
                                                 ? 'bg-[#fb8a55]/15 border-[#fb8a55]/30 text-[#fb8a55]'
                                                 : ticketType === 'ticket_pool'
                                                 ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                                                 : 'bg-white/5 border-white/15 text-gray-300'
                                         }`}>
                                             {ticketType === 'pointer_ticket' ? <Target className="w-5 h-5" /> : <Ticket className="w-5 h-5" />}
                                         </div>
                                         <div>
                                             <h3 className="text-sm font-bold text-white tracking-tight">
                                                 {ticketType === 'pointer_ticket'
                                                     ? 'Image Pointer Ticket Builder'
                                                     : ticketType === 'ticket_pool'
                                                     ? 'Ticket Pool Configuration'
                                                     : 'Standard Poll Configuration'}
                                             </h3>
                                             <p className="text-[10px] text-gray-400">
                                                 {ticketType === 'pointer_ticket'
                                                     ? 'Organize image pins under numbered category heads with single or multi-select'
                                                     : ticketType === 'ticket_pool'
                                                     ? 'Classic One-Choice LSC jackpot pool'
                                                     : 'Simple community voting options'}
                                             </p>
                                         </div>
                                     </div>
                                     <button type="button" onClick={() => setShowTicketConfig(false)} className="text-gray-500 hover:text-white p-2 hover:bg-white/5 rounded-[5px] transition-all">
                                         <X size={16}/>
                                     </button>
                                 </div>

                                 {/* Ticket Variant Switcher (Keeps old Ticket Pool + adds new Pointer Ticket) */}
                                 <div className="grid grid-cols-3 gap-1.5 bg-[#0e0f12] p-1 rounded-[5px] border border-white/10">
                                     <button
                                         type="button"
                                         onClick={() => { setTicketType('ticket_pool'); setTicketMode('text'); }}
                                         className={`py-2 px-2.5 rounded-[4px] text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                                             ticketType === 'ticket_pool'
                                                 ? 'bg-emerald-500 text-black'
                                                 : 'text-gray-400 hover:text-white hover:bg-white/5'
                                         }`}
                                     >
                                         <Ticket size={12} /> Ticket Pool
                                     </button>
                                     <button
                                         type="button"
                                         onClick={() => { setTicketType('pointer_ticket'); setTicketMode('interactive'); }}
                                         className={`py-2 px-2.5 rounded-[4px] text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                                             ticketType === 'pointer_ticket'
                                                 ? 'bg-[#fb8a55] text-black'
                                                 : 'text-gray-400 hover:text-white hover:bg-white/5'
                                         }`}
                                     >
                                         <Target size={12} /> Pointer Ticket
                                     </button>
                                     <button
                                         type="button"
                                         onClick={() => { setTicketType('standard'); setTicketMode('text'); }}
                                         className={`py-2 px-2.5 rounded-[4px] text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                                             ticketType === 'standard'
                                                 ? 'bg-white text-black'
                                                 : 'text-gray-400 hover:text-white hover:bg-white/5'
                                         }`}
                                     >
                                         <BarChart2 size={12} /> Standard Poll
                                     </button>
                                 </div>

                                 {ticketType === 'pointer_ticket' ? (
                                     <div className="space-y-5">
                                         {/* Question, Ticket Price & Selection Rule */}
                                         <div className="space-y-3">
                                             <div>
                                                 <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Pointer Ticket Title / Question</label>
                                                 <input
                                                     type="text"
                                                     value={ticketQuestion}
                                                     onChange={(e) => setTicketQuestion(e.target.value)}
                                                     placeholder="e.g. Style & feed your pick using the image pointers"
                                                     className="w-full bg-[#121316] border border-white/10 rounded-[5px] p-3 text-white text-sm font-bold outline-none focus:border-[#fb8a55]"
                                                 />
                                             </div>

                                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                 <div>
                                                     <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Ticket Entry (LSC, 0 = Free)</label>
                                                     <div className="relative">
                                                         <input
                                                             type="number"
                                                             min={0}
                                                             value={ticketPrice}
                                                             onChange={(e) => setTicketPrice(e.target.value)}
                                                             className="w-full bg-[#121316] border border-white/10 rounded-[5px] p-2.5 text-white text-xs font-bold outline-none focus:border-[#fb8a55] tabular-nums"
                                                         />
                                                         <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-black text-[#fb8a55]">LSC</span>
                                                     </div>
                                                 </div>

                                                 <div>
                                                     <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Selection Rule</label>
                                                     <div className="grid grid-cols-3 gap-1 bg-[#121316] border border-white/10 rounded-[5px] p-1">
                                                         {[
                                                             { id: 'single', label: 'Single' },
                                                             { id: 'per_section', label: 'By Head' },
                                                             { id: 'multiple', label: 'Multiple' }
                                                         ].map(mode => (
                                                             <button
                                                                 key={mode.id}
                                                                 type="button"
                                                                 onClick={() => setPointerSelectionMode(mode.id as PointerSelectionMode)}
                                                                 className={`py-1.5 px-1.5 rounded-[3px] text-[9px] font-black uppercase tracking-wider transition-colors ${
                                                                     pointerSelectionMode === mode.id
                                                                         ? 'bg-[#fb8a55] text-black'
                                                                         : 'text-gray-400 hover:text-white'
                                                                 }`}
                                                             >
                                                                 {mode.label}
                                                             </button>
                                                         ))}
                                                     </div>
                                                 </div>
                                             </div>
                                         </div>

                                         {/* Interactive Image Pointer Canvas */}
                                         <div className="space-y-2">
                                             <div className="flex items-center justify-between gap-2">
                                                 <span className="text-[10px] font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                                                     <MapPin size={12} className="text-[#fb8a55]" />
                                                     {repinMarkerId
                                                         ? 'Click on image to reposition selected point'
                                                         : `Click image to drop pin in "${pointerSections.find(s => s.id === activePointerSectionId)?.title || 'Category'}"`}
                                                 </span>
                                                 <div className="flex items-center gap-2">
                                                     <input
                                                         ref={pointerImageInputRef}
                                                         type="file"
                                                         accept="image/*"
                                                         onChange={handlePointerImageUpload}
                                                         className="hidden"
                                                     />
                                                     <button
                                                         type="button"
                                                         onClick={() => pointerImageInputRef.current?.click()}
                                                         className="px-2.5 py-1 rounded-[4px] bg-white/5 hover:bg-white/10 border border-white/10 text-[9px] font-bold uppercase tracking-wider text-gray-200 flex items-center gap-1"
                                                     >
                                                         <UploadCloud size={11} /> Change Image
                                                     </button>
                                                 </div>
                                             </div>

                                             <div
                                                 onClick={handlePointerCanvasClick}
                                                 className="relative w-full aspect-video rounded-[5px] overflow-hidden border border-white/15 bg-black cursor-crosshair select-none group"
                                             >
                                                 <img
                                                     src={resolvedPointerImage}
                                                     referrerPolicy="no-referrer"
                                                     alt="Pointer ticket canvas"
                                                     className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity pointer-events-none"
                                                 />
                                                 {pointerSections.map((sec, sIdx) => {
                                                     const secMarkers = markers.filter(m => m.sectionId === sec.id);
                                                     const pinColors = [
                                                         'bg-[#fb8a55] border-white',
                                                         'bg-cyan-500 border-white',
                                                         'bg-purple-500 border-white',
                                                         'bg-emerald-500 border-white'
                                                     ];
                                                     const pinColor = pinColors[sIdx % pinColors.length];
                                                     return secMarkers.map((m, mIdx) => (
                                                         <div
                                                             key={m.id}
                                                             onClick={(e) => {
                                                                 e.stopPropagation();
                                                                 setRepinMarkerId(m.id);
                                                                 setActivePointerSectionId(sec.id);
                                                             }}
                                                             style={{ left: `${m.x}%`, top: `${m.y}%` }}
                                                             title={`${sIdx + 1}.${mIdx + 1} ${m.label}`}
                                                             className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 px-1.5 h-6 min-w-6 rounded-full border-2 flex items-center justify-center text-[9px] font-black text-white shadow-lg cursor-pointer transition-transform hover:scale-110 ${pinColor} ${
                                                                 repinMarkerId === m.id ? 'ring-2 ring-yellow-300 scale-125' : ''
                                                             }`}
                                                         >
                                                             {sIdx + 1}.{mIdx + 1}
                                                         </div>
                                                     ));
                                                 })}
                                             </div>
                                         </div>

                                         {/* Numbered Categories / Head Sections & Grouped Points */}
                                         <div className="space-y-3">
                                             <div className="flex items-center justify-between">
                                                 <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                                     Category / Head Sections & Points
                                                 </span>
                                                 <button
                                                     type="button"
                                                     onClick={handleAddPointerSection}
                                                     className="px-2.5 py-1 rounded-[4px] bg-[#fb8a55]/15 hover:bg-[#fb8a55]/25 border border-[#fb8a55]/30 text-[#fb8a55] text-[9px] font-black uppercase tracking-wider flex items-center gap-1"
                                                 >
                                                     <PlusCircle size={11} /> Add Head Section
                                                 </button>
                                             </div>

                                             <div className="space-y-3">
                                                 {pointerSections.map((sec, sIdx) => {
                                                     const secMarkers = markers.filter(m => m.sectionId === sec.id);
                                                     const isActiveSec = activePointerSectionId === sec.id;
                                                     return (
                                                         <div
                                                             key={sec.id}
                                                             className={`rounded-[5px] border p-3 space-y-2.5 transition-colors ${
                                                                 isActiveSec
                                                                     ? 'bg-[#17191d] border-[#fb8a55]/50'
                                                                     : 'bg-[#121316] border-white/10'
                                                             }`}
                                                         >
                                                             {/* Head Row */}
                                                             <div className="flex flex-wrap items-center gap-2">
                                                                 <span className="w-6 h-6 rounded-[4px] bg-[#fb8a55]/20 border border-[#fb8a55]/40 text-[#fb8a55] text-[10px] font-black flex items-center justify-center shrink-0 tabular-nums">
                                                                     {sIdx + 1}
                                                                 </span>
                                                                 <input
                                                                     type="text"
                                                                     value={sec.title}
                                                                     onChange={(e) => {
                                                                         const val = e.target.value;
                                                                         setPointerSections(prev => prev.map(s => s.id === sec.id ? { ...s, title: val } : s));
                                                                     }}
                                                                     placeholder={`Head Section ${sIdx + 1}`}
                                                                     className="flex-1 min-w-[140px] bg-[#121316] border border-white/10 rounded-[4px] px-2.5 py-1.5 text-xs font-bold text-white outline-none focus:border-[#fb8a55]"
                                                                 />

                                                                 {pointerSelectionMode === 'per_section' && (
                                                                     <div className="flex items-center bg-[#121316] border border-white/10 rounded-[4px] p-0.5 shrink-0">
                                                                         <button
                                                                             type="button"
                                                                             onClick={() => setPointerSections(prev => prev.map(s => s.id === sec.id ? { ...s, selectionMode: 'single' } : s))}
                                                                             className={`px-2 py-1 rounded-[3px] text-[8px] font-black uppercase ${sec.selectionMode === 'single' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'}`}
                                                                         >
                                                                             Single
                                                                         </button>
                                                                         <button
                                                                             type="button"
                                                                             onClick={() => setPointerSections(prev => prev.map(s => s.id === sec.id ? { ...s, selectionMode: 'multiple' } : s))}
                                                                             className={`px-2 py-1 rounded-[3px] text-[8px] font-black uppercase ${sec.selectionMode === 'multiple' ? 'bg-cyan-400 text-black' : 'text-gray-400 hover:text-white'}`}
                                                                         >
                                                                             Multi
                                                                         </button>
                                                                     </div>
                                                                 )}

                                                                 <button
                                                                     type="button"
                                                                     onClick={() => setActivePointerSectionId(sec.id)}
                                                                     className={`px-2 py-1 rounded-[4px] text-[9px] font-black uppercase border shrink-0 ${
                                                                         isActiveSec
                                                                             ? 'bg-[#fb8a55] text-black border-[#fb8a55]'
                                                                             : 'bg-white/5 text-gray-300 border-white/10 hover:text-white'
                                                                     }`}
                                                                 >
                                                                     {isActiveSec ? 'Pinning Here' : 'Target Pins'}
                                                                 </button>

                                                                 {pointerSections.length > 1 && (
                                                                     <button
                                                                         type="button"
                                                                         onClick={() => {
                                                                             setPointerSections(prev => prev.filter(s => s.id !== sec.id));
                                                                             setMarkers(prev => prev.filter(m => m.sectionId !== sec.id));
                                                                             if (activePointerSectionId === sec.id) {
                                                                                 const next = pointerSections.find(s => s.id !== sec.id);
                                                                                 if (next) setActivePointerSectionId(next.id);
                                                                             }
                                                                         }}
                                                                         className="p-1.5 text-red-400 hover:bg-red-500/15 rounded-[4px] transition-colors shrink-0"
                                                                         title="Remove Head Section"
                                                                     >
                                                                         <Trash2 size={13} />
                                                                     </button>
                                                                 )}
                                                             </div>

                                                             {/* Indented Points inside this Category Head */}
                                                             <div className="pl-7 space-y-1.5">
                                                                 {secMarkers.map((m, mIdx) => (
                                                                     <div key={m.id} className="flex items-center gap-2">
                                                                         <span className="px-1.5 py-1 rounded-[3px] bg-white/5 border border-white/10 text-[9px] font-mono font-bold text-gray-300 shrink-0 tabular-nums">
                                                                             {sIdx + 1}.{mIdx + 1}
                                                                         </span>
                                                                         <input
                                                                             type="text"
                                                                             value={m.label}
                                                                             onChange={(e) => {
                                                                                 const val = e.target.value;
                                                                                 setMarkers(prev => prev.map(item => item.id === m.id ? { ...item, label: val } : item));
                                                                             }}
                                                                             placeholder="Point label"
                                                                             className="flex-1 bg-[#121316] border border-white/10 rounded-[4px] px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#fb8a55]"
                                                                         />
                                                                         <button
                                                                             type="button"
                                                                             onClick={() => {
                                                                                 setActivePointerSectionId(sec.id);
                                                                                 setRepinMarkerId(repinMarkerId === m.id ? null : m.id);
                                                                             }}
                                                                             className={`px-2 py-1 rounded-[4px] border text-[9px] font-mono tabular-nums shrink-0 transition-colors ${
                                                                                 repinMarkerId === m.id
                                                                                     ? 'bg-yellow-500 text-black border-yellow-400 font-bold'
                                                                                     : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'
                                                                             }`}
                                                                             title="Click to reposition pin on image"
                                                                         >
                                                                             {repinMarkerId === m.id ? 'Click Image...' : `${m.x}%, ${m.y}%`}
                                                                         </button>
                                                                         <button
                                                                             type="button"
                                                                             onClick={() => setMarkers(prev => prev.filter(item => item.id !== m.id))}
                                                                             className="p-1.5 text-gray-500 hover:text-red-400 transition-colors shrink-0"
                                                                             title="Remove Point"
                                                                         >
                                                                             <X size={13} />
                                                                         </button>
                                                                     </div>
                                                                 ))}
                                                                 <button
                                                                     type="button"
                                                                     onClick={() => handleAddPointToSection(sec.id)}
                                                                     className="w-full py-1.5 border border-dashed border-white/10 rounded-[4px] text-[9px] font-bold uppercase tracking-wider text-gray-400 hover:text-white hover:border-white/25 transition-colors flex items-center justify-center gap-1"
                                                                 >
                                                                     <PlusCircle size={11} /> Add Point to {sec.title || `Section ${sIdx + 1}`}
                                                                 </button>
                                                             </div>
                                                         </div>
                                                     );
                                                 })}
                                             </div>
                                         </div>
                                     </div>
                                 ) : (
                                     <>
                                         {ticketType === 'ticket_pool' && (
                                             <div className="grid grid-cols-2 gap-4">
                                                 <div className="space-y-2">
                                                     <label className="text-[9px] font-bold text-white/40 tracking-widest">Ticket Price (LSC)</label>
                                                     <div className="relative">
                                                         <input 
                                                            type="number" 
                                                            value={ticketPrice}
                                                            onChange={(e) => setTicketPrice(e.target.value)}
                                                            className="w-full bg-black border border-white/10 rounded-[5px] p-3 text-white text-sm font-bold outline-none focus:border-emerald-500"
                                                        />
                                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-black text-emerald-500">LSC</div>
                                                     </div>
                                                 </div>
                                                 <div className="space-y-2">
                                                     <label className="text-[9px] font-bold text-white/40 tracking-widest">Est. Pool Revenue</label>
                                                     <div className="w-full bg-emerald-500/5 border border-emerald-500/10 rounded-[5px] p-3">
                                                         <div className="text-sm font-bold text-emerald-400">
                                                             {(Number(ticketPrice) * 100).toLocaleString()} <span className="text-[9px] opacity-60">LSC</span>
                                                         </div>
                                                         <div className="text-[8px] text-emerald-400/40 tracking-widest">Based on 100 participants</div>
                                                     </div>
                                                 </div>
                                             </div>
                                         )}

                                         <div className="space-y-4">
                                             <div className="space-y-2">
                                                 <label className="text-[9px] font-bold text-white/40 tracking-widest">Poll Question</label>
                                                 <input 
                                                    type="text" 
                                                    value={ticketQuestion}
                                                    onChange={(e) => setTicketQuestion(e.target.value)}
                                                    placeholder="What are you asking?" 
                                                    className="w-full bg-black border border-white/10 rounded-[5px] p-3 text-white text-sm font-bold outline-none focus:border-emerald-500"
                                                />
                                             </div>

                                             <div className="space-y-3">
                                                 <label className="text-[9px] font-bold text-white/40 tracking-widest">Options (Min 2) & Uploaded Logos</label>
                                                 <div className="space-y-2">
                                                     {ticketOptions.map((opt, i) => (
                                                         <div key={opt.id} className="flex gap-2 items-center">
                                                             <label className="cursor-pointer shrink-0" title="Upload Option Logo">
                                                                 <input 
                                                                     type="file" 
                                                                     accept="image/*" 
                                                                     className="hidden" 
                                                                     onChange={(e) => {
                                                                         const file = e.target.files?.[0];
                                                                         if (file) {
                                                                             const reader = new FileReader();
                                                                             reader.onload = (re) => {
                                                                                 const newOpts = [...ticketOptions];
                                                                                 newOpts[i].logo = re.target?.result as string;
                                                                                 setTicketOptions(newOpts);
                                                                             };
                                                                             reader.readAsDataURL(file);
                                                                         }
                                                                     }} 
                                                                 />
                                                                 {opt.logo ? (
                                                                     <img src={opt.logo} alt="Logo" className="w-10 h-10 rounded-[5px] object-cover border border-emerald-500/50 shadow" />
                                                                 ) : (
                                                                     <div className="w-10 h-10 rounded-[5px] bg-black border border-white/10 hover:border-emerald-500 flex flex-col items-center justify-center text-[8px] text-gray-400 hover:text-white transition-all">
                                                                         <UploadCloud size={14} />
                                                                         <span>Logo</span>
                                                                     </div>
                                                                 )}
                                                             </label>
                                                             <input 
                                                                 type="text" 
                                                                 value={opt.text}
                                                                 onChange={(e) => {
                                                                     const newOpts = [...ticketOptions];
                                                                     newOpts[i].text = e.target.value;
                                                                     setTicketOptions(newOpts);
                                                                 }}
                                                                 placeholder={`Option ${i+1} Label`}
                                                                 className="flex-1 bg-black border border-white/10 rounded-[5px] p-3 text-xs text-white focus:border-emerald-500 outline-none"
                                                             />
                                                             {ticketOptions.length > 2 && (
                                                                 <button 
                                                                     type="button"
                                                                     onClick={() => setTicketOptions(ticketOptions.filter((_, idx) => idx !== i))}
                                                                     className="p-3 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-[5px] transition-colors"
                                                                 >
                                                                     <Trash2 size={14} />
                                                                 </button>
                                                             )}
                                                         </div>
                                                     ))}
                                                 </div>
                                                 <button 
                                                    type="button"
                                                    onClick={() => setTicketOptions([...ticketOptions, { id: Date.now().toString(), text: '' }])} 
                                                    className="w-full py-3 border border-dashed border-white/10 rounded-[5px] text-[9px] font-bold text-white/40 tracking-widest hover:text-white hover:border-white/20 transition-all flex items-center justify-center gap-2"
                                                 >
                                                    <PlusCircle size={12}/> Add Option
                                                 </button>
                                             </div>
                                         </div>
                                     </>
                                 )}
                             </div>
                        ) }

                        {/* Attach Ticket Button (Slim inline trigger) */}
                        {!showTicketConfig && (
                            <button 
                                type="button"
                                onClick={() => setShowTicketConfig(true)}
                                className="w-full py-2.5 border border-dashed border-white/10 rounded-[5px] text-gray-400 hover:text-white hover:border-white/25 transition-all flex items-center justify-center gap-2 font-bold text-[10px] uppercase tracking-wider"
                            >
                                <BarChart2 size={14} /> Attach Ticket Pool / Pointer Ticket / Poll
                            </button>
                        )}
                    </div>

                    {/* Compact Footer Actions */}
                    <div className="h-14 bg-[#121316] border-t border-white/10 px-4 sm:px-5 flex items-center justify-between shrink-0 z-20">
                         <button type="button" onClick={() => setDraftCount(d => d + 1)} className="text-gray-400 text-[10px] font-bold uppercase tracking-wider hover:text-white transition-colors flex items-center gap-1.5">
                             <Save size={13} /> Save Draft
                         </button>
                         <button 
                            type="button"
                            onClick={handlePublish}
                            disabled={isPublishing || (!ticketQuestion && files.length === 0 && !caption)}
                            className="bg-[#fb8a55] hover:bg-[#ffa57a] text-black px-5 py-2 rounded-[4px] font-black text-[11px] uppercase tracking-wider transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[#fb8a55]/20"
                        >
                            {isPublishing ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                            {isPublishing
                                ? 'Processing...'
                                : publishMode === 'intimacy'
                                ? `Publish to ${availableCircles.find((c) => c.id === selectedCircle)?.name || 'Intimacy'}`
                                : 'Start Post Publishing'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
