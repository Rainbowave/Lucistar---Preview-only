import { SHATTER_IMAGES, getShatterAvatar } from '../utils/shatterMedia';

export interface Commission {
  id: number;
  title: string;
  description: string;
  artist: { username: string; avatar: string };
  price: number;
  rating: number;
  reviews: number;
  deliveryTime: string;
  image: string;
  tags: string[];
  category: string;
  requirements: string[];
}

export type CommissionOrderStatus = 'active' | 'previous';

export interface CommissionOrderDeliverable {
  id: string;
  name: string;
  previewUrl: string;
  uploadedAt: string;
}

export interface CommissionOrder {
  orderId: string;
  commissionId: number;
  title: string;
  artist: { username: string; avatar: string };
  packageTier: 'Basic' | 'Standard' | 'Premium';
  price: number;
  deliveryTime: string;
  coverImage: string;
  status: CommissionOrderStatus;
  stageLabel: string;
  orderDate: string;
  canReorder: boolean;
  requirements: string[];
  acceptedInChat?: boolean;
  provideAsPersona?: boolean;
  personaApplied?: boolean;
  sentContent?: CommissionOrderDeliverable[];
}

const PERSONA_STORAGE_KEY = 'lucisin_active_persona_v1';

const ORDERS_STORAGE_KEY = 'lucisin_commission_orders_v1';

const mockCommissions: Commission[] = [
  {
    id: 1,
    title: 'Custom Character Illustration',
    description: 'Full-color stylized character portrait or full-body sheet with atmospheric lighting and layered PSD source.',
    artist: { username: 'Sarah_Noir', avatar: getShatterAvatar('comm_artist_1') },
    price: 50,
    rating: 4.9,
    reviews: 128,
    deliveryTime: '3-5 days',
    image: SHATTER_IMAGES.comic,
    tags: ['Illustration', 'Character Design'],
    category: 'Digital Art',
    requirements: [
      'Provide 2-3 visual reference images or moodboard links',
      'Specify pose, expression, and palette preferences',
      'Confirm personal vs. commercial usage license',
    ],
  },
  {
    id: 2,
    title: 'Creator Emotes & Animated Badges',
    description: 'Custom expressive stream emote pack (112px / 56px / 28px) plus subscriber loyalty badges.',
    artist: { username: 'VoltCraft', avatar: getShatterAvatar('comm_artist_2') },
    price: 35,
    rating: 4.8,
    reviews: 84,
    deliveryTime: '1-2 days',
    image: SHATTER_IMAGES.collectible,
    tags: ['Emotes', 'Streaming'],
    category: 'Digital Art',
    requirements: [
      'List 4 desired expressions or reactions (Hype, Blush, GG, Spark)',
      'Upload character mascot or avatar reference sheet',
      'Select static PNG or animated WebM output format',
    ],
  },
  {
    id: 3,
    title: 'Neon Cyberpunk Environment Concept',
    description: 'High-resolution widescreen backdrop designed for splash screens, banners, and music visuals.',
    artist: { username: 'Marcus_3D', avatar: getShatterAvatar('comm_artist_3') },
    price: 120,
    rating: 5.0,
    reviews: 42,
    deliveryTime: '7-10 days',
    image: SHATTER_IMAGES.city,
    tags: ['Concept Art', 'Landscape'],
    category: 'Digital Art',
    requirements: [
      'Choose target aspect ratio (16:9 widescreen or 21:9 ultrawide)',
      'Describe architectural theme and primary neon accent hue',
      'Note any logo safe-zone placement needed in foreground',
    ],
  },
  {
    id: 4,
    title: '3D Vtuber Avatar & Rigging',
    description: 'Clean VRM / BlendShape rig ready for VSeeFace, Warudo, and motion-tracked streams.',
    artist: { username: 'KiraStudio', avatar: getShatterAvatar('comm_artist_4') },
    price: 185,
    rating: 4.9,
    reviews: 63,
    deliveryTime: '10-14 days',
    image: SHATTER_IMAGES.studio,
    tags: ['3D Modeling', 'VRM Rig'],
    category: '3D Modeling',
    requirements: [
      'Front & side turnaround concept art in flat lighting',
      'List up to 5 facial toggle expressions for hotkeys',
      'Confirm target app (VSeeFace, Blender FBX, or Unity VRM)',
    ],
  },
  {
    id: 5,
    title: 'Synthwave Outro & Stream Stinger',
    description: 'Custom master track + synchronized transitions tailored to your channel pacing.',
    artist: { username: 'Elena_Beats', avatar: getShatterAvatar('comm_artist_5') },
    price: 65,
    rating: 4.9,
    reviews: 51,
    deliveryTime: '2-4 days',
    image: SHATTER_IMAGES.music,
    tags: ['Music', 'Stinger Audio'],
    category: 'Music',
    requirements: [
      'Share 2 reference tracks for tempo (BPM) and vibe',
      'Confirm final loop duration (15s stinger or 60s outro)',
      'Specify WAV 24-bit stereo or split stems preference',
    ],
  },
  {
    id: 6,
    title: 'Crystal Shader & Trailer Edit',
    description: '60fps beat-synced montage cut with color grade and custom kinetic title cards.',
    artist: { username: 'David_VFX', avatar: getShatterAvatar('comm_artist_6') },
    price: 90,
    rating: 4.7,
    reviews: 39,
    deliveryTime: '4-6 days',
    image: SHATTER_IMAGES.crystal,
    tags: ['Video Editing', 'Motion GFX'],
    category: 'Video Editing',
    requirements: [
      'Upload raw clips or cloud folder link (1080p/4K)',
      'Provide exact headline copy and brand font/palette',
      'Select vertical 9:16 short or 16:9 feature edit',
    ],
  },
];

