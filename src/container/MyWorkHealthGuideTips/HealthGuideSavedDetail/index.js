import React, { memo, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Image,
  ImageBackground,
  BackHandler,
} from 'react-native';
import Text from '@components/Text';
import { Colors } from '@configs'; // Updated import to @configs
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Theme from '@style/Theme';
import { SOURCE_ICON } from '@images';
import { AVATAR } from '@images/avatar';
import { HEALTH_GUIDE_IMAGE } from '@images/MyHealthGuideTip';
import { ScrollView, TouchableOpacity } from 'react-native-gesture-handler';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import {
  getBottomSpace,
  getStatusBarHeight,
} from 'react-native-iphone-x-helper';
import ButtonIconHeader from '@components/ButtonIconHeader';
import { width } from '@configs/Const'; // Updated import to @configs
import Container from '@components/Layout/Container';
import Layout from '@components/Layout/Layout';


export const HEALTH_GUIDE_SAVED_DETAIL_EXAMPLE_DATA = {
  id: 0,
  recommend: true,
  image: HEALTH_GUIDE_IMAGE.gettingFlatAbs,
  title: 'Being A Healthy Man',
  avatar: AVATAR.joanna,
  name: 'Dr. Joanna Banks ',
  faculty: 'Family Medicine',
  action: ' shared a health guide on ',
  category: 'Healthy',
  gender: 'male',
  age: 18,
  quantity: '543',
  content: [
    {
      description:
        'Get blood test for HIV / AIDS up to age 65 and if high risk',
      frequency: 'Yearly',
    },
    {
      description:
        'Get DTaP (whooping cough) vaccine, plus tetanus shots every 10 years',
      frequency: 'Once',
    },
    {
      description:
        'Get the human papillomavirus (HPV) vaccine (three shots) before age 27',
      frequency: 'Once',
    },
    {
      description:
        "Get chicken pox (varicella) vaccine if you haven't already or are immune",
      frequency: 'Yearly',
    },
  ],
};

