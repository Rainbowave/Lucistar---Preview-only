import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MessageCircle,
  Gift,
  Bookmark,
  Clock,
  Flame,
  Loader2,
  Share2,
  ShieldCheck,
  FileText,
  BookOpen,
  User as UserIcon,
  Calendar,
  Download,
  Printer,
  Copy,
  Check,
} from 'lucide-react';
import { TipModal } from '../components/TipModal';
import { DiscussionSection } from '../components/comments/DiscussionSection';
import { api } from '../services/api';
import { getShatterAvatar, getShatterImage } from '../utils/shatterMedia';

export default function KnowledgeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tipModalOpen, setTipModalOpen] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [heat, setHeat] = useState(120);
  const [resource, setResource] = useState<any>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 2600);
  };

  useEffect(() => {
    const main = document.getElementById('main-content');
    if (main) main.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    const fetchResource = async () => {
      setLoading(true);
      try {
        const data = await api.get<any>(`/posts/${id}`);
        if (data && data.type === 'RESOURCE') {
          setResource(data);
          setHeat(data.heat || 120);
        } else {
          setResource({
            id,
            title: 'Mastering the Digital Canvas: Professional Workflows',
            content:
              "This comprehensive guide explores the advanced techniques used by industry-leading digital artists. From initial sketch to final render, we cover the essential tools and mental models required to elevate your art to a professional standard.\n\nIntroduction\nDigital art is more than just using software; it is about understanding light, form, and composition in a virtual space. This resource breaks down complex workflows into manageable steps.\n\nKey Workflows\n1. Conceptualization: Build a cohesive silhouette and tonal foundation early.\n2. Value Blocking: Establish clear light-to-shadow hierarchy before adding fine texture.\n3. Refining Details: Direct viewer focus cleanly while preserving breathing space.\n4. Post-Processing: Final color grading and atmospheric pass.\n\nConclusion\nConsistency comes from structured critique and deliberate practice across each stage.",
            thumbnailUrl: getShatterImage(`know_${id || '1'}`),
            category: 'Design',
            user: {
              username: 'Expert_Creator',
              avatar: getShatterAvatar('expert'),
              displayName: 'Master Artist',
            },
            userId: 'u_expert',
            timestamp: Date.now() - 86400000 * 5,
            readTime: '12 min read',
            views: '5.2K',
          });
        }
      } catch (e) {
        console.error('Failed to fetch resource', e);
      } finally {
        setLoading(false);
      }
    };
    fetchResource();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#151820]">
        <Loader2 className="w-10 h-10 text-[#fb8a55] animate-spin" />
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#151820] text-center p-6">
        <FileText className="text-gray-500 mb-4" size={56} />
        <h2 className="text-2xl font-bold text-white mb-2">Resource Not Found</h2>
        <button
          type="button"
          onClick={() => navigate('/knowledge-book')}
          className="mt-5 bg-[#fb8a55] hover:bg-[#ffa070] text-[#14161e] px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider whitespace-nowrap transition-colors"
        >
          Back to Knowledge Book
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#151820] text-[#f4f4f5] font-sans pb-28">
      <TipModal isOpen={tipModalOpen} onClose={() => setTipModalOpen(false)} creatorName={resource.user.displayName} />

      {/* Top Sticky Bar */}
      <div className="sticky top-0 z-40 bg-[#1a1e28]/95 backdrop-blur-xl h-14 flex items-center px-4 md:px-8 justify-between shadow-sm">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-white text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        {actionNotice && (
          <div className="px-3.5 py-1.5 rounded-lg bg-[#fb8a55]/15 text-[#fb8a55] text-xs font-bold flex items-center gap-1.5">
            <Check size={14} />
            <span>{actionNotice}</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
              showNotice('Guide link copied');
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#232836] hover:bg-[#2d3344] text-xs font-bold text-gray-200 hover:text-white transition-colors whitespace-nowrap"
          >
            <Share2 size={14} />
            <span>Share</span>
          </button>
          <button
            type="button"
            onClick={() => setIsSaved(!isSaved)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
              isSaved ? 'bg-[#fb8a55] text-[#14161e]' : 'bg-[#232836] text-gray-200 hover:bg-[#2d3344]'
            }`}
          >
            <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto pt-8 px-4 md:px-8 space-y-8">
        {/* Hero Image */}
        <div className="w-full aspect-[21/9] rounded-2xl overflow-hidden shadow-xl relative bg-[#1a1e28]">
          <img
            src={resource.thumbnailUrl}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            alt={resource.title}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#151820]/95 via-[#151820]/35 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-300 tabular-nums">
              <span className="text-[#fb8a55] font-black uppercase tracking-wider">{resource.category}</span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <Clock size={13} /> {resource.readTime}
              </span>
            </div>
            <h1 className="text-2xl md:text-4xl font-black text-white tracking-tight leading-tight max-w-3xl">
              {resource.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Main Article */}
          <div className="flex-1 min-w-0 w-full space-y-6">
            <div className="bg-[#1a1e28] rounded-2xl p-6 md:p-10 space-y-8">
              <div className="text-gray-200 text-base leading-relaxed whitespace-pre-wrap">
                {resource.content}
              </div>

              <div className="pt-6 border-t border-white/5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => showNotice('Preparing PDF handbook download...')}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#fb8a55] hover:bg-[#ffa070] text-[#14161e] rounded-xl font-black text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
                >
                  <Download size={16} />
                  <span>Download PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print?.()}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#232836] hover:bg-[#2d3344] text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
                >
                  <Printer size={16} />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href).catch(() => {});
                    showNotice('Resource link copied to clipboard');
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#232836] hover:bg-[#2d3344] text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
                >
                  <Copy size={16} />
                  <span>Copy Link</span>
                </button>
              </div>
            </div>

            {/* Interactive Bar */}
            <div className="bg-[#1a1e28] rounded-2xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsLiked(!isLiked);
                    setHeat((h) => (isLiked ? h - 1 : h + 1));
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-black transition-colors whitespace-nowrap tabular-nums ${
                    isLiked ? 'bg-[#fb8a55] text-[#14161e]' : 'bg-[#232836] text-white hover:bg-[#2d3344]'
                  }`}
                >
                  <Flame size={18} fill={isLiked ? 'currentColor' : 'none'} />
                  <span>{heat.toLocaleString()}</span>
                </button>
                <div className="flex items-center gap-2 text-gray-300 text-xs font-bold uppercase tracking-wider">
                  <MessageCircle size={18} className="text-[#fb8a55]" />
                  <span>Discussion</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setTipModalOpen(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-pink-500/15 hover:bg-pink-500/25 text-pink-400 rounded-xl font-black text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
              >
                <Gift size={16} />
                <span>Support Author</span>
              </button>
            </div>

            <div className="bg-[#1a1e28] rounded-2xl p-6">
              <DiscussionSection initialComments={[]} />
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-full lg:w-[340px] space-y-6 shrink-0">
            <div className="bg-[#1a1e28] rounded-2xl p-6 space-y-5">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-wider">
                About the Author
              </h3>
              <div className="flex items-center gap-4">
                <img
                  src={resource.user.avatar}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#232836]"
                  alt={resource.user.displayName}
                />
                <div className="min-w-0">
                  <h4 className="font-bold text-white text-lg leading-tight truncate">
                    {resource.user.displayName}
                  </h4>
                  <p className="text-xs text-[#fb8a55] font-semibold flex items-center gap-1 mt-0.5">
                    <ShieldCheck size={13} /> Expert Contributor
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/profile/${resource.user.username}`)}
                className="w-full py-3 bg-[#fb8a55] hover:bg-[#ffa070] text-[#14161e] rounded-xl font-black text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
              >
                View Profile
              </button>
            </div>

            <div className="bg-[#1a1e28] rounded-2xl p-6 space-y-4">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-wider">
                Resource Stats
              </h3>
              <div className="space-y-3 text-sm tabular-nums">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 font-semibold flex items-center gap-2">
                    <Calendar size={14} /> Published
                  </span>
                  <span className="text-white font-bold">
                    {new Date(resource.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 font-semibold flex items-center gap-2">
                    <BookOpen size={14} /> Category
                  </span>
                  <span className="text-white font-bold">{resource.category}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 font-semibold flex items-center gap-2">
                    <UserIcon size={14} /> Views
                  </span>
                  <span className="text-white font-bold">{resource.views || '1.2K'}</span>
                </div>
              </div>
            </div>

            <div className="bg-[#1a1e28] rounded-2xl p-6 space-y-4">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-wider">
                Related Knowledge
              </h3>
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex gap-3 p-2 -mx-2 rounded-xl hover:bg-[#232836] group cursor-pointer transition-colors"
                    onClick={() => navigate(`/knowledge/res_${i}`)}
                  >
                    <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-[#232836]">
                      <img
                        src={getShatterImage(`know_rel_${i}`)}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        alt=""
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-white leading-snug mb-1 group-hover:text-[#fb8a55] transition-colors line-clamp-2">
                        Advanced Color Theory for Digital Painters #{i}
                      </h4>
                      <span className="text-[11px] text-gray-400 font-semibold">
                        Design · {6 + i * 2} min
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
