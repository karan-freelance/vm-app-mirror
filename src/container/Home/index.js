import React, {memo, useCallback, useState, useEffect} from 'react';
import {View, StyleSheet, ScrollView, BackHandler, Alert} from 'react-native';
import {Colors, Routes} from '@configs';
import Greeting from '@components/Home/Greeting';
import SearchBox from '@components/Home/SearchBox';
import MainControl from '@components/Home/MainControl';
import ConsultForToday from '@components/Home/ConsultForToday';
import {getStatusBarHeight} from 'react-native-iphone-x-helper';
import IconNotification from '@components/Home/IconNotification';
import Container from '@components/Layout/Container';
import {useTheme} from '@configs/Theme';
import scale from '@utils/scale';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {
  getTodayConsultationStats,
  getTodayDashboardStats,
} from '@services/appointmentServices';
import Icon from '@components/Icon';
import Text from '@components/Text';
import {getTodayTherapyStats} from '@services/appointmentServices';

const Home = memo(props => {
  const [searchKey, setSearchKey] = useState('');
  const [consultationStats, setConsultationStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
  });
  const [therapyCount, setTherapyCount] = useState(0);
  const {theme} = useTheme();
  const {navigate} = useNavigation();

  const onTodayTask = useCallback(() => {
    navigate(Routes.TodayTasks);
  }, [navigate]);

  // Fetch today's consultation stats
  const fetchConsultationStats = useCallback(async () => {
    try {
      const response = await getTodayDashboardStats();
      if (response?.data.data) {
        setConsultationStats({
          total: response.data.data.total || 0,
          completed: response.data.data.completed || 0,
          pending: response.data.data.pending || 0,
        });
        setTherapyCount(response.data.data.therapy_pending || 0);
      }
    } catch (error) {
      console.log('Error fetching consultation stats:', error);
    }
  }, []);
  // Fetch stats when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchConsultationStats();
    }, [fetchConsultationStats]),
  );

  // 🔙 Android hardware back press par "exit app" alert
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        Alert.alert(
          'Exit App',
          'Are you sure you want to exit the app?',
          [
            {
              text: 'No',
              style: 'cancel',
            },
            {
              text: 'Yes',
              onPress: () => BackHandler.exitApp(),
            },
          ],
          {cancelable: true},
        );
        // true = back event consume kari lidho, screen pop nahi thay
        return true;
      };

      BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => {
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, []),
  );

  return (
    <Container style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainerStyle}>
        {/* Stats row: Consultation + Therapy */}
        <View style={styles.statsContainer}>
          {renderStatCard(
            'Consultations Today',
            consultationStats.pending,
            'calendar',
            Colors.LogoColor,
          )}
          {renderStatCard(
            'Therapies Today',
            therapyCount,
            'activity',
            '#FF6384',
          )}
        </View>
        <MainControl />
      </ScrollView>
    </Container>
  );
});

export default Home;

// Local stat card renderer similar to PatientAnalytics
const renderStatCard = (title, value, icon, color) => (
  <View style={[styles.statCard, {borderLeftColor: color}]}>
    <View style={styles.statIconContainer}>
      <Icon iconType="Feather" name={icon} size={24} color={color} />
    </View>
    <View style={styles.statTextContainer}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainerStyle: {
    paddingBottom: scale(16),
    paddingHorizontal: scale(24),
    paddingTop: scale(10),
  },
  statsContainer: {
    flexDirection: 'row',
    paddingVertical: scale(8),
    gap: scale(12),
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIconContainer: {
    marginRight: 12,
  },
  statTextContainer: {
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  statTitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  notification: {
    position: 'absolute',
    top: scale(getStatusBarHeight() + 16),
    right: scale(24),
    zIndex: 10,
  },
});
