'use server';

/**
 * @fileOverview Extracts candidate information from a resume.
 *
 * - extractResumeInfo - A function that extracts candidate's name, email, and phone from a resume.
 * - ExtractResumeInfoInput - The input type for the extractResumeInfo function.
 * - ExtractResumeInfoOutput - The return type for the extractResumeInfo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractResumeInfoInputSchema = z.object({
  resumeDataUri: z
    .string()
    .describe(
      "The resume file content, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractResumeInfoInput = z.infer<typeof ExtractResumeInfoInputSchema>;

const ExtractResumeInfoOutputSchema = z.object({
  name: z.string().optional().describe("The candidate's full name."),
  email: z.string().optional().describe("The candidate's email address."),
  phone: z.string().optional().describe("The candidate's phone number."),
});
export type ExtractResumeInfoOutput = z.infer<typeof ExtractResumeInfoOutputSchema>;

export async function extractResumeInfo(input: ExtractResumeInfoInput): Promise<ExtractResumeInfoOutput> {
  return extractResumeInfoFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractResumeInfoPrompt',
  input: {schema: ExtractResumeInfoInputSchema},
  output: {schema: ExtractResumeInfoOutputSchema},
  prompt: `You are an expert at parsing resumes. Extract the candidate's name, email address, and phone number from the provided resume.

Resume:
{{media url=resumeDataUri}}

If any of the information is not found, leave the corresponding field blank.
`,
});

const extractResumeInfoFlow = ai.defineFlow(
  {
    name: 'extractResumeInfoFlow',
    inputSchema: ExtractResumeInfoInputSchema,
    outputSchema: ExtractResumeInfoOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
