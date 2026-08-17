import { EvaluationQuestion } from '../types/evaluation';

export const EVALUATION_QUESTIONS: EvaluationQuestion[] = [
  {
    id: 'physical',
    division: 'Physical',
    questionText: 'How would you describe your current physical lifestyle?',
    options: [
      { score: 1, label: 'Completely sedentary, poor nutrition, and irregular/shallow sleep.' },
      { score: 2, label: 'Occasional light exercise, inconsistent nutrition, and unstable sleep habits.' },
      { score: 3, label: 'Moderate activity, conscious diet choices, and average recovery.' },
      { score: 4, label: 'Structured weekly training, focused nutrition, and sound sleep recovery.' },
      { score: 5, label: 'Elite physical conditioning, optimized nutrition, and perfect sleep mastery.' },
    ],
  },
  {
    id: 'social',
    division: 'Social',
    questionText: 'How strong and consistent are your relationships and social interactions?',
    options: [
      { score: 1, label: 'Isolated or surrounded by toxic relationships; regular conflict or friction.' },
      { score: 2, label: 'Inconsistent communication; superficial connections with minimal support.' },
      { score: 3, label: 'Stable family and friendship links, but rare deep conversations.' },
      { score: 4, label: 'Strong supportive network, high emotional awareness, and active check-ins.' },
      { score: 5, label: 'Deep trusted bonds, exceptional communication, and a highly inspiring peer circle.' },
    ],
  },
  {
    id: 'discipline',
    division: 'Discipline',
    questionText: "When you decide to do something important, how consistently do you actually do it even when you don't feel like doing it?",
    options: [
      { score: 1, label: 'Almost never; guided entirely by immediate mood and comforts.' },
      { score: 2, label: 'Easily distracted; procrastinate and abandon hard tasks under pressure.' },
      { score: 3, label: 'Follow through occasionally, but require high effort and motivation.' },
      { score: 4, label: 'Highly consistent; follow through on plans despite internal friction.' },
      { score: 5, label: 'Absolute self-mastery; execution is independent of mood or circumstance.' },
    ],
  },
  {
    id: 'mental',
    division: 'Mental',
    questionText: 'How well do you handle stress, setbacks, and difficult emotions without losing control of your actions?',
    options: [
      { score: 1, label: 'Easily overwhelmed; stress or anger regularly disrupts choices and actions.' },
      { score: 2, label: 'React impulsively under pressure; take a long time to restore composure.' },
      { score: 3, label: 'Manage day-to-day stress, but lose focus during major life difficulties.' },
      { score: 4, label: 'Calm under pressure; rebound quickly from failures and emotional triggers.' },
      { score: 5, label: 'Unshakable composure; translate stress and adversity into deliberate focus.' },
    ],
  },
  {
    id: 'intellect',
    division: 'Intellect',
    questionText: 'How consistently are you learning, studying, reading, or developing useful skills?',
    options: [
      { score: 1, label: 'Stagnant; consume low-value content with no learning routines.' },
      { score: 2, label: 'Learn only when forced by work, school, or external demands.' },
      { score: 3, label: 'Occasional reading, courses, or practicing, but without a set schedule.' },
      { score: 4, label: 'Dedicated weekly study, skill practice, or educational reading.' },
      { score: 5, label: 'Lifelong mastery; daily active study, critical thinking, and skill cultivation.' },
    ],
  },
  {
    id: 'ambition',
    division: 'Ambition',
    questionText: 'How consistently are you taking meaningful action toward your important long-term goals?',
    options: [
      { score: 1, label: 'Live day-by-day with no clear long-term direction or vision.' },
      { score: 2, label: 'Have aspirations but make no concrete moves toward executing them.' },
      { score: 3, label: 'Take occasional action toward goals when motivation or urgency spikes.' },
      { score: 4, label: 'Make consistent weekly progress with clear, actionable milestones.' },
      { score: 5, label: 'Relentless daily execution toward highly defined long-term milestones.' },
    ],
  },
];
