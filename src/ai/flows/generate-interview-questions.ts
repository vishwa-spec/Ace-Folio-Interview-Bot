'use server';

/**
 * @fileOverview Generates interview questions of varying difficulty for a full-stack (React/Node) role.
 *
 * - generateInterviewQuestions - A function that generates interview questions.
 * - GenerateInterviewQuestionsInput - The input type for the generateInterviewQuestions function.
 * - GenerateInterviewQuestionsOutput - The return type for the generateInterviewQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInterviewQuestionsInputSchema = z.object({
  role: z.string().describe('The role to generate interview questions for. Must be full-stack (React/Node)'),
  easyQuestions: z.number().describe('The number of easy questions to generate.'),
  mediumQuestions: z.number().describe('The number of medium questions to generate.'),
  hardQuestions: z.number().describe('The number of hard questions to generate.'),
});
export type GenerateInterviewQuestionsInput = z.infer<typeof GenerateInterviewQuestionsInputSchema>;

const InterviewQuestionSchema = z.object({
  question: z.string().describe('The interview question.'),
  difficulty: z.enum(['easy', 'medium', 'hard']).describe('The difficulty of the question.'),
  maxResponseTime: z.number().describe('The maximum response time in seconds.'),
});

const GenerateInterviewQuestionsOutputSchema = z.object({
  questions: z.array(InterviewQuestionSchema).describe('The generated interview questions.'),
});
export type GenerateInterviewQuestionsOutput = z.infer<typeof GenerateInterviewQuestionsOutputSchema>;

export async function generateInterviewQuestions(input: GenerateInterviewQuestionsInput): Promise<GenerateInterviewQuestionsOutput> {
  return generateInterviewQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInterviewQuestionsPrompt',
  input: {schema: GenerateInterviewQuestionsInputSchema},
  output: {schema: GenerateInterviewQuestionsOutputSchema},
  prompt: `You are an expert interviewer specializing in full-stack (React/Node) roles. Generate interview questions of varying difficulty based on the specified role. The role is {{{role}}}. Generate {{{easyQuestions}}} easy questions, {{{mediumQuestions}}} medium questions, and {{{hardQuestions}}} hard questions. Provide the questions in JSON format, as an array of objects with the following fields:

question: The interview question.
difficulty: The difficulty of the question (easy, medium, hard).
maxResponseTime: The maximum response time in seconds. Easy questions should have a maxResponseTime of 20 seconds, medium questions should have a maxResponseTime of 60 seconds, and hard questions should have a maxResponseTime of 120 seconds.

Ensure that the questions are technically sound and relevant to the role. Also make sure to not include any preamble or follow up questions.`,
});

const generateInterviewQuestionsFlow = ai.defineFlow(
  {
    name: 'generateInterviewQuestionsFlow',
    inputSchema: GenerateInterviewQuestionsInputSchema,
    outputSchema: GenerateInterviewQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
