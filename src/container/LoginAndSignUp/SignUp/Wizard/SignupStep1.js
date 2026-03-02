'use client';

import React, {useState, useEffect} from 'react';
import {View, StyleSheet, ScrollView, TouchableOpacity} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useLoading} from '@context/LoadingContext';
import {AlertError} from '@configs/alert';
import {saveStorageData} from '@configs/authToken';
import api from '@configs/api';

// Import components
import Text from '@components/Text';
import Container from '@components/Layout/Container';
import HeaderButton from '@components/HeaderButton';
import SoftwareSelection from '@components/FeatureItem/SoftwareSelection';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import {useSignupFormData} from './SignupWizardForm';
import {Colors} from '@configs';
import Theme from '@style/Theme';
import scale from '@utils/scale';

const SignupStep1 = () => {
  const navigation = useNavigation();
  const {setLoading} = useLoading();
  const {formData, updateFormData} = useSignupFormData();
  const [ImagePath, setImagePath] = useState(null);
  const [softwareTypes, setSoftwareTypes] = useState([]);
  const [selectedSoftware, setSelectedSoftware] = useState(
    formData.selectedSoftware,
  );

  useEffect(() => {
    const initializeData = async () => {
      try {
        await saveStorageData('software_type_id', 1);
        await saveStorageData('software_type', 1);
        const cartItems = [];
        await saveStorageData('cartItems', cartItems);
        updateFormData({
          selectedPlan: 1,
          finalPrice: 0,
          checkedFeatures: {},
          cartItems,
          planAmount: 0,
        });
        await saveStorageData('plan_id', 1);
        await saveStorageData('isYearly', 1);
        await saveStorageData('selectedFeatures', null);
        await saveStorageData('finalPrice', '0');
        navigation.replace('SignupStep4');
      } catch (error) {
        AlertError('Error', 'Failed to initialize data');
      }
    };

    initializeData();
  }, [navigation, updateFormData]);

  if (setLoading) {
    return null;
  }

  useEffect(() => {
    const fetchSoftwareTypes = async () => {
      setLoading(true);
      try {
        const response = await api.fetchsoftwaretype();
        if (response.status === 200) {
          setSoftwareTypes(response.data.data);
          setImagePath(response.data.image_url);
          updateFormData({
            softwareTypes: response.data.data,
          });
        } else {
          AlertError('Error', response.message);
        }
      } catch (error) {
        AlertError('Error', error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSoftwareTypes();
  }, [setLoading, updateFormData]);

  const handleSoftwareSelect = async software => {
    setSelectedSoftware(software);
    updateFormData({
      selectedSoftware: software,
    });
    await saveStorageData('software_type_id', software.id);
    await saveStorageData('software_type', software.software_type);

    navigation.navigate('SignupStep2');
  };

  const onSubmit = async () => {
    if (!selectedSoftware) {
      AlertError('Error', 'Please select a software type');
      return;
    }

    try {
      await saveStorageData('software_type_id', selectedSoftware.id);
      await saveStorageData('software_type', selectedSoftware.software_type);

      navigation.navigate('SignupStep2');
    } catch (error) {
      AlertError('Error', 'Failed to save selection');
    }
  };

  return (
    <Container style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.stepTitle}>Choose Your Software Type</Text>

        <View style={styles.softwareGrid}>
          {softwareTypes.map(item => (
            <SoftwareSelection
              key={item.id}
              ImagePath={ImagePath}
              {...item}
              style={[
                styles.softwareItem,
                selectedSoftware?.id === item.id && styles.selectedSoftware,
              ]}
              onPress={() => handleSoftwareSelect(item)}
            />
          ))}
        </View>
      </ScrollView>

      <View style={styles.buttonContainer}>
        <ButtonLinear
          white
          title="Continue"
          onPress={onSubmit}
          disabled={!selectedSoftware}
          style={styles.continueButton}
        />
      </View>
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    ...Theme.container,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 16,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
    color: Colors.TextPrimary,
  },
  softwareGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  softwareItem: {
    width: '48%',
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.GrayLight,
    alignItems: 'center',
    backgroundColor: Colors.White,
  },
  selectedSoftware: {
    borderColor: Colors.LogoColor,
    backgroundColor: Colors.LogoColor + '20',
  },
  buttonContainer: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    // backgroundColor: Colors.White,
    // borderTopWidth: 1,
    // borderTopColor: Colors.GrayLight,
  },
  continueButton: {
    marginTop: 0,
  },
});

export default SignupStep1;
