import type { EvaluateCandidateResponseOutput } from '@/ai/flows/evaluate-candidate-response';

export type Evaluation = EvaluateCandidateResponseOutput['evaluation'];

export interface Question {
  text: string;
  type: 'technical' | 'hr';
}

export interface Answer {
  question: Question;
  transcript: string;
  evaluation: Evaluation | null;
  suggestedAnswer: string | null;
}

export interface InterviewSession {
  id: string;
  date: number;
  resumeText: string;
  questions: Question[];
  answers: Answer[];
  status: 'active' | 'completed';
}
