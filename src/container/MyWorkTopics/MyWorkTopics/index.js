import React, { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import Text from '@components/Text';
import { Colors, Routes } from '@configs';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import ButtonIconHeader from '@components/ButtonIconHeader';
import Theme from '@style/Theme';
import { SOURCE_ICON } from '@images';
import ScrollableTab from '@components/ScrollableTab';
import CreateByMe from '@components/MyWorkTopics/CreateByMe';
import FollowingTopics from '@components/MyWorkTopics/FollowingTopics';
import { SOURCE_IMAGE } from '@images/MyWorkTopic';
import { AVATAR } from '@images/avatar';
import { useTheme } from '@configs/Theme';
import Container from '@components/Layout/Container';


export const TOPICS_EXAMPLE_DATA = [
  {
    id: 0,
    image: SOURCE_IMAGE.chickenpox,
    title: 'Chickenpox (Condition)',
    avatar: AVATAR.wallace,
    name: 'Dr.Martin Wallace',
    faculty: 'Allergy & Immunology',
    subDescription:
      'Chickenpox is an illness caused by a virus known as varicella zoster.',
    description:
      'Caused by the varicella-zoster virus, chicken pox results in a blister rash that starts on the stomach, back, and face and spreads throughout the entire body. These small itchy blisters eventually scab over. Associated symptoms include itching, fatigue, malaise, and a fever. The most effective method to prevent spreading of the varicella virus is to get the vaccination.',
  },
  {
    id: 1,
    image: SOURCE_IMAGE.cardiology,
    title: 'Cardiology (Topic)',
    avatar: AVATAR.wallace,
    name: 'Dr.Martin Wallace',
    faculty: 'Integrative Medicine',
    subDescription: 'Topic description.',
    description:
      'Caused by the varicella-zoster virus, chicken pox results in a blister rash that starts on the stomach, back, and face and spreads throughout the entire body. These small itchy blisters eventually scab over. Associated symptoms include itching, fatigue, malaise, and a fever. The most effective method to prevent spreading of the varicella virus is to get the vaccination.',
  },
];

export default memo(() => {
  const { setOptions, navigate } = useNavigation();
  const [createdTopic, setCreatedTopic] = React.useState([]);

  useFocusEffect(
    React.useCallback(() => {
      setCreatedTopic(TOPICS_EXAMPLE_DATA);
    }, []),
  );
  const { theme } = useTheme();

  React.useLayoutEffect(() => {
    const onMyWorkTopicsCreate = () => {
      navigate(Routes.TopicCreate);
    };

    const onCreateAddCondition = () => {
      navigate(Routes.TopicAddCondition);
    };

    setOptions({
      title: null,
      headerStyle: {
        shadowColor: 'transparent',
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
            onPress={onCreateAddCondition}
          />
          <ButtonIconHeader
            icon={SOURCE_ICON.plus}
            tintColor={Colors.DodgerBlue}
            marginRight={24}
            borderColor={Colors.DodgerBlue}
            onPress={onMyWorkTopicsCreate}
          />
        </View>
      ),
    });
  }, [setOptions]);

  const renderHeader = React.useCallback(() => {
    return (
      <Text marginTop={24} marginLeft={24} bold size={24} lineHeight={28}>
        My Work Topics
      </Text>
    );
  }, []);

  return (
    <Container style={styles.container}>
      <ScrollableTab
        titles={[`Created by Me [${5}]`, `Following Topics [${12}]`]}
        labelStyle={styles.labelStyle}
        renderHeader={renderHeader}
      >
        <CreateByMe data={createdTopic} />
        <FollowingTopics />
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