const INITIAL_ORDERS: CommissionOrder[] = [
  {
    orderId: 'ORD-8421',
    commissionId: 1,
    title: 'Custom Character Illustration',
    artist: mockCommissions[0].artist,
    packageTier: 'Standard',
    price: 50,
    deliveryTime: '3-5 days',
    coverImage: mockCommissions[0].image,
    status: 'active',
    stageLabel: 'Lineart In Progress',
    orderDate: 'Nov 23',
    canReorder: false,
    requirements: mockCommissions[0].requirements,
    acceptedInChat: true,
  },
  {
    orderId: 'ORD-8419',
    commissionId: 4,
    title: '3D Vtuber Avatar & Rigging',
    artist: mockCommissions[3].artist,
    packageTier: 'Premium',
    price: 277,
    deliveryTime: '10-14 days',
    coverImage: mockCommissions[3].image,
    status: 'active',
    stageLabel: 'Awaiting Brief Confirmation',
    orderDate: 'Nov 24',
    canReorder: false,
    requirements: mockCommissions[3].requirements,
    acceptedInChat: false,
  },
  {
    orderId: 'ORD-8304',
    commissionId: 2,
    title: 'Creator Emotes & Animated Badges',
    artist: mockCommissions[1].artist,
    packageTier: 'Standard',
    price: 35,
    deliveryTime: '1-2 days',
    coverImage: mockCommissions[1].image,
    status: 'previous',
    stageLabel: 'Delivered',
    orderDate: 'Nov 12',
    canReorder: true,
    requirements: mockCommissions[1].requirements,
    acceptedInChat: true,
  },
  {
    orderId: 'ORD-8250',
    commissionId: 3,
    title: 'Neon Cyberpunk Environment Concept',
    artist: mockCommissions[2].artist,
    packageTier: 'Premium',
    price: 180,
    deliveryTime: '7-10 days',
    coverImage: mockCommissions[2].image,
    status: 'previous',
    stageLabel: 'Completed · 5.0 ★',
    orderDate: 'Oct 28',
    canReorder: true,
    requirements: mockCommissions[2].requirements,
    acceptedInChat: true,
  },
  {
    orderId: 'ORD-8192',
    commissionId: 5,
    title: 'Synthwave Outro & Stream Stinger',
    artist: mockCommissions[4].artist,
    packageTier: 'Standard',
    price: 65,
    deliveryTime: '2-4 days',
    coverImage: mockCommissions[4].image,
    status: 'previous',
    stageLabel: 'Completed · Ready for Reorder',
    orderDate: 'Oct 14',
    canReorder: true,
    requirements: mockCommissions[4].requirements,
    acceptedInChat: true,
  },
];

function loadStoredOrders(): CommissionOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return INITIAL_ORDERS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_ORDERS;
  } catch {
    return INITIAL_ORDERS;
  }
}

function saveStoredOrders(orders: CommissionOrder[]) {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // ignore storage quota errors
  }
}

