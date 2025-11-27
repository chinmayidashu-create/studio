'use server';

/**
 * @fileOverview Generates personalized interview questions based on a candidate's resume.
 *
 * - generatePersonalizedQuestions - A function that generates personalized interview questions.
 * - GeneratePersonalizedQuestionsInput - The input type for the generatePersonalizedQuestions function.
 * - GeneratePersonalizedQuestionsOutput - The return type for the generatePersonalizedQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePersonalizedQuestionsInputSchema = z.object({
  resumeText: z
    .string()
    .describe('The text content of the candidate\'s resume.'),
});
export type GeneratePersonalizedQuestionsInput = z.infer<
  typeof GeneratePersonalizedQuestionsInputSchema
>;

const GeneratePersonalizedQuestionsOutputSchema = z.object({
  technicalQuestions: z.array(z.string()).describe('Technical interview questions.'),
  hrQuestions: z.array(z.string()).describe('HR interview questions.'),
});
export type GeneratePersonalizedQuestionsOutput = z.infer<
  typeof GeneratePersonalizedQuestionsOutputSchema
>;

export async function generatePersonalizedQuestions(
  input: GeneratePersonalizedQuestionsInput
): Promise<GeneratePersonalizedQuestionsOutput> {
  return generatePersonalizedQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePersonalizedQuestionsPrompt',
  input: {schema: GeneratePersonalizedQuestionsInputSchema},
  output: {schema: GeneratePersonalizedQuestionsOutputSchema},
  prompt: `You are an expert interview question generator. Given the following resume text, generate a list of technical interview questions and a list of HR interview questions. Be sure to ask questions that are tailored to the specific experience and skills of the candidate.

Resume Text: {{{resumeText}}}

Format your response as a JSON object with two keys: "technicalQuestions" and "hrQuestions". Each key should contain an array of strings, where each string is an interview question.
`,
});

const generatePersonalizedQuestionsFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedQuestionsFlow',
    inputSchema: GeneratePersonalizedQuestionsInputSchema,
    outputSchema: GeneratePersonalizedQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
