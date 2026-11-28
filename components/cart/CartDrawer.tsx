import React, { useState, useEffect } from 'react';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SHATTER_IMAGES } from '../../utils/shatterMedia';

export interface CartItem {
    id: number | string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    variant?: string;
}

interface CartDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    incomingItem?: Omit<CartItem, 'quantity'> | null;
}

const DEFAULT_CART: CartItem[] = [
    { id: 1, name: 'Creator Hoodie', price: 45.00, quantity: 1, image: SHATTER_IMAGES.collectible, variant: 'Black / M' },
    { id: 2, name: 'Gaming Mousepad', price: 35.00, quantity: 2, image: SHATTER_IMAGES.gaming, variant: 'XL RGB' }
];

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose, incomingItem }) => {
    const navigate = useNavigate();
    const [items, setItems] = useState<CartItem[]>(DEFAULT_CART);

    useEffect(() => {
        if (!incomingItem) return;
        setItems(prev => {
            const idx = prev.findIndex(i => String(i.id) === String(incomingItem.id));
            if (idx >= 0) {
                return prev.map((i, k) => (k === idx ? { ...i, quantity: i.quantity + 1 } : i));
            }
            return [{ ...incomingItem, quantity: 1 }, ...prev];
        });
    }, [incomingItem]);

    const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const updateQuantity = (id: number | string, delta: number) => {
        setItems(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = Math.max(1, item.quantity + delta);
                return { ...item, quantity: newQty };
            }
            return item;
        }));
    };

    const removeItem = (id: number | string) => {
        setItems(prev => prev.filter(item => item.id !== id));
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="w-full max-w-md bg-dark-900 h-full relative z-10 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 border-l border-white/10">
                <div className="p-5 border-b border-white/10 flex justify-between items-center bg-[#17191d]">
                    <h2 className="text-lg font-black uppercase tracking-tight text-white flex items-center gap-2">
                        <ShoppingBag size={18} className="text-[#fb8a55]" /> Your Cart ({items.length})
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors">
                        <X size={22} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    {items.length === 0 ? (
                        <div className="text-center py-20">
                            <ShoppingBag size={48} className="mx-auto text-gray-600 mb-4" />
                            <p className="text-gray-400 text-sm">Your cart is empty.</p>
                            <button onClick={onClose} className="mt-4 text-[#fb8a55] font-bold hover:underline">Continue Shopping</button>
                        </div>
                    ) : (
                        items.map(item => (
                            <div key={item.id} className="flex gap-4 bg-[#17191d] p-3 rounded-[6px] border border-white/10 group">
                                <div className="w-20 h-20 bg-[#121316] rounded-[4px] overflow-hidden shrink-0">
                                    <img src={item.image} referrerPolicy="no-referrer" className="w-full h-full object-cover" alt={item.name} />
                                </div>
                                <div className="flex-1 flex flex-col justify-between min-w-0">
                                    <div className="flex justify-between items-start gap-2">
                                        <div className="min-w-0">
                                            <h4 className="font-bold text-white text-sm truncate">{item.name}</h4>
                                            <p className="text-xs text-gray-400">{item.variant || 'Digital Release'}</p>
                                        </div>
                                        <button onClick={() => removeItem(item.id)} className="text-gray-500 hover:text-red-400 transition-colors shrink-0">
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                    <div className="flex justify-between items-end">
                                        <div className="font-black text-white tabular-nums">${item.price.toFixed(2)}</div>
                                        <div className="flex items-center gap-3 bg-[#121316] rounded-[4px] p-1 border border-white/10">
                                            <button 
                                                onClick={() => updateQuantity(item.id, -1)} 
                                                className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white transition-colors"
                                            >
                                                <Minus size={13}/>
                                            </button>
                                            <span className="text-xs font-bold text-white w-4 text-center tabular-nums">{item.quantity}</span>
                                            <button 
                                                onClick={() => updateQuantity(item.id, 1)} 
                                                className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white transition-colors"
                                            >
                                                <Plus size={13}/>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {items.length > 0 && (
                    <div className="p-5 bg-[#17191d] border-t border-white/10">
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">Subtotal</span>
                            <span className="text-xl font-black text-white tabular-nums">${total.toFixed(2)}</span>
                        </div>
                        <button 
                            onClick={() => { onClose(); navigate('/collection/checkout'); }}
                            className="w-full bg-[#fb8a55] hover:bg-[#ffa57a] text-black font-black py-3.5 rounded-[5px] text-xs uppercase tracking-widest shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                        >
                            Checkout <ArrowRight size={16} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
