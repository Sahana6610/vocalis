'use server';

import { analyzeVocalBiomarkers } from '@/ai/flows/analyze-vocal-biomarkers';
import { calculateFeverRiskScore } from '@/ai/flows/calculate-fever-risk-score';
import { detectVocalChanges } from '@/ai/flows/detect-vocal-changes-over-time';
import { sendSmartNotificationsOnFeverRisk } from '@/ai/flows/send-smart-notifications-on-fever-risk';
import type { FullAnalysisResult, VoiceLogEntry } from '@/lib/types';

export async function performFullAnalysis(
  voiceRecordingDataUri: string,
  symptoms: string[],
  history: VoiceLogEntry[]
): Promise<FullAnalysisResult> {
  // 1. Analyze Vocal Biomarkers
  const biomarkerScores = await analyzeVocalBiomarkers({ voiceRecordingDataUri });

  const newHistoryEntry = {
    timestamp: new Date().toISOString(),
    feverRiskScore: 0, // temporary, will be updated
    hoarseness: biomarkerScores.hoarsenessScore,
    breathiness: biomarkerScores.breathinessScore,
    vocalFatigue: biomarkerScores.vocalFatigueScore,
  };
  
  const formattedHistory = history.map(h => ({
      timestamp: h.timestamp,
      feverRiskScore: h.feverRiskScore,
      hoarseness: h.hoarsenessScore,
      breathiness: h.breathinessScore,
      vocalFatigue: h.vocalFatigueScore,
  }));
  
  const currentDataForTrend = [...formattedHistory, newHistoryEntry];

  // 2. Detect Vocal Changes Over Time
  const trend = await detectVocalChanges({ voiceBiomarkerData: currentDataForTrend });

  // 3. Calculate Fever Risk Score
  const feverRisk = await calculateFeverRiskScore({
    ...biomarkerScores,
    symptoms,
    trend: trend.trendAnalysis,
  });

  // 4. Determine if a smart notification should be sent
  let notification: FullAnalysisResult['notification'] | undefined;
  if (trend.alertNeeded) {
    notification = await sendSmartNotificationsOnFeverRisk({
      biomarkerChanges: `Hoarseness: ${biomarkerScores.hoarsenessScore.toFixed(2)}, Breathiness: ${biomarkerScores.breathinessScore.toFixed(2)}, Vocal Fatigue: ${biomarkerScores.vocalFatigueScore.toFixed(2)}`,
      trendAnalysis: trend.trendAnalysis,
      feverRiskScore: feverRisk.feverRiskScore,
      symptoms: symptoms.join(', ') || 'None reported',
    });
  }

  return {
    biomarkerScores,
    feverRisk,
    trend,
    notification,
  };
}
