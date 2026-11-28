import petByteImg from '../src/assets/images/pet_rusty_byte_1795358500233.jpg';
import petOwlImg from '../src/assets/images/pet_neon_owl_1795358499737.jpg';
import petCrabImg from '../src/assets/images/pet_volt_crab_1795358500179.jpg';
import petFoxImg from '../src/assets/images/pet_cyber_fox_1795358500118.jpg';
import petLynxImg from '../src/assets/images/pet_chrono_lynx_1795358500431.jpg';
import petDragonImg from '../src/assets/images/pet_quantum_dragon_1795358500234.jpg';

export interface PersonaCharacter {
  id: string;
  name: string;
  title: string;
  aesthetic: string;
  rank: string;
  arena: string;
  image: string;
  accent: string;
  rarity: string;
}

export const PERSONA_CHARACTERS: PersonaCharacter[] = [
  {
    id: 'cyber-fox',
    name: 'Kitsune V9',
    title: 'Neon Striker',
    aesthetic: 'Crimson Circuit',
    rank: 'S+ Vanguard',
    arena: 'Wild Hunt Arena',
    image: petFoxImg,
    accent: '#fb8a55',
    rarity: 'Epic',
  },
  {
    id: 'quantum-dragon',
    name: 'Aether Wyrm',
    title: 'Vault Guardian',
    aesthetic: 'Solar Obsidian',
    rank: 'Apex Grandmaster',
    arena: 'Dragon Spire',
    image: petDragonImg,
    accent: '#fbbf24',
    rarity: 'Legendary',
  },
  {
    id: 'chrono-lynx',
    name: 'Chrono Lynx',
    title: 'Drift Ranger',
    aesthetic: 'Violet Chrono',
    rank: 'Elite Tactician',
    arena: 'Cyber Grid',
    image: petLynxImg,
    accent: '#c084fc',
    rarity: 'Epic',
  },
  {
    id: 'neon-owl',
    name: 'Nocturne Owl',
    title: 'Signal Seer',
    aesthetic: 'Glacier Neon',
    rank: 'Oracle Tier II',
    arena: 'Night Lounge',
    image: petOwlImg,
    accent: '#22d3ee',
    rarity: 'Rare',
  },
  {
    id: 'volt-crab',
    name: 'Volt Claws',
    title: 'Shield Breaker',
    aesthetic: 'Emerald Pulse',
    rank: 'Bastion Rank A',
    arena: 'Prism Reef',
    image: petCrabImg,
    accent: '#34d399',
    rarity: 'Rare',
  },
  {
    id: 'rusty-byte',
    name: 'Byte Bot',
    title: 'Arcade Scout',
    aesthetic: 'Cobalt Spark',
    rank: 'Challenger III',
    arena: 'Shatter Core',
    image: petByteImg,
    accent: '#38bdf8',
    rarity: 'Starter',
  },
];

export function getUserPersonaCharacter(seed: string = 'user', levelSeed = 24): PersonaCharacter & { level: number } {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const base = PERSONA_CHARACTERS[hash % PERSONA_CHARACTERS.length];
  const level = Math.max(1, levelSeed || 12 + (hash % 48));
  return { ...base, level };
}
