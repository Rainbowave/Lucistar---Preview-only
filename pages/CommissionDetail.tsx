
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Palette, ArrowLeft, Star, Clock, ShieldCheck, MessageSquare, Share2, Heart, ExternalLink, Zap, Upload, Image as ImageIcon } from 'lucide-react';
import { commissionsService, Commission } from '../services/commissionsService';
import { CommissionCard } from '../components/commissions/CommissionCard';
import { getShatterAvatar, getShatterImage } from '../utils/shatterMedia';

export default function CommissionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [commission, setCommission] = useState<Commission | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState('Standard');
  const [provideAsPersona, setProvideAsPersona] = useState(false);
  const [related, setRelated] = useState<Commission[]>([]);

  useEffect(() => {
    const loadDetail = async () => {
      setLoading(true);
      try {
        const results = await commissionsService.getCommissions();
        const found = results.find(c => c.id.toString() === id);
        setCommission(found || null);
        setRelated(results.filter(c => c.id.toString() !== id).slice(0, 4));
      } catch (error) {
        console.error('Failed to load commission detail:', error);
      } finally {
        setLoading(false);
      }
    };
    loadDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-dark-900">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!commission) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-dark-900 text-white">
        <Palette size={64} className="text-gray-500 mb-4" />
        <h2 className="text-2xl font-black uppercase tracking-tighter">Commission Not Found</h2>
        <button 
          onClick={() => navigate('/commissions')}
          className="mt-6 px-6 py-2 bg-brand-mixed rounded-[5px] font-black text-xs uppercase tracking-widest"
        >
          Back to Commissions
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#151820] pb-24">
      {/* Detail Header */}
      <div className="relative h-[400px] overflow-hidden">
        <img src={commission.image} className="w-full h-full object-cover" alt={commission.title} referrerPolicy="no-referrer" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#151820] via-[#151820]/45 to-transparent" />
        
        <div className="absolute top-8 left-8">
          <button 
            type="button"
            onClick={() => navigate(-1)}
            className="w-10 h-10 bg-black/45 backdrop-blur-md rounded-[5px] flex items-center justify-center text-white hover:bg-white/15 transition-all cursor-pointer"
          >
            <ArrowLeft size={20} />
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 -mt-32 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-[#1a1e28] rounded-[6px] p-8 shadow-2xl">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2.5 py-0.5 bg-[#fb8a55]/15 text-[#fb8a55] rounded-[5px] text-[10px] font-black uppercase tracking-widest">
                      {commission.category}
                    </span>
                  </div>
                  <h1 className="text-3xl font-black text-white uppercase tracking-tighter leading-tight mb-4">
                    {commission.title}
                  </h1>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" className="p-2.5 bg-[#232836] rounded-[5px] text-gray-300 hover:text-white transition-all cursor-pointer">
                    <Share2 size={18} />
                  </button>
                  <button type="button" className="p-2.5 bg-[#232836] rounded-[5px] text-gray-300 hover:text-white transition-all cursor-pointer">
                    <Heart size={18} />
                  </button>
                </div>
              </div>

              {/* Package Selectors */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                {['Basic', 'Standard', 'Premium'].map((pkg) => (
                    <button
                        type="button"
                        key={pkg}
                        onClick={() => setSelectedPackage(pkg)}
                        className={`p-4 rounded-[5px] transition-all text-left flex flex-col gap-1 cursor-pointer ${
                            selectedPackage === pkg 
                                ? 'bg-[#fb8a55]/15 ring-1 ring-[#fb8a55] shadow-[0_0_15px_rgba(251,138,85,0.2)] text-white' 
                                : 'bg-[#232836] text-gray-400 hover:text-white hover:bg-[#2a3041]'
                        }`}
                    >
                        <span className="text-[10px] uppercase font-black tracking-widest">{pkg}</span>
                        <span className="text-sm font-bold tabular-nums">
                            ${pkg === 'Basic' ? Math.floor(commission.price * 0.6) : pkg === 'Premium' ? Math.floor(commission.price * 1.5) : commission.price}
                        </span>
                    </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-[#232836] p-4 rounded-[5px] text-center">
                  <div className="flex items-center justify-center gap-1.5 text-yellow-500 mb-1">
                    <Star size={16} fill="currentColor" />
                    <span className="text-sm font-black tabular-nums">{commission.rating}</span>
                  </div>
                  <div className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{commission.reviews} Reviews</div>
                </div>
                <div className="bg-[#232836] p-4 rounded-[5px] text-center">
                  <div className="flex items-center justify-center gap-1.5 text-white mb-1">
                    <Clock size={16} />
                    <span className="text-sm font-black">{commission.deliveryTime}</span>
                  </div>
                  <div className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Est. Delivery</div>
                </div>
                <div className="bg-[#232836] p-4 rounded-[5px] text-center">
                  <div className="flex items-center justify-center gap-1.5 text-[#fb8a55] mb-1">
                    <ShieldCheck size={16} />
                    <span className="text-sm font-black">Secure</span>
                  </div>
                  <div className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Transaction</div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-black text-white uppercase tracking-widest mb-4">Description</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    {selectedPackage === 'Basic' && `A streamlined version of ${commission.title.toLowerCase()} focused on core ideas and fast delivery. Ideal for personal use and quick sketches. Includes 1 round of initial revision to ensure accuracy.`}
                    {selectedPackage === 'Standard' && `Professional ${commission.title.toLowerCase()} tailored to your specific needs. I provide high-quality results with attention to detail and up to 3 revision rounds to ensure your complete satisfaction. Deliverables include high-resolution files.`}
                    {selectedPackage === 'Premium' && `The ultimate package for ${commission.title.toLowerCase()}. Includes ultra-high resolution, priority delivery, source files, full commercial rights, and up to 5 revision rounds for absolute perfection.`}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {commission.tags.map(tag => (
                    <span key={tag} className="px-3 py-1 bg-[#232836] text-gray-300 rounded-[5px] text-[10px] font-bold uppercase tracking-widest">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Artist Work Section in Main Content */}
            <div className="bg-[#1a1e28] rounded-[6px] p-8">
              <h3 className="text-xs font-black text-white uppercase tracking-widest mb-2">Artist Work ({selectedPackage})</h3>
              <p className="text-xs text-gray-500 mb-6">Examples of the quality, style, and finish you can expect from the {selectedPackage} package.</p>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {(selectedPackage === 'Basic' ? [
                    getShatterImage(`${commission.id}_basic1`),
                    getShatterImage(`${commission.id}_basic2`),
                    getShatterImage(`${commission.id}_basic3`)
                ] : selectedPackage === 'Premium' ? [
                    getShatterImage(`${commission.id}_prem1`),
                    getShatterImage(`${commission.id}_prem2`),
                    getShatterImage(`${commission.id}_prem3`),
                    getShatterImage(`${commission.id}_prem4`)
                ] : [
                    getShatterImage(`${commission.id}_std1`),
                    getShatterImage(`${commission.id}_std2`),
                    getShatterImage(`${commission.id}_std3`)
                ]).map((imgSrc, idx) => (
                    <div key={idx} className="relative aspect-video rounded-[5px] overflow-hidden border border-white/5 group">
                        <img src={imgSrc} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={`${selectedPackage} Example ${idx + 1}`} referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors pointer-events-none" />
                    </div>
                ))}
              </div>
            </div>

            {/* Reviews Section Placeholder */}
            <div className="bg-[#1a1e28] rounded-[6px] p-8">
              <h3 className="text-xs font-black text-white uppercase tracking-widest mb-6">Client Reviews</h3>
              <div className="space-y-6">
                {[1, 2].map(i => (
                  <div key={i} className="flex gap-4 pb-6 last:pb-0">
                    <img src={getShatterAvatar(`comm_usr_${i}`)} referrerPolicy="no-referrer" className="w-10 h-10 rounded-[5px] object-cover" alt="" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-black text-white uppercase tracking-wider">Client {i}</span>
                        <div className="flex text-yellow-500">
                          {Array.from({ length: 5 }).map((_, j) => <Star key={j} size={10} fill="currentColor" />)}
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 leading-normal font-normal">"Amazing work! Exceeded my expectations in every way. Highly recommended for any professional project."</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Purchase Card */}
            <div className="bg-[#1a1e28] rounded-[6px] p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <span className="text-[10px] font-black text-[#fb8a55] uppercase tracking-widest">{selectedPackage} Price</span>
                <span className="text-3xl font-black text-white tabular-nums">
                    ${(selectedPackage === 'Basic' ? Math.floor(commission.price * 0.6) : selectedPackage === 'Premium' ? Math.floor(commission.price * 1.5) : commission.price) + (provideAsPersona ? 25 : 0)}
                </span>
              </div>

              <div className="space-y-3 mb-5">
                <div className="flex items-center gap-2 text-xs text-[#fb8a55] font-bold">
                  <Zap size={14} fill="currentColor" />
                  <span>{selectedPackage} Package Included</span>
                </div>
                <div className="text-[10px] text-gray-400 font-medium space-y-1">
                  <p>• High-resolution source files</p>
                  <p>• {selectedPackage === 'Basic' ? '1' : selectedPackage === 'Premium' ? '5' : '3'} Initial revisions included</p>
                  <p>• Commercial use rights license</p>
                </div>
              </div>

              {/* Provide as Persona Add-on Option */}
              <button
                type="button"
                onClick={() => setProvideAsPersona((v) => !v)}
                className={`w-full mb-5 p-3.5 rounded-[5px] text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                  provideAsPersona
                    ? 'bg-pink-500/20 text-white ring-1 ring-pink-400'
                    : 'bg-[#232836] text-gray-300 hover:bg-[#2a3041]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-black uppercase tracking-wider text-pink-300">
                    Provide as Persona
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5">
                    Deliver rigged &amp; ready to apply as your active Persona
                  </div>
                </div>
                <span className="px-2 py-1 rounded-[4px] bg-pink-500/25 text-pink-200 text-[10px] font-black tabular-nums shrink-0">
                  {provideAsPersona ? 'Added +$25' : '+$25'}
                </span>
              </button>

              <button 
                type="button"
                onClick={() => {
                  const basePrice = selectedPackage === 'Basic' ? Math.floor(commission.price * 0.6) : selectedPackage === 'Premium' ? Math.floor(commission.price * 1.5) : commission.price;
                  const computedPrice = basePrice + (provideAsPersona ? 25 : 0);
                  navigate(`/chat?commissionId=${commission.id}`, {
                    state: {
                      commissionOrder: {
                        commissionId: commission.id,
                        title: commission.title,
                        artist: commission.artist,
                        packageTier: selectedPackage as 'Basic' | 'Standard' | 'Premium',
                        price: computedPrice,
                        deliveryTime: commission.deliveryTime,
                        image: commission.image,
                        requirements: commission.requirements,
                        provideAsPersona,
                      },
                    },
                  });
                }}
                className="w-full py-4 bg-[#fb8a55] hover:bg-[#ffa57a] rounded-[5px] text-black font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-[#fb8a55]/20 transition-all mb-3 cursor-pointer"
              >
                Continue Booking
              </button>
              
              <button 
                type="button"
                onClick={() => {
                  const basePrice = selectedPackage === 'Basic' ? Math.floor(commission.price * 0.6) : selectedPackage === 'Premium' ? Math.floor(commission.price * 1.5) : commission.price;
                  const computedPrice = basePrice + (provideAsPersona ? 25 : 0);
                  navigate(`/chat?commissionId=${commission.id}`, {
                    state: {
                      commissionOrder: {
                        commissionId: commission.id,
                        title: commission.title,
                        artist: commission.artist,
                        packageTier: selectedPackage as 'Basic' | 'Standard' | 'Premium',
                        price: computedPrice,
                        deliveryTime: commission.deliveryTime,
                        image: commission.image,
                        requirements: commission.requirements,
                        provideAsPersona,
                      },
                    },
                  });
                }}
                className="w-full py-3 bg-[#232836] hover:bg-[#2a3041] rounded-[5px] text-white font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare size={16} /> Contact Artist
              </button>
            </div>

            {/* Artist Detail Card */}
            <div className="bg-[#1a1e28] rounded-[6px] p-6">
              <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-4">About the Artist</h3>
              <div className="flex items-center gap-4 mb-4">
                <img src={commission.artist.avatar} referrerPolicy="no-referrer" className="w-14 h-14 rounded-[5px] object-cover" alt="" />
                <div>
                  <p className="text-sm font-black text-white uppercase tracking-tighter">{commission.artist.username}</p>
                  <p className="text-[9px] text-[#fb8a55] font-bold uppercase tracking-widest">Elite Creator</p>
                </div>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed mb-6">
                Professional creative with 8+ years of experience in {commission.category.toLowerCase()}. 
                Passionate about bringing unique visions to life.
              </p>
              <button 
                type="button"
                onClick={() => navigate(`/profile/${commission.artist.username}`)}
                className="w-full py-3 bg-[#232836] hover:bg-[#2d3345] rounded-[5px] text-gray-300 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
              >
                View Profile
              </button>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
            <div className="mt-16">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Related Commissions</h2>
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">More works like this</p>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {related.map((relComm) => (
                        <CommissionCard key={relComm.id} commission={relComm} />
                    ))}
                </div>
            </div>
        )}
      </div>
    </div>
  );
}
