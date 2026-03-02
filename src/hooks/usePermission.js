import {useContext} from 'react';
import {AuthContext} from '@context/AuthContext';

/**
 * Custom hook to check user permissions
 * Usage: const {hasPermission, can, canMultiple, getAllPermissions} = usePermission();
 *
 * Examples:
 * - can('patient.view') - checks single permission
 * - can('patient.add') - alias for hasPermission
 * - canMultiple(['patient.add', 'patient.edit']) - checks all permissions
 * - getAllPermissions() - get all user permissions array
 */
export const usePermission = () => {
  const {user} = useContext(AuthContext);

  /**
   * Check if user has a specific permission
   * @param {string} permission - Permission name (e.g., 'patient.view')
   * @returns {boolean} - true if user has permission
   */
  const hasPermission = permission => {
    if (!user || !user.permissions) {
      return false;
    }
    return user.permissions.includes(permission);
  };

  /**
   * Alias for hasPermission - cleaner syntax
   * @param {string} permission - Permission name
   * @returns {boolean}
   */
  const can = permission => {
    return hasPermission(permission);
  };

  /**
   * Check if user has ALL permissions in array
   * @param {string[]} permissions - Array of permission names
   * @returns {boolean} - true if user has all permissions
   */
  const canMultiple = permissions => {
    if (!Array.isArray(permissions)) {
      return false;
    }
    return permissions.every(permission => hasPermission(permission));
  };

  /**
   * Check if user has ANY of the permissions in array
   * @param {string[]} permissions - Array of permission names
   * @returns {boolean} - true if user has any permission
   */
  const canAny = permissions => {
    if (!Array.isArray(permissions)) {
      return false;
    }
    return permissions.some(permission => hasPermission(permission));
  };

  /**
   * Get all user permissions array
   * @returns {string[]} - Array of permission names
   */
  const getAllPermissions = () => {
    return user?.permissions || [];
  };

  /**
   * Check if permission starts with module (for module-level checks)
   * @param {string} module - Module name (e.g., 'patient')
   * @returns {boolean}
   */
  const canAccessModule = module => {
    return getAllPermissions().some(permission =>
      permission.startsWith(`${module}.`),
    );
  };

  return {
    hasPermission,
    can,
    canMultiple,
    canAny,
    getAllPermissions,
    canAccessModule,
    user,
  };
};
