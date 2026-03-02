import React from 'react';
import {Formik} from 'formik';
import useFormDirtyTracker from '@hooks/useFormDirtyTracker';

export default function GuardedFormik({
  children,
  onDirtyChange, // optional
  ...props
}) {
  const {dirtyRef, markFormDirty} = useFormDirtyTracker();

  return (
    <Formik {...props}>
      {formik => {
        markFormDirty(formik.dirty);

        onDirtyChange?.(dirtyRef);

        return children(formik);
      }}
    </Formik>
  );
}
