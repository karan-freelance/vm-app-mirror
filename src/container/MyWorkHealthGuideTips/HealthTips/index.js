import React, { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import Text from '@components/Text';
import { Colors, Routes } from '@configs';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import ButtonIconHeader from '@components/ButtonIconHeader';
import Theme from '@style/Theme';
import { SOURCE_ICON } from '@images';
import { AVATAR } from '@images/avatar';
import { FlatList } from 'react-native-gesture-handler';
import { SOURCE_IMAGE } from '@images/MyWorkTopic';
import keyExtractor from '@utils/keyExtractor';
import HealthTipItem from '@components/HealthTipItem';
import { getBottomSpace } from 'react-native-iphone-x-helper';
import { useTheme } from '@configs/Theme';
import Layout from '@components/Layout/Layout';
import Container from '@components/Layout/Container';


export const HEALTH_TIPS_EXAMPLE_DATA = [
  {
    id: 0,
    title: 'Treating Skin Allergies',
    avatar: AVATAR.wallace,
    name: 'Dr. Martin Wallace',
    image: SOURCE_IMAGE.chickenpox,
    detail:
      'Allergy testing with pre-pen and penicillin g can accurately diagnose people with penicillin allergy.',
    thanks: 123,
    shares: 12,
  },
  {
    id: 1,
    title: 'Flu & Cold',
    avatar: AVATAR.wallace,
    name: 'Dr. Martin Wallace',
    image: SOURCE_IMAGE.chickenpox,
    detail:
      'Get the human papillomavirus (HPV) vaccine (three shots) before age 27',
    thanks: 22,
    shares: 1,
  },
];

export default memo(() => {
  const { theme } = useTheme();

  const { setOptions, navigate } = useNavigation();
  const [healhTip, setHealthTip] = React.useState([]);
  useFocusEffect(
    React.useCallback(() => {
      setHealthTip(HEALTH_TIPS_EXAMPLE_DATA);
    }, []),
  );
  React.useLayoutEffect(() => {
    setOptions({
      title: null,
      headerStyle: {
        shadowColor: 'transparent',
        shadowRadius: 0,
        shadowOffset: { height: 0 },
        elevation: 0,
        backgroundColor: theme.background,
      },
      headerLeft: () => <ButtonIconHeader marginLeft={24} />,
      headerRight: () => (
        <View style={Theme.flexRow}>
          <ButtonIconHeader
            icon={SOURCE_ICON.search}
            tintColor={Colors.DodgerBlue}
            borderColor={Colors.DodgerBlue}
            marginRight={24}
            onPress={onSearchButton}
          />
          <ButtonIconHeader
            icon={SOURCE_ICON.plus}
            tintColor={Colors.DodgerBlue}
            marginRight={24}
            borderColor={Colors.DodgerBlue}
            onPress={onAddButton}
          />
        </View>
      ),
    });
  }, [setOptions]);

  const onSearchButton = () => {
    navigate(Routes.Search);
  };

  const onAddButton = () => {
    navigate(Routes.HealthTipsCreate);
  };

  const onHealthTipItem = React.useCallback((item) => {}, []);

  const renderItem = React.useCallback(({ item }) => {
    return <HealthTipItem onPress={() => onHealthTipItem(item)} {...item} />;
  }, []);

  return (
    <Container style={styles.container}>
      <Text
        size={24}
        lineHeight={28}
        marginLeft={24}
        marginTop={24}
        marginBottom={8}
        bold
      >
        Health Tips [{24}]
      </Text>
      <FlatList
        data={healhTip}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.contentContainerStyle}
      />
    </Container>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainerStyle: {
    paddingBottom: getBottomSpace() + 16,
  },
});
