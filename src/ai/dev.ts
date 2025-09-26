import { config } from 'dotenv';
config();

import '@/ai/flows/calculate-fever-risk-score.ts';
import '@/ai/flows/analyze-vocal-biomarkers.ts';
import '@/ai/flows/detect-vocal-changes-over-time.ts';
import '@/ai/flows/send-smart-notifications-on-fever-risk.ts';