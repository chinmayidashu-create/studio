'use server';
/**
 * @fileOverview Generates a suggested answer for an interview question.
 *
 * - generateSuggestedAnswer - A function that generates a suggested answer.
 * - GenerateSuggestedAnswerInput - The input type for the generateSuggestedAnswer function.
 * - GenerateSuggestedAnswerOutput - The return type for the generateSuggestedAnswer function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateSuggestedAnswerInputSchema = z.object({
  resume: z.string().describe("The candidate's resume content."),
  question: z.string().describe('The interview question asked.'),
});
export type GenerateSuggestedAnswerInput = z.infer<typeof GenerateSuggestedAnswerInputSchema>;

const GenerateSuggestedAnswerOutputSchema = z.object({
  suggestedAnswer: z.string().describe('A well-structured, suggested answer to the interview question.'),
});
export type GenerateSuggestedAnswerOutput = z.infer<typeof GenerateSuggestedAnswerOutputSchema>;

export async function generateSuggestedAnswer(
  input: GenerateSuggestedAnswerInput
): Promise<GenerateSuggestedAnswerOutput> {
  return generateSuggestedAnswerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSuggestedAnswerPrompt',
  input: { schema: GenerateSuggestedAnswerInputSchema },
  output: { schema: GenerateSuggestedAnswerOutputSchema },
  prompt: `You are an expert career coach. Given the candidate's resume and an interview question, provide a high-quality, well-structured, and comprehensive suggested answer. The answer should be tailored to the candidate's experience as detailed in their resume.

Resume:
{{{resume}}}

Question:
{{question}}
`,
});

const generateSuggestedAnswerFlow = ai.defineFlow(
  {
    name: 'generateSuggestedAnswerFlow',
    inputSchema: GenerateSuggestedAnswerInputSchema,
    outputSchema: GenerateSuggestedAnswerOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
