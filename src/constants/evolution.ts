export interface EvolutionStage {
  level: number;
  name: string;
  minXp: number;
  minOvr: number;
  description: string;
  assetKeyPlaceholder: string;
  unlockableThemeKey?: string;
}

export const EVOLUTION_STAGES: EvolutionStage[] = [
  {
    level: 1,
    name: 'Awakened',
    minXp: 0,
    minOvr: 0,
    description: 'A spark of intent ignites. Unshaped, but filled with latent potential.',
    assetKeyPlaceholder: 'stage_01_formless',
    unlockableThemeKey: 'theme_01_awakened',
  },
  {
    level: 2,
    name: 'Driven',
    minXp: 100,
    minOvr: 15,
    description: 'Momentum begins to build. Action starts to form structure.',
    assetKeyPlaceholder: 'stage_02_driven',
    unlockableThemeKey: 'theme_02_driven',
  },
  {
    level: 3,
    name: 'Disciplined',
    minXp: 300,
    minOvr: 25,
    description: 'Routine solidifies into armor. Consistency defeats friction.',
    assetKeyPlaceholder: 'stage_03_disciplined',
    unlockableThemeKey: 'theme_03_disciplined',
  },
  {
    level: 4,
    name: 'Forged',
    minXp: 600,
    minOvr: 35,
    description: 'Temperance through daily fire. Sharp geometric edges emerge.',
    assetKeyPlaceholder: 'stage_04_forged',
    unlockableThemeKey: 'theme_04_forged',
  },
  {
    level: 5,
    name: 'Warrior',
    minXp: 1000,
    minOvr: 45,
    description: 'Strength becomes second nature. Deliberate execution in all conditions.',
    assetKeyPlaceholder: 'stage_05_warrior',
    unlockableThemeKey: 'theme_05_warrior',
  },
  {
    level: 6,
    name: 'Predator',
    minXp: 1500,
    minOvr: 55,
    description: 'Sights locked on targets. Efficient energy, lethal focus.',
    assetKeyPlaceholder: 'stage_06_predator',
    unlockableThemeKey: 'theme_06_predator',
  },
  {
    level: 7,
    name: 'Elite',
    minXp: 2100,
    minOvr: 65,
    description: 'Mastery across all fields. Balanced capability across human dimensions.',
    assetKeyPlaceholder: 'stage_07_elite',
    unlockableThemeKey: 'theme_07_elite',
  },
  {
    level: 8,
    name: 'Ascendant',
    minXp: 2800,
    minOvr: 75,
    description: 'Surpassing normal limits. Operating in a flow state of high capability.',
    assetKeyPlaceholder: 'stage_08_ascendant',
    unlockableThemeKey: 'theme_08_ascendant',
  },
  {
    level: 9,
    name: 'APEX',
    minXp: 3600,
    minOvr: 85,
    description: 'Peak human capability achieved. Geometric monolith in absolute balance.',
    assetKeyPlaceholder: 'stage_09_apex',
    unlockableThemeKey: 'theme_09_apex',
  },
];
