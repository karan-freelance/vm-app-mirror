import React, {useMemo} from 'react';
import {View, Switch, TouchableOpacity, StyleSheet} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import Text from '@components/Text';
import FloatingInputApp from '@components/FloatingInputApp';
import Colors from '@configs/Colors';
import scale from '@utils/scale';

const Row = ({
  panel,
  item,
  currencySymbol,
  baseRate,
  onToggle,
  onRateChange,
  disabled,
}) => {
  const enabled = true;
  const rateVal = enabled ? String(item?.rate ?? '') : '';
  const inheritText = `Inherit: ${currencySymbol}${baseRate ?? 0}`;

  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <Text style={styles.panelName}>{panel.name}</Text>
        <Text style={styles.hintPill}>{inheritText}</Text>
      </View>

      <View style={styles.right}>
        <FloatingInputApp
          style={styles.rateInput}
          placeholder="Rate"
          keyboardType="numeric"
          editable={!disabled}
          value={rateVal}
          onChangeText={t => onRateChange(panel.id, t.replace(/[^0-9.]/g, ''))}
        />
      </View>
    </View>
  );
};

const SourcePanelCharges = ({
  panels = [],
  value = {},
  baseRate = 0,
  onChange,
  currencySymbol = '₹',
  showDates = false,
  editable = true,
  allowBulk = true,
}) => {
  const map = useMemo(() => ({...(value || {})}), [value]);

  const setMap = next => onChange?.(next);

  const handleToggle = (id, v) => {
    const next = {...map};
    if (v) {
      next[id] = next[id]
        ? {...next[id], rate: next[id].rate ?? baseRate}
        : {rate: baseRate};
    } else {
      // keep null → backend will treat as delete/fallback
      next[id] = null;
    }
    setMap(next);
  };

  const handleRateChange = (id, rate) => {
    const next = {...map};
    const cur = next[id];
    next[id] = {...cur, rate};
    setMap(next);
  };

  const copyBaseToAll = () => {
    const next = {...map};
    panels.forEach(p => {
      next[p.id] = {rate: baseRate};
    });
    setMap(next);
  };

  const clearAll = () => {
    const next = {...map};
    panels.forEach(p => {
      next[p.id] = null;
    });
    setMap(next);
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>Source Panel Charges</Text>
        {allowBulk && (
          <View style={styles.bulkActions}>
            <TouchableOpacity onPress={copyBaseToAll} style={styles.bulkBtn}>
              <Feather name="copy" size={16} color={Colors.primary} />
              <Text style={styles.bulkText}>Copy Main Rate</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {panels.map(p => (
        <Row
          key={p.id}
          panel={p}
          item={map[p.id]}
          baseRate={baseRate}
          currencySymbol={currencySymbol}
          onToggle={handleToggle}
          onRateChange={handleRateChange}
          showDates={showDates}
          disabled={!editable}
        />
      ))}
    </View>
  );
};

export default SourcePanelCharges;

const styles = StyleSheet.create({
  wrap: {
    marginTop: scale(10),
    borderWidth: 1,
    borderColor: '#e6ecf5',
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(10),
    paddingVertical: scale(8),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#e6ecf5',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  title: {fontWeight: '700', fontSize: scale.font(16)},
  bulkActions: {flexDirection: 'row', gap: scale(10)},
  bulkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: '#f4f7ff',
  },
  bulkText: {color: Colors.primary, fontWeight: '600'},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(10),
    paddingHorizontal: scale(10),
    paddingVertical: scale(10),
    marginHorizontal: scale(8),
    marginVertical: scale(6),
    borderWidth: 1,
    borderColor: '#e6ecf5',
    backgroundColor: '#fafcff',
    borderRadius: 10,
  },
  left: {flex: 1},
  right: {alignItems: 'flex-end'},
  panelName: {
    fontWeight: '600',
    fontSize: scale.font(14),
  },
  hintPill: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: '#eef5ff',
    color: Colors?.primary || '#2563eb',
    fontSize: scale.font(12),
    fontWeight: '600',
  },

  rateInput: {minWidth: scale(100), textAlign: 'right'},
  disabled: {opacity: 0.5},
});
