import React, { memo } from 'react';
import {
  View,
  StyleSheet,
  Image,
  FlatList,
  TouchableOpacity,
  Platform,
} from 'react-native';
import Text from '@components/Text';
import scale from '@utils/scale';
import Theme from '@style/Theme';
import { Colors } from '@configs';
import { SOURCE_ICON } from '@images';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import LinearColors from '@components/LinearColors';
import keyExtractor from '@utils/keyExtractor';
import {
  getBottomSpace,
  getStatusBarHeight,
} from 'react-native-iphone-x-helper';
import { FEATURE, NEW_CONSULTS_DATA } from '@configs/Data';
import FreeConsultsItem from '@components/FreeConsultsItem';
import ScrollViewAnimatedHeader from '@components/ScrollViewAnimatedHeader';
import ButtonIconHeader from '@components/ButtonIconHeader';
import { width } from '@configs/Const';
import Container from '@components/Layout/Container';
import Layout from '@components/Layout/Layout';


export default memo(({ route }) => {
  const { navigate } = useNavigation();
  const { image, doctor, name, description } = route && route.params;

  const [relatedQuestions, setRelatedQuestions] = React.useState([]);

  useFocusEffect(
    React.useCallback(() => {
      setRelatedQuestions(NEW_CONSULTS_DATA);
    }, []),
  );

  const renderHeader = React.useCallback(() => {
    return (
      <View
        style={{
          paddingTop: 12,
          paddingBottom: 16,
          paddingHorizontal: 24,
          ...Theme.flexRowSpace,
        }}
      >
        <ButtonIconHeader
          backgroundColor={Colors.DarkJungleGreenOpacity}
          borderColor={Colors.DarkJungleGreenOpacity}
          style={{ borderWidth: 0 }}
          tintColor={Colors.White}
        />
        <ButtonIconHeader
          backgroundColor={Colors.DarkJungleGreenOpacity}
          borderColor={Colors.DarkJungleGreenOpacity}
          style={{ borderWidth: 0 }}
          icon={SOURCE_ICON.share}
          tintColor={Colors.White}
        />
      </View>
    );
  }, []);

  const listHeaderComponent = React.useCallback(() => {
    return (
      <Container>
        <Image style={styles.image} source={image} />
        <Text
          bold
          size={24}
          lineHeight={28}
          marginTop={32}
          marginHorizontal={24}
        >
          {name}
        </Text>
        <Text size={15} lineHeight={24} marginTop={16} marginHorizontal={24}>
          {description}
        </Text>
        <Text marginTop={32} marginLeft={24} size={13} lineHeight={16}>
          Created by
        </Text>
        <View style={styles.details}>
          <Image style={styles.avatar} source={doctor.avatar} />
          <View>
            <Text bold size={13} lineHeight={16} color={Colors.DodgerBlue}>
              Dr. {doctor.name}
            </Text>
            <Text size={13} lineHeight={16} marginTop={4}>
              {doctor.quantity}
            </Text>
          </View>
        </View>
        <Layout style={styles.box}>
          {FEATURE.map((item, index) => {
            const { icon, title, route } = item;
            const onPress = () => {
              route && navigate(route);
            };
            return (
              <TouchableOpacity
                onPress={onPress}
                activeOpacity={0.54}
                style={styles.item}
                key={index}
              >
                <View style={Theme.flexRow}>
                  <LinearColors
                    vertical
                    colors={[Colors.TurquoiseBlue, Colors.TealBlue]}
                    style={styles.icon}
                  >
                    <Image source={icon} />
                  </LinearColors>
                  <Text>{title}</Text>
                </View>
                <Image source={SOURCE_ICON.arrowRight} />
              </TouchableOpacity>
            );
          })}
        </Layout>
        <Text bold size={17} marginLeft={24} marginTop={48} marginBottom={24}>
          Related Questions
        </Text>
      </Container>
    );
  }, []);

  const renderItem = React.useCallback(({ item }) => {
    return <FreeConsultsItem style={styles.freeConsultsItem} {...item} />;
  }, []);

  return (
    <Container style={styles.container}>
      <FlatList
        data={relatedQuestions}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        bounces={false}
        ListHeaderComponent={listHeaderComponent}
        contentContainerStyle={styles.contentContainerStyle}
        keyExtractor={keyExtractor}
      />
      <View style={styles.header}>
        <ButtonIconHeader
          backgroundColor={Colors.DarkJungleGreenOpacity}
          borderColor={Colors.DarkJungleGreenOpacity}
          style={{ borderWidth: 0 }}
          tintColor={Colors.White}
        />
        <View style={Theme.flexRow}>
          <ButtonIconHeader
            backgroundColor={Colors.DarkJungleGreenOpacity}
            borderColor={Colors.DarkJungleGreenOpacity}
            style={{ borderWidth: 0 }}
            icon={SOURCE_ICON.follow}
            tintColor={Colors.White}
          />
          <ButtonIconHeader
            backgroundColor={Colors.DarkJungleGreenOpacity}
            borderColor={Colors.DarkJungleGreenOpacity}
            style={{ borderWidth: 0 }}
            marginLeft={24}
            icon={SOURCE_ICON.share}
            tintColor={Colors.White}
          />
        </View>
      </View>
    </Container>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  image: {
    width: '100%',
    height: scale(264),
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    marginRight: 16,
  },
  details: {
    marginTop: 16,
    marginHorizontal: 24,
    ...Theme.flexRow,
  },
  box: {
    borderRadius: 16,
    marginTop: 32,
    marginHorizontal: 24,
    paddingVertical: 8,
  },
  item: {
    ...Theme.flexRowSpace,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  icon: {
    width: 40,
    height: 40,
    backgroundColor: Colors.TealBlue,
    ...Theme.center,
    borderRadius: 16,
    marginRight: 16,
  },
  contentContainerStyle: {
    paddingBottom: getBottomSpace(),
  },
  freeConsultsItem: {
    marginHorizontal: 24,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? getStatusBarHeight() + 22 : 22,
    paddingBottom: 16,
    paddingHorizontal: 24,
    ...Theme.flexRowSpace,
    position: 'absolute',
    width: width,
  },
});
