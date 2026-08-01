import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from 'react';
import {
  OcrPageResult,
  OcrStructuredRegistration,
} from '@services/ocrService';

export type AddPatientPrefillFormData = {
  structured: OcrStructuredRegistration;
  pages: OcrPageResult[];
};

interface AddPatientPrefillContextValue {
  addPatientPrefillFormData: AddPatientPrefillFormData | null;
  setAddPatientPrefillFormData: (data: AddPatientPrefillFormData) => void;
  clearAddPatientPrefillFormData: () => void;
  /** Sync read — survives navigate-before-re-render races */
  getAddPatientPrefillFormData: () => AddPatientPrefillFormData | null;
}

const AddPatientPrefillContext =
  createContext<AddPatientPrefillContextValue | null>(null);

export const AddPatientPrefillProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [addPatientPrefillFormData, setAddPatientPrefillFormDataState] =
    useState<AddPatientPrefillFormData | null>(null);
  const prefillRef = useRef<AddPatientPrefillFormData | null>(null);

  const setAddPatientPrefillFormData = useCallback(
    (data: AddPatientPrefillFormData) => {
      prefillRef.current = data;
      setAddPatientPrefillFormDataState(data);
    },
    [],
  );

  const clearAddPatientPrefillFormData = useCallback(() => {
    prefillRef.current = null;
    setAddPatientPrefillFormDataState(null);
  }, []);

  const getAddPatientPrefillFormData = useCallback(
    () => prefillRef.current,
    [],
  );

  return (
    <AddPatientPrefillContext.Provider
      value={{
        addPatientPrefillFormData,
        setAddPatientPrefillFormData,
        clearAddPatientPrefillFormData,
        getAddPatientPrefillFormData,
      }}>
      {children}
    </AddPatientPrefillContext.Provider>
  );
};

export const useAddPatientPrefill = (): AddPatientPrefillContextValue => {
  const context = useContext(AddPatientPrefillContext);
  if (!context) {
    throw new Error(
      'useAddPatientPrefill must be used within an AddPatientPrefillProvider',
    );
  }
  return context;
};
