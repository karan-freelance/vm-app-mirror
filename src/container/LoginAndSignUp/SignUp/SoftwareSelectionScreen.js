import React, {useCallback, useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import {Colors} from '@configs';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Container from '@components/Layout/Container';
import HeaderButton from '@components/HeaderButton';
import {useNavigation} from '@react-navigation/native';
import {Routes, Constants} from '@configs';
import Theme from '@style/Theme';
import {useTheme} from '@configs/Theme';
import Text from '@components/Text';
import SoftwareSelection from '@components/FeatureItem/SoftwareSelection';
import scale from '@utils/scale';
import api from '@configs/api';
import {useLoading} from '@context/LoadingContext';
import {AlertError} from '@configs/alert';
import {saveStorageData} from '@configs/authToken';
const SoftwarePricingScreen = () => {
  const {setLoading, loading} = useLoading();
  const [selectedSoftwareType, setSelectedSoftwareType] = useState(null);
  const [ImagePath, setImagePath] = useState(null);
  const [Softselction, setSoftselction] = useState([]);
  const {theme} = useTheme();
  const {navigate} = useNavigation();
  const onBuyPlan = useCallback(
    async item => {
      await saveStorageData('software_type_id', item.id);
      await saveStorageData('software_type', item.software_type);
      // await saveStorageData('signUpStep', Routes.PricePlanStep);
      setSelectedSoftwareType(item.id);
      navigate(Routes.PricePlanStep);
    },
    [navigate],
  );

  const GetSoftwareTypes = async () => {
    setLoading(true);
    try {
      const data = await api.fetchsoftwaretype();
      if (data.status === 200) {
        setSoftselction(data.data.data);
        setImagePath(data.data.image_url);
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
    GetSoftwareTypes();
  }, []);

  if (loading) {
    return (
      <>
        <Text>Loading...</Text>
      </>
    );
  } else {
    return (
      <Container style={styles.Maincontainer}>
        <ScrollView contentContainerStyle={styles.container}>
          <HeaderButton
            route={Routes.VerifyPhoneNumber}
            headertitle="Select Software Type"
          />
          {/* Software Type Section */}
          {/* <Text style={styles.sectionTitle}>Select Software Type</Text> */}
          <View style={styles.containerSoftware}>
            {Array.isArray(Softselction) &&
              Softselction.map((item, index) => (
                <SoftwareSelection
                  {...item}
                  key={item.name}
                  ImagePath={ImagePath}
                  style={[
                    {backgroundColor: theme.backgroundItem},
                    selectedSoftwareType === item.id && styles.selectedBox,
                  ]}
                  onPress={() => onBuyPlan(item)}
                />
              ))}
          </View>
          {/* Pricing Plans Section */}
          {/* <ButtonLinear
                white
                title={'Continue'}
                children={
                    <Image
                        source={require('images/ic_next.png')}
                        style={styles.buttonChildren}
                    />
                }
                onPress={onBuyPlan}
                style={styles.buttonLinear}
            /> */}
        </ScrollView>
      </Container>
    );
  }
};

export default SoftwarePricingScreen;

const styles = StyleSheet.create({
  Maincontainer: {
    ...Theme.container,
  },
  buttonChildren: {
    ...Theme.icons,
    marginLeft: scale(8),
  },
  containerSoftware: {
    ...Theme.flexDirection,
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    marginTop: scale(30),
  },
  container: {
    flexGrow: 1,
    padding: scale(0),
    // backgroundColor: Colors.Isabelline,
  },
  sectionTitle: {
    fontSize: scale(20),
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: scale(-30),
    color: Colors.DarkJungleGreen,
    marginBottom: scale(0),
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: scale(16),
  },
  radioBox: {
    width: '28%',
    height: scale(100),
    marginBottom: scale(16),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: scale(1),
    borderColor: Colors.GrayBlue,
    borderRadius: scale(12),
    backgroundColor: Colors.Isabelline,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: scale(4)},
    shadowOpacity: 0.1,
    shadowRadius: scale(8),
    elevation: scale(4),
  },
  selectedBox: {
    borderWidth: scale(2),
    borderColor: Colors.LogoColor2,
  },
  radioBoxText: {
    fontSize: scale(11),
    padding: scale(10),
    textAlign: 'center',
    color: Colors.DarkJungleGreen,
    fontWeight: 'bold',
  },
  selectedText: {
    color: Colors.White,
  },
  horizontalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: scale(8),
  },
  planCard: {
    width: scale(200),
    marginHorizontal: scale(8),
    marginBottom: scale(16),
    padding: scale(16),
    borderWidth: scale(2),
    borderRadius: scale(12),
    backgroundColor: Colors.White,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: scale(4)},
    shadowOpacity: 0.1,
    shadowRadius: scale(8),
    elevation: scale(4),
  },
  planTitle: {
    fontSize: scale(18),
    fontWeight: 'bold',
    textAlign: 'center',
  },
  divider: {
    height: scale(1),
    backgroundColor: Colors.GrayBlue,
    marginVertical: scale(8),
  },
  featureText: {
    fontSize: scale(13),
    marginVertical: scale(4),
    textAlign: 'center',
  },
  priceContainer: {
    marginTop: scale(12),
    marginBottom: scale(8),
    alignItems: 'center',
  },
  priceText: {
    fontSize: scale(24),
    fontWeight: 'bold',
  },
  perMonthText: {
    fontSize: scale(14),
    color: Colors.GrayBlue,
  },
  buyButton: {
    marginTop: scale(10),
    borderRadius: scale(8),
    // paddingVertical: scale(10),
  },

  containerRadio: {
    paddingHorizontal: scale(16),
    width: scale((Constants.width - 64) / 3),
    height: scale((Constants.width - 64) / 3),
    ...Theme.center,
    marginBottom: scale(16),
    borderRadius: scale(16),
    ...Theme.shadow,
  },
});
