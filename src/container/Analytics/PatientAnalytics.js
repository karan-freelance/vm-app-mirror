import React, {useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {PieChart} from 'react-native-chart-kit';
import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import {getMasterLeadSource} from '@services/masterLeadsource';
import {getAllPatientByBranch} from '@services/patient';
import {AlertError} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import Routes from '@configs/Routes';
import Icon from '@components/Icon';

const {width} = Dimensions.get('window');

const CHART_COLORS = [
  '#FF6384',
  '#36A2EB',
  '#FFCE56',
  '#4BC0C0',
  '#9966FF',
  '#FF9F40',
  '#FF6384',
  '#C9CBCF',
  '#4BC0C0',
  '#FF9F40',
];

export default function PatientAnalytics({navigation}) {
  useCustomBack(Routes.MainTab);
  const [loading, setLoading] = useState(true); // full screen loading (initial)
  const [refreshing, setRefreshing] = useState(false); // pull-to-refresh state
  const [leadSources, setLeadSources] = useState([]);
  const [patients, setPatients] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [totalPatients, setTotalPatients] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
      }

      // Fetch lead sources and patients
      const [leadSourceResponse, patientResponse] = await Promise.all([
        getMasterLeadSource(),
        getAllPatientByBranch(),
      ]);

      if (leadSourceResponse.status === 200) {
        const sources = leadSourceResponse.data.data || [];
        setLeadSources(sources);

        if (patientResponse.status === 200) {
          const patientsData = patientResponse.data.data || [];
          setPatients(patientsData);
          setTotalPatients(patientsData.length);

          // Calculate analytics
          const analytics = calculateLeadSourceAnalytics(sources, patientsData);
          setChartData(analytics);
        }
      }
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      AlertError('Error', 'Failed to fetch analytics data');
    } finally {
      if (!silent) {
        setLoading(false);
      }
      setRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData(true); // silent refresh
  };

  const calculateLeadSourceAnalytics = (sources, patientsData) => {
    const leadSourceCounts = {};

    // Initialize counts for all lead sources
    sources.forEach(source => {
      leadSourceCounts[source.id] = {
        name: source.name,
        count: 0,
        color:
          CHART_COLORS[
            Object.keys(leadSourceCounts).length % CHART_COLORS.length
          ],
      };
    });

    // Count patients by lead source
    patientsData.forEach(patient => {
      if (
        patient.reference_from_id &&
        leadSourceCounts[patient.reference_from_id]
      ) {
        leadSourceCounts[patient.reference_from_id].count++;
      }
    });

    // Convert to chart format and filter out sources with 0 patients
    const chartData = Object.values(leadSourceCounts)
      .filter(item => item.count > 0)
      .map(item => ({
        name: item.name,
        population: item.count,
        color: item.color,
        legendFontColor: '#7F7F7F',
        legendFontSize: 12,
      }));

    return chartData;
  };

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

  const renderLegendItem = (item, index) => (
    <View key={index} style={styles.legendItem}>
      <View style={[styles.legendColor, {backgroundColor: item.color}]} />
      <Text style={styles.legendText}>
        {item.name}: {item.population} (
        {((item.population / totalPatients) * 100).toFixed(1)}%)
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.LogoColor} />
        <Text style={styles.loadingText}>Loading analytics...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={[Colors.LogoColor]}
          tintColor={Colors.LogoColor}
        />
      }>
      {/* Header Stats */}
      <View style={styles.statsContainer}>
        {renderStatCard(
          'Total Patients',
          totalPatients,
          'users',
          Colors.LogoColor,
        )}
        {renderStatCard(
          'Lead Sources',
          leadSources.length,
          'target',
          '#FF6384',
        )}
      </View>

      {/* Chart Section */}
      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartTitle}>
            Patient Distribution by Lead Source
          </Text>
        </View>

        {chartData.length > 0 ? (
          <>
            <View style={styles.chartContainer}>
              <PieChart
                data={chartData}
                width={width - 40}
                height={220}
                chartConfig={{
                  backgroundColor: '#ffffff',
                  backgroundGradientFrom: '#ffffff',
                  backgroundGradientTo: '#ffffff',
                  color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                }}
                accessor="population"
                backgroundColor="transparent"
                paddingLeft="15"
                absolute
              />
            </View>

            {/* Legend */}
            <View style={styles.legendContainer}>
              <Text style={styles.legendTitle}>Legend</Text>
              {chartData.map(renderLegendItem)}
            </View>
          </>
        ) : (
          <View style={styles.noDataContainer}>
            <Icon iconType="Feather" name="pie-chart" size={48} color="#ccc" />
            <Text style={styles.noDataText}>No patient data available</Text>
            <Text style={styles.noDataSubText}>
              Add patients with lead sources to see analytics
            </Text>
          </View>
        )}
      </View>

      {/* Detailed Stats */}
      {chartData.length > 0 && (
        <View style={styles.detailsCard}>
          <Text style={styles.detailsTitle}>Detailed Statistics</Text>
          {chartData.map((item, index) => (
            <View key={index} style={styles.detailRow}>
              <View style={styles.detailLeft}>
                <View
                  style={[styles.detailColor, {backgroundColor: item.color}]}
                />
                <Text style={styles.detailName}>{item.name}</Text>
              </View>
              <View style={styles.detailRight}>
                <Text style={styles.detailCount}>{item.population}</Text>
                <Text style={styles.detailPercentage}>
                  {((item.population / totalPatients) * 100).toFixed(1)}%
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.GrayWhite || '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.GrayWhite || '#f5f5f5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statTitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  chartCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    margin: 16,
    marginTop: 0,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartHeader: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  chartContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  legendContainer: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 8,
  },
  legendText: {
    fontSize: 13,
    color: '#666',
  },
  noDataContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noDataText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    fontWeight: '500',
  },
  noDataSubText: {
    fontSize: 13,
    color: '#aaa',
    marginTop: 8,
  },
  detailsCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    margin: 16,
    marginTop: 0,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  detailsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  detailColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  detailName: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  detailRight: {
    alignItems: 'flex-end',
  },
  detailCount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  detailPercentage: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});
