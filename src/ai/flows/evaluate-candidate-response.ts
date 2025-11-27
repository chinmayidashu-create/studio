'use server';

/**
 * @fileOverview A flow for evaluating candidate responses during mock interviews.
 *
 * - evaluateCandidateResponse - A function that evaluates the candidate's response.
 * - EvaluateCandidateResponseInput - The input type for the evaluateCandidateResponse function.
 * - EvaluateCandidateResponseOutput - The return type for the evaluateCandidateResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EvaluateCandidateResponseInputSchema = z.object({
  resume: z.string().describe('The candidate\'s resume content.'),
  question: z.string().describe('The interview question asked.'),
  response: z.string().describe('The candidate\'s response to the question.'),
});
export type EvaluateCandidateResponseInput = z.infer<typeof EvaluateCandidateResponseInputSchema>;

const EvaluationCriteriaSchema = z.object({
  clarity: z.string().describe('Evaluation of the response\'s clarity.'),
  fluency: z.string().describe('Evaluation of the response\'s fluency.'),
  confidence: z.string().describe('Evaluation of the response\'s confidence.'),
  communicationSkills: z.string().describe('Evaluation of the response\'s communication skills.'),
  technicalAccuracy: z.string().describe('Evaluation of the response\'s technical accuracy.'),
  overallFeedback: z.string().describe('Overall feedback on the candidate\'s response.'),
});

const EvaluateCandidateResponseOutputSchema = z.object({
  evaluation: EvaluationCriteriaSchema.describe('Evaluation of the candidate\'s response based on multiple criteria.'),
});

export type EvaluateCandidateResponseOutput = z.infer<typeof EvaluateCandidateResponseOutputSchema>;

export async function evaluateCandidateResponse(
  input: EvaluateCandidateResponseInput
): Promise<EvaluateCandidateResponseOutput> {
  return evaluateCandidateResponseFlow(input);
}

const evaluateCandidateResponsePrompt = ai.definePrompt({
  name: 'evaluateCandidateResponsePrompt',
  input: {schema: EvaluateCandidateResponseInputSchema},
  output: {schema: EvaluateCandidateResponseOutputSchema},
  prompt: `You are an experienced interviewer evaluating a candidate's response to an interview question.

  Evaluate the response based on the following criteria:
  - Clarity: How clear and understandable was the response?
  - Fluency: How fluently did the candidate speak?
  - Confidence: How confident did the candidate sound?
  - Communication Skills: How effective were the candidate's communication skills?
  - Technical Accuracy: How accurate was the technical information provided?

  Provide overall feedback, highlighting strengths and weaknesses.

  Resume:
  {{resume}}

  Question:
  {{question}}

  Response:
  {{response}}

  Format your evaluation as a JSON object with fields for each criteria and overall feedback:
  {{output}}
  `,
});

const evaluateCandidateResponseFlow = ai.defineFlow(
  {
    name: 'evaluateCandidateResponseFlow',
    inputSchema: EvaluateCandidateResponseInputSchema,
    outputSchema: EvaluateCandidateResponseOutputSchema,
  },
  async input => {
    const {output} = await evaluateCandidateResponsePrompt(input);
    return output!;
  }
);
