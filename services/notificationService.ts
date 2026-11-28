import { getShatterAvatar, SHATTER_IMAGES } from '../utils/shatterMedia';

export type NotificationType =
  | 'recommendation'
  | 'intimacy'
  | 'like'
  | 'comment'
  | 'subscription'
  | 'gift'
  | 'upload'
  | 'reach'
  | 'message'
  | 'system';

export interface AppNotification {
  id: string;
  type: NotificationType;
  category: 'recommendation' | 'intimacy' | 'social' | 'performance';
  user?: string;
  avatar?: string;
  title?: string;
  content: string;
  reasonTag?: string;
  time: string;
  read: boolean;
  image?: string;
  targetPath?: string;
  metadata?: {
    amount?: string;
    reachCount?: string;
    heatScore?: string;
    circleName?: string;
  };
}

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-rec-heat-1',
    type: 'recommendation',
    category: 'recommendation',
    user: 'NeonRider',
    avatar: getShatterAvatar('neonrider'),
    title: 'Recommended · Prided Creator Heat Match',
    content: 'trending tonight — based on Prided creators you gave Heat to recently.',
    reasonTag: 'Prided · Heat Match',
    time: '4m ago',
    read: false,
    image: SHATTER_IMAGES.city,
    targetPath: '/profile/neonrider',
    metadata: { heatScore: '4.8K Heat' },
  },
  {
    id: 'notif-intimacy-1',
    type: 'intimacy',
    category: 'intimacy',
    user: 'AuraFlux',
    avatar: getShatterAvatar('auraflux'),
    title: 'Intimacy Circle Update',
    content: 'shared a private backstage gallery inside your Intimacy Circle.',
    reasonTag: 'Intimacy Circle',
    time: '9m ago',
    read: false,
    image: SHATTER_IMAGES.portrait,
    targetPath: '/intimacy',
    metadata: { circleName: 'Inner Sanctum' },
  },
  {
    id: 'notif-rec-upload-1',
    type: 'recommendation',
    category: 'recommendation',
    user: 'Vespera',
    avatar: getShatterAvatar('vespera'),
    title: 'Recommended Upload · Prided Creator',
    content: 'uploaded "Velvet Neon Frames" — matches creators you Prided & heated this week.',
    reasonTag: 'Prided · New Upload',
    time: '18m ago',
    read: false,
    image: SHATTER_IMAGES.studio,
    targetPath: '/profile/vespera',
    metadata: { reachCount: '12.4K' },
  },
  {
    id: 'notif-intimacy-2',
    type: 'intimacy',
    category: 'intimacy',
    user: 'KaiNeon',
    avatar: getShatterAvatar('kaineon'),
    title: 'Intimacy Live Prompt',
    content: 'opened a 1-on-1 Intimacy voice & Q&A room for close circle members.',
    reasonTag: 'Intimacy Live',
    time: '32m ago',
    read: false,
    image: SHATTER_IMAGES.creative,
    targetPath: '/intimacy',
    metadata: { circleName: 'Afterhours' },
  },
  {
    id: 'notif-rec-heat-2',
    type: 'recommendation',
    category: 'recommendation',
    user: 'JadeSiren',
    avatar: getShatterAvatar('jadesiren'),
    title: 'Recommended · High Heat Similarity',
    content: 'dropped a new Ticket Short — suggested from Prided creators you put Heat on.',
    reasonTag: 'Prided · Heat Match',
    time: '1h ago',
    read: true,
    image: SHATTER_IMAGES.crystal,
    targetPath: '/profile/jadesiren',
    metadata: { heatScore: '9.2K Heat' },
  },
  {
    id: 'notif-social-1',
    type: 'gift',
    category: 'social',
    user: 'NadiaSky',
    avatar: getShatterAvatar('nadiasky'),
    content: 'sent you an Arcade Power-Up tip',
    time: '2h ago',
    read: true,
    image: SHATTER_IMAGES.collectible,
    targetPath: '/profile/nadiasky',
    metadata: { amount: '+250' },
  },
  {
    id: 'notif-perf-1',
    type: 'upload',
    category: 'performance',
    user: 'CreativeSoul',
    avatar: getShatterAvatar('creativesoul'),
    content: 'Your latest collection upload finished HD processing and is live in Explore.',
    time: '3h ago',
    read: true,
    image: SHATTER_IMAGES.arena,
    targetPath: '/collection',
    metadata: { reachCount: '6.1K' },
  },
];
