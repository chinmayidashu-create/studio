'use server';

import { analyzeResume } from '@/ai/flows/resume-analysis-for-question-generation';
import { generatePersonalizedQuestions } from '@/ai/flows/generate-personalized-interview-questions';
import type { EvaluateCandidateResponseInput } from '@/ai/flows/evaluate-candidate-response';
import { evaluateCandidateResponse } from '@/ai/flows/evaluate-candidate-response';
import {
  generateSuggestedAnswer,
  type GenerateSuggestedAnswerInput,
} from '@/ai/flows/generate-suggested-answer';

export async function startInterviewAction(resumeDataUri: string) {
  try {
    const analysis = await analyzeResume({ resumeDataUri });
    const resumeTextForQuestions = `Skills: ${analysis.skills.join(', ')}\nExperience: ${analysis.experience}\nEducation: ${analysis.education}`;
    const questions = await generatePersonalizedQuestions({ resumeText: resumeTextForQuestions });
    return questions;
  } catch (error) {
    console.error('Error in startInterviewAction:', error);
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

export async function getSuggestedAnswerAction(input: GenerateSuggestedAnswerInput) {
  try {
    const suggestedAnswer = await generateSuggestedAnswer(input);
    return suggestedAnswer;
  } catch (error) {
    console.error('Error generating suggested answer:', error);
    return null;
  }
}
