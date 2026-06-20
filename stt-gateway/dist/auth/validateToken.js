"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateToken = validateToken;
const env_1 = require("../config/env");
const logger_1 = require("../utils/logger");
async function validateToken(token) {
    if (!token || token.trim().length === 0) {
        return false;
    }
    if (!env_1.env.ayushTokenValidateUrl) {
        logger_1.logger.warn('AYUSH_TOKEN_VALIDATE_URL not set; accepting non-empty tokens');
        return true;
    }
    try {
        const response = await fetch(env_1.env.ayushTokenValidateUrl, {
            method: 'GET',
            headers: {
                'X-Ayush-Token': token,
            },
        });
        return response.ok;
    }
    catch (error) {
        logger_1.logger.error({ error }, 'Token validation request failed');
        return false;
    }
}
//# sourceMappingURL=validateToken.js.map