'use server';
/**
 * @fileOverview Calculates a fever risk score based on vocal biomarker analysis.
 *
 * - calculateFeverRiskScore - A function that calculates the fever risk score.
 * - CalculateFeverRiskScoreInput - The input type for the calculateFeverRiskScore function.
 * - CalculateFeverRiskScoreOutput - The return type for the calculateFeverRiskScore function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CalculateFeverRiskScoreInputSchema = z.object({
  hoarsenessScore: z.number().describe('Score indicating the level of hoarseness in the voice recording.'),
  breathinessScore: z.number().describe('Score indicating the level of breathiness in the voice recording.'),
  vocalFatigueScore: z.number().describe('Score indicating the level of vocal fatigue in the voice recording.'),
  symptoms: z.array(z.string()).describe('List of related symptoms provided by the user (e.g., cough, fatigue, sore throat).'),
  trend: z.string().describe('Trend of voice biomarker changes over time (e.g., improving, worsening, stable).'),
});
export type CalculateFeverRiskScoreInput = z.infer<typeof CalculateFeverRiskScoreInputSchema>;

const CalculateFeverRiskScoreOutputSchema = z.object({
  feverRiskScore: z.number().describe('Overall fever risk score, ranging from 0 to 100.'),
  riskAssessment: z.string().describe('A textual assessment of the fever risk level (e.g., low, medium, high).'),
});
export type CalculateFeverRiskScoreOutput = z.infer<typeof CalculateFeverRiskScoreOutputSchema>;

export async function calculateFeverRiskScore(input: CalculateFeverRiskScoreInput): Promise<CalculateFeverRiskScoreOutput> {
  return calculateFeverRiskScoreFlow(input);
}

const calculateFeverRiskScorePrompt = ai.definePrompt({
  name: 'calculateFeverRiskScorePrompt',
  input: {schema: CalculateFeverRiskScoreInputSchema},
  output: {schema: CalculateFeverRiskScoreOutputSchema},
  prompt: `You are an AI assistant specialized in assessing fever risk based on vocal biomarkers and symptoms.

  Given the following information, calculate a fever risk score between 0 and 100, and provide a risk assessment (low, medium, or high).

  Hoarseness Score: {{{hoarsenessScore}}}
  Breathiness Score: {{{breathinessScore}}}
  Vocal Fatigue Score: {{{vocalFatigueScore}}}
  Symptoms: {{#each symptoms}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
  Trend: {{{trend}}}

  Consider the following:
  - Higher scores for hoarseness, breathiness, and vocal fatigue indicate a higher risk.
  - The presence of symptoms increases the risk.
  - A worsening trend increases the risk.
  - The risk score must be between 0 and 100.
  - The risk assessment should be based on the following ranges: 0-30 (low), 31-70 (medium), 71-100 (high).
  - Ensure the risk score and risk assessment are consistent with the input data.

  Return the fever risk score and risk assessment in the following JSON format:
  {
    "feverRiskScore": number,
    "riskAssessment": string
  }`,
});

const calculateFeverRiskScoreFlow = ai.defineFlow(
  {
    name: 'calculateFeverRiskScoreFlow',
    inputSchema: CalculateFeverRiskScoreInputSchema,
    outputSchema: CalculateFeverRiskScoreOutputSchema,
  },
  async input => {
    const {output} = await calculateFeverRiskScorePrompt(input);
    return output!;
  }
);
