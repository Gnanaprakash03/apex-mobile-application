import { DivisionType } from '../types/apex';

export interface DivisionMetadata {
  key: DivisionType;
  name: string;
  description: string;
  icon: string; // MaterialCommunityIcons name
  color: string; // Premium visual-language color code
}

export const DIVISIONS: Record<DivisionType, DivisionMetadata> = {
  Physical: {
    key: 'Physical',
    name: 'Physical',
    description: 'Body mastery, physical training, nutrition, and recovery.',
    icon: 'dumbbell',
    color: '#00F5D4', // Cyan/Green (Mint Teal)
  },
  Social: {
    key: 'Social',
    name: 'Social',
    description: 'Relationships, connection, communication, and emotional resilience.',
    icon: 'account-group',
    color: '#3A82F6', // Blue (Steel Blue)
  },
  Discipline: {
    key: 'Discipline',
    name: 'Discipline',
    description: 'Willpower, habits, consistency, and resistance to distraction.',
    icon: 'shield-check',
    color: '#E05B5B', // Red (Matte Crimson)
  },
  Mental: {
    key: 'Mental',
    name: 'Mental',
    description: 'Cognitive state, sleep, mindfulness, and stress management.',
    icon: 'brain',
    color: '#F1C40F', // Yellow (Solar Gold)
  },
  Intellect: {
    key: 'Intellect',
    name: 'Intellect',
    description: 'Skill acquisition, reading, philosophy, and domain knowledge.',
    icon: 'lightbulb-on',
    color: '#FF9F1C', // Orange (Solar Orange)
  },
  Ambition: {
    key: 'Ambition',
    name: 'Ambition',
    description: 'Career progression, financial sovereignty, and long-term milestones.',
    icon: 'trending-up',
    color: '#8B5CF6', // Teal/Purple (Royal Violet)
  },
};

export const DIVISION_LIST = Object.values(DIVISIONS);