export const commissionsService = {
  getCommissions: async (): Promise<Commission[]> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(mockCommissions), 250);
    });
  },
  getCommissionById: (id: number | string): Commission | undefined => {
    return mockCommissions.find((c) => c.id.toString() === id.toString());
  },
  searchCommissions: async (query: string): Promise<Commission[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const lowerQuery = query.toLowerCase();
        resolve(
          mockCommissions.filter(
            (c) =>
              c.title.toLowerCase().includes(lowerQuery) ||
              c.artist.username.toLowerCase().includes(lowerQuery) ||
              c.tags.some((t) => t.toLowerCase().includes(lowerQuery))
          )
        );
      }, 200);
    });
  },
  getOrders: (): CommissionOrder[] => {
    return loadStoredOrders();
  },
  acceptOrder: (payload: {
    orderId?: string;
    commissionId: number;
    title: string;
    artist: { username: string; avatar: string };
    packageTier: 'Basic' | 'Standard' | 'Premium';
    price: number;
    deliveryTime: string;
    coverImage: string;
    requirements: string[];
    provideAsPersona?: boolean;
  }): CommissionOrder => {
    const current = loadStoredOrders();
    const existingIdx = payload.orderId
      ? current.findIndex((o) => o.orderId === payload.orderId)
      : -1;
    const existing = existingIdx >= 0 ? current[existingIdx] : undefined;

    const acceptedOrder: CommissionOrder = {
      orderId: payload.orderId || `ORD-${Math.floor(8500 + Math.random() * 1400)}`,
      commissionId: payload.commissionId,
      title: payload.title,
      artist: payload.artist,
      packageTier: payload.packageTier,
      price: payload.price,
      deliveryTime: payload.deliveryTime,
      coverImage: payload.coverImage,
      status: 'active',
      stageLabel: 'Accepted · In Progress',
      orderDate: 'Today',
      canReorder: false,
      requirements: payload.requirements,
      acceptedInChat: true,
      provideAsPersona: payload.provideAsPersona ?? existing?.provideAsPersona ?? false,
      personaApplied: existing?.personaApplied ?? false,
      sentContent: existing?.sentContent ?? [],
    };

    const updated =
      existingIdx >= 0
        ? current.map((o, i) => (i === existingIdx ? acceptedOrder : o))
        : [acceptedOrder, ...current];

    saveStoredOrders(updated);
    return acceptedOrder;
  },
  addOrderDeliverable: (
    orderId: string,
    deliverable: { name: string; previewUrl: string }
  ): CommissionOrder[] => {
    const current = loadStoredOrders();
    const item: CommissionOrderDeliverable = {
      id: `del-${Date.now()}`,
      name: deliverable.name,
      previewUrl: deliverable.previewUrl,
      uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const updated = current.map((o) =>
      o.orderId === orderId
        ? {
            ...o,
            stageLabel: o.status === 'active' ? 'Deliverable Sent' : o.stageLabel,
            sentContent: [item, ...(o.sentContent || [])],
          }
        : o
    );
    saveStoredOrders(updated);
    return updated;
  },
  applyOrderAsPersona: (
    orderId: string,
    customImageUrl?: string
  ): { orders: CommissionOrder[]; personaUrl: string } => {
    const current = loadStoredOrders();
    const target = current.find((o) => o.orderId === orderId);
    const personaUrl =
      customImageUrl ||
      target?.sentContent?.[0]?.previewUrl ||
      target?.coverImage ||
      SHATTER_IMAGES.comic;

    const updated = current.map((o) =>
      o.orderId === orderId ? { ...o, personaApplied: true, provideAsPersona: true } : o
    );
    saveStoredOrders(updated);

    try {
      localStorage.setItem(
        PERSONA_STORAGE_KEY,
        JSON.stringify({
          orderId,
          title: target?.title || 'Commission Persona',
          imageUrl: personaUrl,
          appliedAt: new Date().toISOString(),
        })
      );
      const rawUser = localStorage.getItem('user');
      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        localStorage.setItem(
          'user',
          JSON.stringify({
            ...parsed,
            avatarUrl: personaUrl,
          })
        );
      }
      window.dispatchEvent(new CustomEvent('lucisin_user_updated'));
    } catch {
      // ignore storage errors
    }

    return { orders: updated, personaUrl };
  },
};

