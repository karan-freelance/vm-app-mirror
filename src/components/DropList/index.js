import React, { memo, useCallback, useRef, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Image, LayoutAnimation, UIManager, Platform } from 'react-native';
import Text from '../Text';
import Theme from '../../style/Theme';
import { Colors } from '../../configs';
import ButtonIcon from '../ButtonIcon';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const DropList = memo(({ data, numberShow, renderItem, title, icon }) => {
  const firstData = data.slice(0, numberShow);
  const [dataShow, setDataShow] = useState(firstData);
  const [isShowMore, setIsShowMore] = useState(false);

  const onMore = useCallback(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsShowMore((prev) => {
      setDataShow(prev ? firstData : data);
      return !prev;
    });
  }, [data, firstData]);

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <ButtonIcon
          icon={icon}
          size={32}
          borderRadius={8}
          color={Colors.TealBlue20}
          disabled
        />
        <Text size={15} lineHeight={18} bold marginLeft={16}>
          {title}
        </Text>
      </View>
      <View style={styles.contentContainer}>
        {dataShow.map((item) => renderItem(item))}
      </View>
      <TouchableOpacity style={styles.moreButton} onPress={onMore}>
        <Image
          source={require('images/ic_arr_down.png')}
          style={{
            tintColor: Colors.Platinum,
            transform: [{ rotate: isShowMore ? '180deg' : '0deg' }],
          }}
        />
      </TouchableOpacity>
    </View>
  );
});

export default DropList;

const styles = StyleSheet.create({
  container: {
    paddingTop: 16,
    borderRadius: 16,
    backgroundColor: Colors.White,
    marginTop: 40,
  },
  headerContainer: {
    ...Theme.flexRow,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: Colors.WhiteSmoke,
    paddingBottom: 16,
  },
  contentContainer: {
    overflow: 'hidden',
  },
  moreButton: {
    paddingTop: 12,
    ...Theme.center,
    paddingBottom: 16,
  },
});
