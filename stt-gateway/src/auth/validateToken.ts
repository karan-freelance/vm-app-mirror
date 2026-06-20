import { env } from '../config/env';
import { logger } from '../utils/logger';

export async function validateToken(token: string): Promise<boolean> {
  if (!token || token.trim().length === 0) {
    return false;
  }

  if (!env.ayushTokenValidateUrl) {
    logger.warn('AYUSH_TOKEN_VALIDATE_URL not set; accepting non-empty tokens');
    return true;
  }

  try {
    const response = await fetch(env.ayushTokenValidateUrl, {
      method: 'GET',
      headers: {
        'X-Ayush-Token': token,
      },
    });
    return response.ok;
  } catch (error) {
    logger.error({ error }, 'Token validation request failed');
    return false;
  }
}
