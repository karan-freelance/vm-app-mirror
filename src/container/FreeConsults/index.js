import React, { memo, useCallback, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import Text from '@components/Text';
import { getStatusBarHeight } from 'react-native-iphone-x-helper';
import ScrollableTab from '@components/ScrollableTab';
import { width } from '@configs/Const';
import { Colors, Routes } from '@configs';
import ButtonIcon from '@components/ButtonIcon';
import Theme from '@style/Theme';
import NewsConsults from './News';
import AnsweredConsults from './Answered';
import { useNavigation } from '@react-navigation/native';
import Container from '@components/Layout/Container';
import { useTheme } from '@configs/Theme';

const FreeConsults = memo(() => {
  const { theme } = useTheme();
  const { navigate, goBack } = useNavigation();
  const headerAnimation = useRef(new Animated.Value(0)).current;

  const renderHeader = useCallback(() => {
    const animatedStyles = {
      transform: [
        {
          translateX: headerAnimation.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 255],
          }),
        },
      ],
    };

    return (
      <Container style={styles.header}>
        <View style={styles.headerIcons}>
          <ButtonIcon
            icon={require('images/ic_back.png')}
            size={40}
            borderRadius={12}
            style={styles.backButton}
            onPress={goBack}
          />
          <ButtonIcon
            icon={require('images/ic_search_normal.png')}
            size={40}
            borderRadius={12}
            style={styles.searchButton}
            tintColor={Colors.DodgerBlue}
            onPress={() => navigate(Routes.Search)}
          />
        </View>
        <Animated.View style={animatedStyles}>
          <Text size={24} lineHeight={28} bold marginTop={40}>
            Free Consults
          </Text>
        </Animated.View>
      </Container>
    );
  }, [goBack, navigate, headerAnimation]);

  return (
    <Container style={styles.container}>
      <ScrollableTab
        titles={['New [150+]', 'Answered [300]', 'Following [24]']}
        titleSize={15}
        titleFocusStyle={true}
        renderHeader={renderHeader}
        tabStyle={{ backgroundColor: theme.background }}
      >
        <NewsConsults />
        <AnsweredConsults />
        <Container style={{ width: width }}></Container>
      </ScrollableTab>
    </Container>
  );
});

export default FreeConsults;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    borderWidth: 1,
    borderColor: Colors.Platinum,
  },
  searchButton: {
    borderWidth: 1,
    borderColor: Colors.BlueCrayola,
  },
  header: {
    paddingHorizontal: 24,
    marginTop: getStatusBarHeight(true),
  },
  headerIcons: {
    ...Theme.flexRowSpace,
  },
});
