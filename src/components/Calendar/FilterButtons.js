import React from 'react';
import {View, StyleSheet, ScrollView, TouchableOpacity} from 'react-native';
import {Colors} from '@configs';
import Text from '@components/Text';
import scale from '@utils/scale';
import Theme from '@style/Theme';

const FilterButtons = ({selectedFilter, onPressFilter, theme}) => {
  const filters = ['Rooms', 'Therapist', 'Consultation'];

  const renderFilterButton = title => {
    const isSelected = selectedFilter === title;
    return (
      <TouchableOpacity
        key={title}
        style={[
          styles.filterButton,
          {
            backgroundColor: isSelected
              ? Colors.LogoColor
              : theme.backgroundItem,
            borderColor: isSelected ? Colors.LogoColor : Colors.Platinum,
          },
        ]}
        onPress={() => onPressFilter(title)}>
        <Text
          size={13}
          lineHeight={16}
          style={{color: isSelected ? Colors.White : Colors.Black}}
          semiBold>
          {title}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.filterContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterScrollContent}>
        {filters.map(renderFilterButton)}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(16),
  },
  filterScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterButton: {
    height: scale(32),
    paddingHorizontal: scale(16),
    borderRadius: scale(16),
    borderWidth: 1,
    ...Theme.center,
    marginRight: scale(8),
  },
});

export default FilterButtons;
