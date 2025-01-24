import React, { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import Text from '@components/Text';
import { Colors, Routes } from '@configs';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import ButtonIconHeader from '@components/ButtonIconHeader';
import Theme from '@style/Theme';
import { SOURCE_ICON } from '@images';
import ScrollableTab from '@components/ScrollableTab';
import { AVATAR } from '@images/avatar';
import { HEALTH_GUIDE_IMAGE } from '@images/MyHealthGuideTip';
import CreateByMe from '@components/MyWorkHealthGuide/CreatedByMe';
import SavedGuide from '@components/MyWorkHealthGuide/SavedGuide';
import { useTheme } from '@configs/Theme';
import Container from '@components/Layout/Container';


export const HEALTH_GUIDE_EXAMPLE_DATA = [
  {
    id: 0,
    image: HEALTH_GUIDE_IMAGE.gettingFlatAbs,
    title: 'Getting Flat Abs',
    avatar: AVATAR.wallace,
    name: 'Dr Martin Wallace ',
    action: ' shared',
    quantity: '543 enrolled',
  },

  {
    id: 1,
    image: HEALTH_GUIDE_IMAGE.improvingHealthGuide,
    title: 'Improving Heart Health',
    avatar: AVATAR.wallace,
    name: 'Dr Martin Wallace ',
    action: ' shared',
    quantity: '123 enrolled',
  },
];

export default memo(() => {
  const { theme } = useTheme();

  const { setOptions, navigate } = useNavigation();
  const [createdHealthGuide, setCreatedHealthGuide] = React.useState([]);
  const [savedHealthGuide, setSavedHealthGuide] = React.useState([]);

  useFocusEffect(
    React.useCallback(() => {
      setCreatedHealthGuide(HEALTH_GUIDE_EXAMPLE_DATA);
      setSavedHealthGuide(HEALTH_GUIDE_EXAMPLE_DATA);
    }, []),
  );

  React.useLayoutEffect(() => {
    const onHealthGuideCreate = () => {
      navigate(Routes.HealthGuideCreate);
    };

    const onHealthTips = () => {};

    setOptions({
      title: null,
      headerStyle: {
        shadowColor: 'transparent',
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
            onPress={onHealthTips}
          />
          <ButtonIconHeader
            icon={SOURCE_ICON.plus}
            tintColor={Colors.DodgerBlue}
            marginRight={24}
            borderColor={Colors.DodgerBlue}
            onPress={onHealthGuideCreate}
          />
        </View>
      ),
    });
  }, [setOptions]);

  const renderHeader = React.useCallback(() => {
    return (
      <Text marginTop={24} marginLeft={24} bold size={24} lineHeight={28}>
        Health Guides
      </Text>
    );
  }, []);

  return (
    <Container style={styles.container}>
      <ScrollableTab
        titles={[`Created by Me [${5}]`, `Saved Guides [${1}]`]}
        labelStyle={styles.labelStyle}
        renderHeader={renderHeader}
      >
        <CreateByMe data={createdHealthGuide} />
        <SavedGuide data={savedHealthGuide} />
      </ScrollableTab>
    </Container>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  labelStyle: {
    fontSize: 15,
    fontWeight: 'bold',
  },
});
