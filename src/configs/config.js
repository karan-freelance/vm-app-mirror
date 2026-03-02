/**
 * Config.js
 *
 * Application configuration including API endpoints.
 * OTA updates are handled via AppsOnAir with Laravel backend control.
 *
 * IMPORTANT: In production, use environment variables or secure config management.
 */

import {Platform} from 'react-native';
import {BaseURL} from '.';

// API Configuration
export const API_BASE_URL = BaseURL; // Production Laravel API

// AppsOnAir Configuration
export const APPSONSAIR_API_URL = 'https://api.appsonair.com'; // AppsOnAir API endpoint
export const APPSONSAIR_API_KEY = 'Go1Hblwp0A3CX-9_-EKQ2Qt3VP0iPZwDgqR'; // CodePush token from AppsOnAir Team dashboard

// Export as default object
export default {
  API_BASE_URL,
  APPSONSAIR_API_URL,
  APPSONSAIR_API_KEY,
};
