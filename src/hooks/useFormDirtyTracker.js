import {useRef} from 'react';

export default function useFormDirtyTracker() {
  const dirtyRef = useRef(false);

  const markFormDirty = dirty => {
    if (dirty === true) {
      dirtyRef.current = true;
    }
  };

  return {dirtyRef, markFormDirty};
}
