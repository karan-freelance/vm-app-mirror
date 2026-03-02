/**
 * Permission Constants
 * Use these instead of hardcoded strings throughout your app
 * This way, if permission names change, you only update them here
 */

export const PERMISSIONS = {
  // Dashboard
  DASHBOARD_VIEW: 'dashboard.view',
  DASHBOARD_ADD: 'dashboard.add',
  DASHBOARD_EDIT: 'dashboard.edit',
  DASHBOARD_DELETE: 'dashboard.delete',

  // Patient
  PATIENT_VIEW: 'patient.view',
  PATIENT_ADD: 'patient.add',
  PATIENT_EDIT: 'patient.edit',
  PATIENT_DELETE: 'patient.delete',

  // Prescription
  PRESCRIPTION_VIEW: 'patient.prescription.view',
  PRESCRIPTION_ADD: 'patient.prescription.add',
  PRESCRIPTION_EDIT: 'patient.prescription.edit',
  PRESCRIPTION_DELETE: 'patient.prescription.delete',

  // Therapy
  THERAPY_VIEW: 'therapy.app.view',
  THERAPY_ADD: 'therapy.app.add',
  THERAPY_EDIT: 'therapy.app.edit',
  THERAPY_DELETE: 'therapy.app.delete',

  // Settings
  SETTINGS_ROLES_VIEW: 'settings.roles.view',
  SETTINGS_ROLES_EDIT: 'settings.roles.edit',
  SETTINGS_ROLES_DELETE: 'settings.roles.delete',
};

/**
 * Module Shortcuts
 * Use these to check if user has access to entire module
 */
export const MODULES = {
  DASHBOARD: 'dashboard',
  PATIENT: 'patient',
  PRESCRIPTION: 'patient.prescription',
  THERAPY: 'therapy',
  SETTINGS: 'settings',
};
