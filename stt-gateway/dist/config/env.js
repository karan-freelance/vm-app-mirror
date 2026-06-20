"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
exports.assertEnv = assertEnv;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.env = {
    port: parseInt(process.env.PORT ?? '8080', 10),
    gcpProjectId: process.env.GCP_PROJECT_ID ?? '',
    gcpLocation: process.env.GCP_LOCATION ?? 'us-central1',
    ayushTokenValidateUrl: process.env.AYUSH_TOKEN_VALIDATE_URL ?? '',
    logLevel: process.env.LOG_LEVEL ?? 'info',
    sttLanguage: process.env.STT_LANGUAGE ?? 'en-US',
    sttModel: process.env.STT_MODEL ?? 'chirp_3',
};
function assertEnv() {
    if (!exports.env.gcpProjectId) {
        throw new Error('GCP_PROJECT_ID is required');
    }
}
//# sourceMappingURL=env.js.map