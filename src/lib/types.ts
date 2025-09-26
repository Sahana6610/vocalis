export type BiomarkerScores = {
  hoarsenessScore: number;
  breathinessScore: number;
  vocalFatigueScore: number;
};

export type VoiceLogEntry = BiomarkerScores & {
  id: string;
  timestamp: string;
  feverRiskScore: number;
  symptoms: string[];
  audioUrl?: string;
};

export type TrendAnalysis = {
  trendAnalysis: string;
  alertNeeded: boolean;
};

export type FullAnalysisResult = {
  biomarkerScores: BiomarkerScores;
  feverRisk: {
    feverRiskScore: number;
    riskAssessment: string;
  };
  trend: TrendAnalysis;
  notification?: {
    shouldSendNotification: boolean;
    notificationMessage: string;
  };
};
