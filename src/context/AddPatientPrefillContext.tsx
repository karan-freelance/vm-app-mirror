import React, {
  createContext,
  useContext,
  useState,
  useCallback,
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

  const setAddPatientPrefillFormData = useCallback(
    (data: AddPatientPrefillFormData) => {
      setAddPatientPrefillFormDataState(data);
    },
    [],
  );

  const clearAddPatientPrefillFormData = useCallback(() => {
    setAddPatientPrefillFormDataState(null);
  }, []);

  return (
    <AddPatientPrefillContext.Provider
      value={{
        addPatientPrefillFormData,
        setAddPatientPrefillFormData,
        clearAddPatientPrefillFormData,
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
