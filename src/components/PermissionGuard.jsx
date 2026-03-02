import React from 'react';
import {View, Text} from 'react-native';
import {usePermission} from '@hooks/usePermission';

/**
 * Component wrapper to conditionally render based on permission
 * Usage: <CanView permission="patient.prescription.add"><Button /></CanView>
 */
export const CanView = ({
  permission,
  permissions,
  fallback = null,
  children,
}) => {
  const {can, canMultiple, canAny} = usePermission();

  // Single permission check
  if (permission && !can(permission)) {
    return fallback;
  }

  // Multiple permissions - all required
  if (permissions?.all && !canMultiple(permissions.all)) {
    return fallback;
  }

  // Multiple permissions - any required
  if (permissions?.any && !canAny(permissions.any)) {
    return fallback;
  }

  return children;
};

/**
 * Wrapper that shows a message when permission is denied
 * Usage: <CanViewWithMessage permission="patient.prescription.delete" message="You don't have permission" />
 */
export const CanViewWithMessage = ({
  permission,
  children,
  message = 'Access Denied',
  messageStyle = {},
}) => {
  const {can} = usePermission();

  if (!can(permission)) {
    return (
      <View style={{padding: 10, backgroundColor: '#fee', borderRadius: 5}}>
        <Text style={{color: '#c00', ...messageStyle}}>{message}</Text>
      </View>
    );
  }

  return children;
};

/**
 * Button wrapper that disables based on permission
 * Usage: <PermissionButton permission="patient.prescription.add" onPress={handleAdd} />
 */
export const PermissionButton = ({
  permission,
  children,
  onPress,
  disabledStyle = {},
  ...props
}) => {
  const {can} = usePermission();
  const isAllowed = can(permission);

  return React.cloneElement(children, {
    disabled: !isAllowed,
    onPress: isAllowed ? onPress : null,
    style: [
      children.props.style,
      !isAllowed && {opacity: 0.5, ...disabledStyle},
    ],
    ...props,
  });
};
