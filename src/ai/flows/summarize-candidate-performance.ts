'use server';
/**
 * @fileOverview Summarizes a candidate's interview performance and provides an overall score.
 *
 * - summarizeCandidatePerformance - A function that takes the candidate's answers and generates a summary and score.
 * - SummarizeCandidatePerformanceInput - The input type for the summarizeCandidatePerformance function.
 * - SummarizeCandidatePerformanceOutput - The return type for the summarizeCandidatePerformance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeCandidatePerformanceInputSchema = z.object({
  candidateName: z.string().describe('The name of the candidate.'),
  answers: z
    .array(
      z.object({
        question: z.string().describe('The question asked to the candidate.'),
        answer: z.string().describe('The candidate\'s answer to the question.'),
        timeTakenSeconds: z
          .number()
          .describe('The time taken by the candidate to answer in seconds.'),
        difficulty: z.enum(['Easy', 'Medium', 'Hard']).describe('Difficulty level of question'),
      })
    )
    .describe('An array of questions, answers, and time taken for each question.'),
});
export type SummarizeCandidatePerformanceInput = z.infer<typeof SummarizeCandidatePerformanceInputSchema>;

const SummarizeCandidatePerformanceOutputSchema = z.object({
  summary: z.string().describe('A summary of the candidate\'s performance during the interview.'),
  overallScore: z.number().describe('The overall score of the candidate (out of 100).'),
});
export type SummarizeCandidatePerformanceOutput = z.infer<typeof SummarizeCandidatePerformanceOutputSchema>;

export async function summarizeCandidatePerformance(
  input: SummarizeCandidatePerformanceInput
): Promise<SummarizeCandidatePerformanceOutput> {
  return summarizeCandidatePerformanceFlow(input);
}

const summarizeCandidatePerformancePrompt = ai.definePrompt({
  name: 'summarizeCandidatePerformancePrompt',
  input: {schema: SummarizeCandidatePerformanceInputSchema},
  output: {schema: SummarizeCandidatePerformanceOutputSchema},
  prompt: `You are an AI expert at summarizing candidate performance in technical interviews.

  You are provided with the candidate's name, their answers to interview questions, the time they took to answer each question, and the difficulty level of each question.

  Based on this information, create a concise summary of the candidate's performance and assign an overall score (out of 100).

  Take into account the quality of the answers, the time taken to answer (relative to the difficulty), and the overall consistency of the candidate's performance.

  Candidate Name: {{{candidateName}}}

  {{#each answers}}
  Question: {{{question}}}
  Answer: {{{answer}}}
  Time Taken (seconds): {{{timeTakenSeconds}}}
  Difficulty: {{{difficulty}}}
  {{/each}}

  Summary:
  Overall Score:`, // Ensure the AI outputs the summary and overall score.
});

const summarizeCandidatePerformanceFlow = ai.defineFlow(
  {
    name: 'summarizeCandidatePerformanceFlow',
    inputSchema: SummarizeCandidatePerformanceInputSchema,
    outputSchema: SummarizeCandidatePerformanceOutputSchema,
  },
  async input => {
    const {output} = await summarizeCandidatePerformancePrompt(input);
    return output!;
  }
);
