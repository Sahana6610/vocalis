'use server';
/**
 * @fileOverview Analyzes voice recordings for vocal biomarkers associated with fever and provides a confidence score for each biomarker.
 *
 * - analyzeVocalBiomarkers - A function that handles the vocal biomarker analysis process.
 * - AnalyzeVocalBiomarkersInput - The input type for the analyzeVocalBiomarkers function.
 * - AnalyzeVocalBiomarkersOutput - The return type for the analyzeVocalBiomarkers function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeVocalBiomarkersInputSchema = z.object({
  voiceRecordingDataUri: z
    .string()
    .describe(
      "A voice recording as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeVocalBiomarkersInput = z.infer<typeof AnalyzeVocalBiomarkersInputSchema>;

const AnalyzeVocalBiomarkersOutputSchema = z.object({
  hoarsenessScore: z
    .number()
    .describe("Confidence score for hoarseness (0-1, where 1 is very confident)."),
  breathinessScore: z
    .number()
    .describe("Confidence score for breathiness (0-1, where 1 is very confident)."),
  vocalFatigueScore: z
    .number()
    .describe("Confidence score for vocal fatigue (0-1, where 1 is very confident)."),
});
export type AnalyzeVocalBiomarkersOutput = z.infer<typeof AnalyzeVocalBiomarkersOutputSchema>;

export async function analyzeVocalBiomarkers(
  input: AnalyzeVocalBiomarkersInput
): Promise<AnalyzeVocalBiomarkersOutput> {
  return analyzeVocalBiomarkersFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeVocalBiomarkersPrompt',
  input: {schema: AnalyzeVocalBiomarkersInputSchema},
  output: {schema: AnalyzeVocalBiomarkersOutputSchema},
  prompt: `You are an AI trained to analyze voice recordings for vocal biomarkers indicative of fever.

  Analyze the provided voice recording for hoarseness, breathiness, and vocal fatigue.
  Provide a confidence score (0-1) for each biomarker.

  Voice Recording: {{media url=voiceRecordingDataUri}}

  Output the scores in JSON format.`,
});

const analyzeVocalBiomarkersFlow = ai.defineFlow(
  {
    name: 'analyzeVocalBiomarkersFlow',
    inputSchema: AnalyzeVocalBiomarkersInputSchema,
    outputSchema: AnalyzeVocalBiomarkersOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
