import React, {createContext, useContext, useState} from 'react';
import {createStackNavigator} from '@react-navigation/stack';

// Import components
import PatientStep1 from './index';
import PatientStep2 from './PatientStep2';
import PatientStep3 from './PatientStep3';

const Stack = createStackNavigator();

// Create a context to store form data across steps
const FormContext = createContext(null);

// Provider component to wrap the entire wizard
const FormProvider = ({children}) => {
  const [formData, setFormData] = useState({
    // Step 1 data
    title: '',
    name: '',
    birthday: '',
    age: '',
    gender: {id: 1, title: 'Male', icon: 'male'},
    address: '',
    city_id: '',
    city_name: '',
    state_id: '',
    country_id: '',
    pincode: '',

    // Step 2 data
    height: '',
    weight: '',
    bmi: '',
    temperature: '',
    spo2: '',
    bloodPressure: '',
    pulseRate: '',

    // Step 3 data
    presentIllness: '',
    previousTreatment: '',
    referenceFrom: '',
    consultationDept: '',
    doctor: '',
  });

  const updateFormData = newData => {
    setFormData(prevData => ({...prevData, ...newData}));
  };

  return (
    <FormContext.Provider value={{formData, updateFormData}}>
      {children}
    </FormContext.Provider>
  );
};

// Custom hook to use the form context
export const useFormData = () => useContext(FormContext);

// Main Stack Navigator for the Wizard Form
const PatientWizardForm = () => {
  const [formData, setFormData] = useState({});

  const updateFormData = newData => {
    setFormData(prevData => ({...prevData, ...newData}));
  };

  return (
    <Stack.Navigator
      initialRouteName="PatientStep1"
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen
        name="PatientStep1"
        component={PatientStep1}
        initialParams={{formData, updateFormData}}
      />
      <Stack.Screen
        name="PatientStep2"
        component={PatientStep2}
        initialParams={{formData, updateFormData}}
      />
      <Stack.Screen
        name="PatientStep3"
        component={PatientStep3}
        initialParams={{formData, updateFormData}}
      />
    </Stack.Navigator>
  );
};

export default PatientWizardForm;
