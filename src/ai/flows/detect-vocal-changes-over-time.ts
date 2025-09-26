'use server';
/**
 * @fileOverview Detects and displays changes in voice biomarkers over time for trend analysis.
 *
 * - detectVocalChanges - A function that handles the detection of vocal changes over time.
 * - DetectVocalChangesInput - The input type for the detectVocalChanges function.
 * - DetectVocalChangesOutput - The return type for the detectVocalChanges function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectVocalChangesInputSchema = z.object({
  voiceBiomarkerData: z
    .array(z.object({
      timestamp: z.string().describe('Timestamp of the voice biomarker data point.'),
      feverRiskScore: z.number().describe('Fever risk score at the given timestamp.'),
      hoarseness: z.number().describe('Hoarseness score at the given timestamp.'),
      breathiness: z.number().describe('Breathiness score at the given timestamp.'),
      vocalFatigue: z.number().describe('Vocal fatigue score at the given timestamp.'),
    }))
    .describe('Array of voice biomarker data points over time.'),
});
export type DetectVocalChangesInput = z.infer<typeof DetectVocalChangesInputSchema>;

const DetectVocalChangesOutputSchema = z.object({
  trendAnalysis: z.string().describe('A summary of the trends in voice biomarkers over time.'),
  alertNeeded: z.boolean().describe('Whether or not an alert is needed based on the vocal biomarker trends.'),
});
export type DetectVocalChangesOutput = z.infer<typeof DetectVocalChangesOutputSchema>;

export async function detectVocalChanges(input: DetectVocalChangesInput): Promise<DetectVocalChangesOutput> {
  return detectVocalChangesFlow(input);
}

const analyzeVocalTrendsPrompt = ai.definePrompt({
  name: 'analyzeVocalTrendsPrompt',
  input: {schema: DetectVocalChangesInputSchema},
  output: {schema: DetectVocalChangesOutputSchema},
  prompt: `You are an AI assistant specializing in analyzing vocal biomarker data to detect trends and determine if an alert is needed.

  Analyze the following voice biomarker data over time to identify significant changes and patterns. Consider the feverRiskScore, hoarseness, breathiness, and vocalFatigue metrics.

  Voice Biomarker Data:
  {{#each voiceBiomarkerData}}
  - Timestamp: {{timestamp}}, Fever Risk Score: {{feverRiskScore}}, Hoarseness: {{hoarseness}}, Breathiness: {{breathiness}}, Vocal Fatigue: {{vocalFatigue}}
  {{/each}}

  Based on your analysis, provide a summary of the trends in voice biomarkers over time. Indicate whether the changes observed warrant sending an alert to the user.

  Output must be formatted as:
  Trend Analysis: [A detailed summary of the trends in voice biomarkers over time]
  Alert Needed: [true/false] 
  `,
});

const detectVocalChangesFlow = ai.defineFlow(
  {
    name: 'detectVocalChangesFlow',
    inputSchema: DetectVocalChangesInputSchema,
    outputSchema: DetectVocalChangesOutputSchema,
  },
  async input => {
    const {output} = await analyzeVocalTrendsPrompt(input);
    return output!;
  }
);
