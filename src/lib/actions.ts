'use server';

import { generatePersonalizedQuestions } from '@/ai/flows/generate-personalized-interview-questions';
import type { EvaluateCandidateResponseInput } from '@/ai/flows/evaluate-candidate-response';
import { evaluateCandidateResponse } from '@/ai/flows/evaluate-candidate-response';

export async function startInterviewAction(resumeText: string) {
  try {
    const questions = await generatePersonalizedQuestions({ resumeText });
    return questions;
  } catch (error) {
    console.error('Error generating personalized questions:', error);
    // Return a default set of questions or handle the error as appropriate
    return {
      technicalQuestions: [
        'Can you tell me about a challenging technical project you worked on?',
        'How do you stay up-to-date with the latest technologies?',
      ],
      hrQuestions: [
        'What are your biggest strengths and weaknesses?',
        'Where do you see yourself in 5 years?',
      ],
    };
  }
}

export async function getFeedbackAction(input: EvaluateCandidateResponseInput) {
  try {
    const evaluation = await evaluateCandidateResponse(input);
    return evaluation;
  } catch (error) {
    console.error('Error evaluating candidate response:', error);
    return null;
  }
}
