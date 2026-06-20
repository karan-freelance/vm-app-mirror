import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: parseInt(process.env.PORT ?? '8080', 10),
  gcpProjectId: process.env.GCP_PROJECT_ID ?? '',
  gcpLocation: process.env.GCP_LOCATION ?? 'us-central1',
  ayushTokenValidateUrl: process.env.AYUSH_TOKEN_VALIDATE_URL ?? '',
  logLevel: process.env.LOG_LEVEL ?? 'info',
  sttLanguage: process.env.STT_LANGUAGE ?? 'en-US',
  sttModel: process.env.STT_MODEL ?? 'chirp_3',
};

export function assertEnv(): void {
  if (!env.gcpProjectId) {
    throw new Error('GCP_PROJECT_ID is required');
  }
}
