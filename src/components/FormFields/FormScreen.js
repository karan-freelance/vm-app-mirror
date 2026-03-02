import React, {useRef} from 'react';
import useUnsavedChangesGuard from '@hooks/useUnsavedChangesGuard';

export default function FormScreen({
  children,
  onSave,
  targetRoute,
  title,
  message,
}) {
  const dirtyRef = useRef(false);

  useUnsavedChangesGuard({
    isDirtyRef: dirtyRef,
    onSave,
    targetRoute,
    title,
    message,
  });

  return children({
    markDirty: () => {
      dirtyRef.current = true;
    },
  });
}
