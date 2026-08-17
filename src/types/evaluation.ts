import { DivisionType } from './apex';

export interface EvaluationOption {
  score: number;
  label: string;
}

export interface EvaluationQuestion {
  id: string;
  division: DivisionType;
  questionText: string;
  options: EvaluationOption[];
}
