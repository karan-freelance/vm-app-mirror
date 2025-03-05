import React, {useCallback, useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import {Colors} from '@configs';
import HeaderButton from '@components/HeaderButton';
import {useNavigation} from '@react-navigation/native';
import {Routes, Constants} from '@configs';
import Theme from '@style/Theme';
import {useTheme} from '@configs/Theme';
import Text from '../../../components/Text';

import PricePlanTable from './PricePlanTable';
import scale from '../../../utils/scale';
import {getStorageData, saveStorageData} from '@configs/authToken';
import api from '@configs/api';
import {useLoading} from '@context/LoadingContext';
import Container from '@components/Layout/Container';
const PricePlanStep = () => {
  const {setLoading, loading} = useLoading();
  const {theme} = useTheme();
  const {navigate} = useNavigation();
  const [isYearly, setIsYearly] = useState(false);
  const onBuyPlan = useCallback(
    async planId => {
      // await saveStorageData('signUpStep', Routes.SignupAddonItems);
      await saveStorageData('plan_id', planId);
      await saveStorageData('isYearly', isYearly ? 1 : 0);

      const hasAddon = await api.addonByPlans(planId);
      if (hasAddon.data.data.length > 0) {
        navigate(Routes.SignupAddonItems, {planId}); // Pass planId to the next screen
      } else {
        await saveStorageData('cartItems', hasAddon.data.data);
        navigate(Routes.SignupBasicInformation);
      }
    },
    [navigate, isYearly],
  );

  const [plans, setPricePlan] = useState([]);
  const [columns, setcolumns] = useState([]);
  const [columnsID, setcolumnsID] = useState([]);
  const GetPlans = async () => {
    setLoading(true);
    try {
      const data = await api.priceplans();
      if (data.status === 200) {
        // console.log(data.data);
        setPricePlan(data.data.plans);
        setcolumns(data.data.columns);
        setcolumnsID(data.data.columnsID);
      } else {
        AlertError('Error :', data.message);
      }
    } catch (error) {
      AlertError('Error :', error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    GetPlans();
  }, []);

  return (
    <Container style={styles.Maincontainer}>
      <HeaderButton route={Routes.SoftwareSelectionScreen} />
      <ScrollView contentContainerStyle={styles.container}>
        {/* Pricing Plans Section */}
        <Text style={styles.sectionTitle}>Our Subscription Plans</Text>
        {loading ? (
          <View style={Theme.center}>
            <Text>Loading...</Text>
          </View>
        ) : (
          <>
            <PricePlanTable
              onBuyPlan={planId => onBuyPlan(planId)}
              isYearly={isYearly}
              setIsYearly={isYearly => setIsYearly(isYearly)}
              columns={columns}
              plans={plans}
              columnsID={columnsID}
            />
          </>
        )}
      </ScrollView>
    </Container>
  );
};

export default PricePlanStep;

const styles = StyleSheet.create({
  Maincontainer: {
    ...Theme.container,
  },
  container: {
    flexGrow: 1,
    // padding: scale(0),
    // backgroundColor: Colors.Isabelline,
  },
  sectionTitle: {
    fontSize: scale(24),
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: scale(20),
    color: Colors.DarkJungleGreen,
    marginBottom: scale(10),
  },
});