export default memo(() => {
  const { navigate, goBack } = useNavigation();
  const [healthGuideDetail, setHealthGuideDetail] = React.useState({});
  const { content } = healthGuideDetail;
  const onFollowButton = () => {};
  const onShareButton = () => {};
  const onBackButton = useCallback(() => {
    goBack();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      setHealthGuideDetail(HEALTH_GUIDE_SAVED_DETAIL_EXAMPLE_DATA);
    }, []),
  );

  return (
    <Container style={styles.container}>
      <ScrollView
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: getBottomSpace() + 24 }}
      >
        <ImageBackground
          style={styles.image}
          source={healthGuideDetail.image}
        />
        <View style={styles.content}>
          <View style={styles.label}>
            <Image source={SOURCE_ICON.recommended} />
            <Text marginTop={4} size={10} bold color={Colors.Snow}>
              RECOMMENDED
            </Text>
          </View>
          <Text style={styles.title}>{healthGuideDetail.title}</Text>
          <Text>{healthGuideDetail.quantity} enrolled</Text>
          <View style={styles.createBy}>
            <Text>Created by</Text>
            <View style={{ ...Theme.flexRow }}>
              <Image style={styles.avatar} source={AVATAR.joanna} />
              <View>
                <Text color={Colors.DodgerBlue} bold={true}>
                  {healthGuideDetail.name}
                </Text>
                <Text size={13} lineHeight={16} marginTop={4}>
                  {healthGuideDetail.faculty}
                </Text>
              </View>
            </View>
            <Text>
              {healthGuideDetail.action}
              <Text color={Colors.DodgerBlue}>
                {healthGuideDetail.category}
              </Text>
            </Text>
          </View>
          <View>
            <View style={{ ...Theme.flexRow }}>
              <Image
                style={styles.icon}
                source={SOURCE_ICON.accountNormal}
              ></Image>
              <Text style={styles.contentTitle}>For Patient who</Text>
            </View>
            <View style={styles.detail}>
              <Text>are {healthGuideDetail.gender}</Text>
              <Text>over {healthGuideDetail.age} years of age </Text>
            </View>
            <View style={{ ...Theme.flexRow }}>
              <View style={styles.icon}>
                <Image source={SOURCE_ICON.checkMark} />
              </View>
              <Text style={styles.contentTitle}>What Patient will do</Text>
            </View>
            <View style={styles.detail}>
              {HEALTH_GUIDE_SAVED_DETAIL_EXAMPLE_DATA.content.map(
                (item, index) => {
                  const { frequency, description } = item;
                  return (
                    <View key={index} style={styles.contentStyle}>
                      <Text size={15} marginBottom={4}>
                        {description}
                      </Text>
                      <Text color={Colors.GrayBlue}>{frequency}</Text>
                    </View>
                  );
                },
              )}
            </View>
          </View>
        </View>
      </ScrollView>
      <Layout style={styles.buttonView}>
        <ButtonLinear style={styles.unsaveButton} title={'Unsave'} white />
      </Layout>
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton} onPress={onBackButton}>
          <View style={styles.buttonOpacity} />
          <Image
            source={SOURCE_ICON.backWhite}
            style={styles.headerButtonIcon}
          />
        </TouchableOpacity>
        <View style={Theme.flexRow}>
          <ButtonIconHeader
            marginRight={16}
            icon={SOURCE_ICON.followed}
            onPress={onFollowButton}
            style={styles.button}
          />
          <TouchableOpacity style={styles.headerButton} onPress={onShareButton}>
            <View style={styles.buttonOpacity} />
            <Image source={SOURCE_ICON.share} style={styles.headerButtonIcon} />
          </TouchableOpacity>
        </View>
      </View>
    </Container>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  label: {
    backgroundColor: Colors.Orange,
    height: 16,
    borderRadius: 2,
    maxWidth: 100,
    ...Theme.flexRow,
    ...Theme.center,
  },
  image: {
    width: '100%',
    height: 264,
    marginBottom: 16,
  },
  content: {
    paddingHorizontal: 24,
    width: '100%',
  },
  title: {
    marginVertical: 12,
    fontWeight: 'bold',
    fontSize: 24,
  },
  createBy: {
    marginTop: 32,
    marginBottom: 48,
  },
  avatar: {
    marginTop: 16,
    marginRight: 16,
    marginBottom: 16,
  },
  detail: {
    marginLeft: 48,
    marginBottom: 40,
    marginTop: 16,
    marginRight: 24,
  },
  icon: {
    width: 32,
    height: 32,
    marginRight: 16,
    borderRadius: 8,
    backgroundColor: Colors.TealBlue20,
    ...Theme.center,
  },
  button: {
    backgroundColor: Colors.DodgerBlue,
  },
  advice: {
    marginVertical: 24,
    flexDirection: 'row',
    textAlignVertical: 'center',
  },
  buttonView: {
    position: 'absolute',
    bottom: 0,
    width: width,
    paddingHorizontal: 24,
    paddingBottom: getBottomSpace() + 12,
  },
  contentStyle: {
    marginBottom: 16,
  },

  contentTitle: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  navigationIcon: {
    shadowColor: 'transparent',
    borderRadius: 2,
    borderWidth: 0.1,
    marginTop: 52,
  },
  navigationIconFollow: {
    backgroundColor: Colors.DodgerBlue,
    borderRadius: 6,
    borderWidth: 0.1,
    marginTop: 52,
  },
  header: {
    ...Theme.flexRowSpace,
    top: getStatusBarHeight() + 28,
    position: 'absolute',
    width: width,
    paddingHorizontal: 24,
  },
  unsaveButton: {
    marginTop: 12,
  },

  buttonOpacity: {
    opacity: 0.2,
    backgroundColor: Colors.DarkJungleGreen,
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerButtonIcon: {
    position: 'absolute',
    alignSelf: 'center',
  },
});
