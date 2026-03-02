import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  Switch,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import Container from '@components/Layout/Container';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import {getHistoryFormGroups, saveHistoryFormGroupVisibility} from '@services/historyFormMaster';
import {AlertError, AlertSuccess} from '@configs/alert';
import useCustomBack from '@hooks/useCustomBack';
import Routes from '@configs/Routes';
import {useNavigation} from '@react-navigation/native';

export default function HistoryFormGroupVisibility() {
  useCustomBack(Routes.setting.HistoryFormGroupList);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const {navigate} = useNavigation();

  const fetchGroups = async () => {
    try {
      const res = await getHistoryFormGroups();
      if (res?.status === 200 && Array.isArray(res.data?.data)) {
        setGroups(
          res.data.data.map(g => ({
            id: g.id,
            title: g.title || '',
            status: g.status === 1 || g.status === true ? 1 : 0,
          })),
        );
      } else {
        setGroups([]);
      }
    } catch (e) {
      console.error('Error fetching history form groups:', e);
      AlertError('Error', 'Failed to load groups');
      setGroups([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const setGroupStatus = (id, status) => {
    setGroups(prev =>
      prev.map(g => (g.id === id ? {...g, status: status ? 1 : 0} : g)),
    );
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const payload = {
        groups: groups.map(g => ({id: g.id, status: g.status})),
      };
      const res = await saveHistoryFormGroupVisibility(payload);
      if (res?.status === 200) {
        if (Array.isArray(res.data?.data)) {
          setGroups(
            res.data.data.map(g => ({
              id: g.id,
              title: g.title || '',
              status: g.status === 1 || g.status === true ? 1 : 0,
            })),
          );
        }
        AlertSuccess('Success', res.data?.message || 'Settings saved successfully');
        navigate(Routes.setting.HistoryFormGroupList);
      } else {
        AlertError('Error', res?.data?.message || 'Failed to save');
      }
    } catch (e) {
      console.error('Error saving visibility:', e);
      AlertError('Error', 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.overlay}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <Container style={styles.container}>
      <ScrollView>
        <Text style={styles.subHeading}>
          History form groups — Enable / Disable
        </Text>
        <Text style={styles.hint}>
          Disabled groups will not appear in the prescription History form.
        </Text>

        {groups.length === 0 ? (
          <Text style={styles.empty}>No groups found.</Text>
        ) : (
          groups.map((item, idx) => (
            <View key={item.id} style={styles.switchRow}>
              <Text style={styles.label}>{item.title}</Text>
              <Switch
                value={!!item.status}
                onValueChange={v => setGroupStatus(item.id, v)}
                trackColor={{false: Colors.GrayBlue, true: Colors.LogoColor}}
                thumbColor="#fff"
              />
            </View>
          ))
        )}

        <ButtonLinear
          title="Save Settings"
          white
          style={styles.saveButton}
          onPress={handleSave}
          disabled={saving || groups.length === 0}
        />
      </ScrollView>
    </Container>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  container: {padding: scale(16)},
  subHeading: {
    fontSize: scale.font(16),
    fontWeight: '600',
    marginBottom: scale(8),
    color: '#555',
  },
  hint: {
    fontSize: scale.font(13),
    color: '#777',
    marginBottom: scale(16),
  },
  empty: {
    fontSize: scale.font(14),
    color: '#888',
    marginBottom: scale(16),
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: scale(14),
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  label: {fontSize: scale.font(15), flex: 1, paddingRight: scale(12)},
  saveButton: {marginTop: scale(24)},
});
