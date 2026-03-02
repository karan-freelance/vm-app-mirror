'use client';

import {createContext, useContext, useState, useEffect} from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import {useLoading} from '@context/LoadingContext';
import {getStorageData, saveStorageData} from '@configs/authToken';

// Import step components
import SignupStep1 from './SignupStep1';
import SignupStep2 from './SignupStep2'; // Pricing Plan
import SignupStep3 from './SignupStep3'; // Addon Items
import SignupStep4 from './SignupStep4';
import SignupStep5 from './SignupStep5';
import SignupStep6 from './SignupStep6';

const Stack = createStackNavigator();

// Create a context to store form data across steps
const SignupFormContext = createContext(null);

// Provider component to wrap the entire wizard
const SignupFormProvider = ({children}) => {
  const [formData, setFormData] = useState({
    // Step 1: Software Selection
    selectedSoftware: null,
    softwareTypes: [],

    // Step 2: Pricing Plan
    selectedPlan: null,
    plans: [],
    columns: [],
    columnsID: [],
    isYearly: false,
    checkedFeatures: {},
    finalPrice: 0,

    // Step 3: Addon Items
    cartItems: [],
    categorizedAddons: {},
    planAmount: 0,

    // Step 4: Basic Information
    basicInfo: {
      name: '',
      legal_name: '',
      trade_name: '',
      addressline1: '',
      addressline2: '',
      country_id: '',
      state_id: '',
      city_id: '',
      city_name: '',
      pincode: '',
      logo_file: null,
    },
    countries: [],
    states: [],

    // Step 5: Account Details
    accountInfo: {
      name: '',
      mobile_no: '',
      password: '',
      confirmPassword: '',
      email: '',
      register_no: '',
    },
    totalPaymentAmount: 0,

    // Step 6: Settings
    settings: {
      opd_fees: '',
      opd_followup_days: '',
      opd_followup_fees: '',
      opd_appointment_duration: '',
      opd_morning_start: '',
      opd_morning_end: '',
      opd_afternoon_start: '',
      opd_afternoon_end: '',
      opd_evening_start: '',
      opd_evening_end: '',
      therapy_morning_start: '',
      therapy_morning_end: '',
      therapy_afternoon_start: '',
      therapy_afternoon_end: '',
      therapy_evening_start: '',
      therapy_evening_end: '',
      ipd_morning_start: '',
      ipd_morning_end: '',
      ipd_afternoon_start: '',
      ipd_afternoon_end: '',
      ipd_evening_start: '',
      ipd_evening_end: '',
      ot_morning_start: '',
      ot_morning_end: '',
      ot_afternoon_start: '',
      ot_afternoon_end: '',
      ot_evening_start: '',
      ot_evening_end: '',
    },
    activeSettingsTab: 0,
  });

  const updateFormData = newData => {
    setFormData(prevData => ({...prevData, ...newData}));
  };

  return (
    <SignupFormContext.Provider value={{formData, updateFormData}}>
      {children}
    </SignupFormContext.Provider>
  );
};

export const useSignupFormData = () => useContext(SignupFormContext);

const SignupWizardForm = () => {
  const {setLoading} = useLoading();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initializeWizard = async () => {
      setLoading(true);
      try {
        // Initialize any required data
        setIsInitialized(true);
      } catch (error) {
        console.error('Error initializing wizard:', error);
        setIsInitialized(true);
      } finally {
        setLoading(false);
      }
    };

    initializeWizard();
  }, []);

  if (!isInitialized) {
    return null;
  }

  return (
    <SignupFormProvider>
      <Stack.Navigator
        initialRouteName="SignupStep2"
        screenOptions={{
          headerShown: false,
        }}>
        <Stack.Screen name="SignupStep1" component={SignupStep1} />
        <Stack.Screen name="SignupStep2" component={SignupStep2} />
        <Stack.Screen name="SignupStep3" component={SignupStep3} />
        <Stack.Screen name="SignupStep4" component={SignupStep4} />
        <Stack.Screen name="SignupStep5" component={SignupStep5} />
        <Stack.Screen name="SignupStep6" component={SignupStep6} />
      </Stack.Navigator>
    </SignupFormProvider>
  );
};

export default SignupWizardForm;
