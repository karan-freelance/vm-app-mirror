import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';

import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';

import Colors from '@configs/Colors';

import scale, {heightDesign} from '@utils/scale';

import Container from '@components/Layout/Container';
import {StackActions, useNavigation} from '@react-navigation/native';
import Routes from '@configs/Routes';

const isSmallDevice = heightDesign < 700;

const FEATURES = [
  {
    id: 1,
    title: 'Instant Answers',
    description: 'Get quick answers to your Ayurvedic and therapy questions.',
    icon: 'message-processing-outline',
  },
  {
    id: 2,
    title: 'Personalized Guidance',
    description: 'Receive suggestions tailored to your body and mind.',
    icon: 'sprout',
  },
  {
    id: 3,
    title: 'Holistic Support',
    description: 'Support your overall well-being with natural solutions.',
    icon: 'flower-outline',
  },
  {
    id: 4,
    title: 'Safe & Trusted',
    description: 'Guidance based on Ayurvedic wisdom and best practices.',
    icon: 'shield-check-outline',
  },
];

const AiLanding = () => {
  const navigation = useNavigation();

  const handleGetStarted = () => {
    navigation.dispatch(StackActions.replace(Routes.AiChat));
  };

  const handleClose = () => {
    navigation.goBack();
  };

  return (
    <Container style={styles.container}>
      {/* Close Button */}
      <TouchableOpacity
        style={styles.closeButton}
        onPress={handleClose}
        activeOpacity={0.7}>
        <Feather name="x" size={scale(22)} color={Colors.Dark} />
      </TouchableOpacity>

      <View style={styles.contentContainer}>
        {/* ================= HEADER ================= */}

        <View>
          <View style={styles.topIconContainer}>
            <MaterialCommunityIcons
              name="shimmer"
              size={scale(isSmallDevice ? 20 : 24)}
              color={Colors.primary}
            />
          </View>

          <Text style={styles.title}>AI Chat</Text>

          <Text style={styles.subTitle}>Your Ayurvedic Wellness Assistant</Text>

          {/* Divider */}
          <View style={styles.dividerContainer}>
            <View style={styles.line} />

            <Ionicons
              name="leaf-outline"
              size={scale(16)}
              color={Colors.LogoColor2}
            />

            <View style={styles.line} />
          </View>

          <Text style={styles.description}>
            Get personalized Ayurvedic guidance, natural health tips, and
            therapy advice — anytime, anywhere.
          </Text>
        </View>

        {/* ================= MOBILE MOCKUP ================= */}

        <View style={styles.mockupWrapper}>
          {/* Floating Left */}
          <View style={styles.leftFloatingIcon}>
            <MaterialCommunityIcons
              name="mortar-pestle-plus"
              size={scale(18)}
              color={Colors.primary}
            />
          </View>

          {/* Floating Right */}
          <View style={styles.rightFloatingIcon}>
            <MaterialCommunityIcons
              name="sprout"
              size={scale(18)}
              color={Colors.primary}
            />
          </View>

          {/* Phone */}
          <View style={styles.mobileContainer}>
            {/* Notch */}
            <View style={styles.notch} />

            {/* User Chat */}
            <View style={styles.userMessage}>
              <Text style={styles.userMessageText}>
                How can I improve digestion naturally?
              </Text>
            </View>

            {/* AI Chat */}
            <View style={styles.aiMessage}>
              <Text style={styles.aiMessageText}>
                You can try warm water with lemon in the morning, eat light and
                fresh meals, and include cumin, fennel and ginger in your diet.
              </Text>
            </View>

            {/* Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.placeholder}>Type your message...</Text>

              <TouchableOpacity style={styles.micButton}>
                <Feather name="mic" size={scale(12)} color={Colors.White} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ================= FEATURES ================= */}

        <View>
          <View style={styles.featureTitleContainer}>
            <Text style={styles.featureTitle}>How AI Chat helps you</Text>

            <Ionicons
              name="leaf-outline"
              size={scale(14)}
              color={Colors.LogoColor2}
            />
          </View>

          <View style={styles.featuresWrapper}>
            {FEATURES.map(item => (
              <View key={item.id} style={styles.featureCard}>
                <View style={styles.featureIconContainer}>
                  <MaterialCommunityIcons
                    name={item.icon}
                    size={scale(16)}
                    color={Colors.primary}
                  />
                </View>

                <Text style={styles.featureHeading}>{item.title}</Text>

                <Text style={styles.featureDescription}>
                  {item.description}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* ================= CTA ================= */}

        <View style={styles.footerContainer}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.button}
            onPress={handleGetStarted}>
            <MaterialCommunityIcons
              name="shimmer"
              size={scale(18)}
              color={Colors.White}
            />

            <Text style={styles.buttonText}>Get Started</Text>

            <Feather name="arrow-right" size={scale(18)} color={Colors.White} />
          </TouchableOpacity>

          {/* Footer */}
          {/* <View style={styles.footerContainer}>
            <Feather name="lock" size={scale(12)} color={Colors.primary} />

            <Text style={styles.footerText}>
              Your conversations are private and secure
            </Text>
          </View> */}
        </View>
      </View>
    </Container>
  );
};

export default React.memo(AiLanding);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  closeButton: {
    position: 'absolute',
    top: scale(12, true),
    right: scale(16),
    zIndex: 10,
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: Colors.WhiteSmoke,
    justifyContent: 'center',
    alignItems: 'center',
  },

  contentContainer: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: scale(20),
    paddingTop: scale(6, true),
    paddingBottom: scale(8, true),
  },

  /* ================= HEADER ================= */

  topIconContainer: {
    width: scale(isSmallDevice ? 44 : 48),
    height: scale(isSmallDevice ? 44 : 48),
    borderRadius: scale(16),

    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',

    backgroundColor: Colors.White,

    shadowColor: Colors.Black,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
  },

  title: {
    fontSize: scale(isSmallDevice ? 24 : 30),
    fontWeight: '800',
    color: Colors.primary,
    alignSelf: 'center',
    marginTop: scale(6, true),
  },

  subTitle: {
    fontSize: scale(isSmallDevice ? 11 : 13),
    color: Colors.GrayBlue,
    fontWeight: '600',
    alignSelf: 'center',
    marginTop: scale(2, true),
    textAlign: 'center',
  },

  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: scale(6, true),
    gap: scale(8),
  },

  line: {
    width: scale(55),
    height: 1,
    backgroundColor: Colors.LogoColorLightShade,
  },

  description: {
    fontSize: scale(isSmallDevice ? 11 : 12),
    lineHeight: scale(isSmallDevice ? 16 : 18, true),
    color: Colors.GrayBlue,
    textAlign: 'center',
    marginTop: scale(6, true),
    paddingHorizontal: scale(10),
  },

  /* ================= MOBILE ================= */

  mockupWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  mobileContainer: {
    width: scale(isSmallDevice ? 170 : 160),
    height: scale(isSmallDevice ? 260 : 280, true),

    borderRadius: scale(24),
    borderWidth: scale(4),
    borderColor: Colors.primary,

    backgroundColor: Colors.White,

    paddingTop: scale(12, true),
    paddingHorizontal: scale(10),

    shadowColor: Colors.Black,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },

  notch: {
    width: scale(50),
    height: scale(4, true),
    borderRadius: scale(10),
    backgroundColor: Colors.LogoColor2,
    alignSelf: 'center',
    marginBottom: scale(12, true),
  },

  userMessage: {
    alignSelf: 'flex-end',

    backgroundColor: Colors.LogoColor2,

    padding: scale(8),

    borderRadius: scale(10),
    borderBottomRightRadius: scale(3),

    maxWidth: '85%',
  },

  userMessageText: {
    color: Colors.White,
    fontSize: scale(isSmallDevice ? 8 : 10),
    lineHeight: scale(13, true),
    fontWeight: '600',
  },

  aiMessage: {
    backgroundColor: Colors.WhiteSmoke,

    marginTop: scale(8, true),

    padding: scale(8),

    borderRadius: scale(10),

    maxWidth: '90%',
  },

  aiMessageText: {
    color: Colors.Dark,
    fontSize: scale(isSmallDevice ? 8 : 9),
    lineHeight: scale(13, true),
    fontWeight: '500',
  },

  inputContainer: {
    marginTop: 'auto',

    marginBottom: scale(8, true),

    height: scale(32, true),

    borderRadius: scale(10),

    borderWidth: 1,
    borderColor: Colors.Gray,

    paddingLeft: scale(10),
    paddingRight: scale(4),

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  placeholder: {
    color: Colors.GrayDark,
    fontSize: scale(9),
  },

  micButton: {
    width: scale(24),
    height: scale(24),

    borderRadius: scale(8),

    backgroundColor: Colors.primary,

    justifyContent: 'center',
    alignItems: 'center',
  },

  /* Floating Icons */

  leftFloatingIcon: {
    position: 'absolute',
    left: scale(20),
    top: scale(50, true),

    width: scale(42),
    height: scale(42),

    borderRadius: scale(21),

    backgroundColor: Colors.White,

    justifyContent: 'center',
    alignItems: 'center',

    zIndex: 10,

    shadowColor: Colors.Black,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
  },

  rightFloatingIcon: {
    position: 'absolute',
    right: scale(20),
    bottom: scale(50, true),

    width: scale(40),
    height: scale(40),

    borderRadius: scale(20),

    backgroundColor: Colors.White,

    justifyContent: 'center',
    alignItems: 'center',

    zIndex: 10,

    shadowColor: Colors.Black,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
  },

  /* ================= FEATURES ================= */

  featureTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: scale(8, true),
    gap: scale(6),
  },

  featureTitle: {
    fontSize: scale(isSmallDevice ? 13 : 14),
    fontWeight: '700',
    color: Colors.primary,
  },

  featuresWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  featureCard: {
    width: '23%',

    backgroundColor: Colors.White,

    paddingVertical: scale(8, true),
    paddingHorizontal: scale(4),

    borderRadius: scale(12),

    alignItems: 'center',

    shadowColor: Colors.Black,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 4,
  },

  featureIconContainer: {
    width: scale(32),
    height: scale(32),

    borderRadius: scale(16),

    backgroundColor: Colors.MintWhite,

    justifyContent: 'center',
    alignItems: 'center',

    marginBottom: scale(4, true),
  },

  featureHeading: {
    fontSize: scale(isSmallDevice ? 9 : 10),
    color: Colors.Dark,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: scale(13, true),
  },

  featureDescription: {
    fontSize: scale(isSmallDevice ? 7 : 8),
    color: Colors.GrayBlue,
    fontWeight: '400',
    textAlign: 'center',
    lineHeight: scale(10, true),
    marginTop: scale(2, true),
  },

  /* ================= BUTTON ================= */

  button: {
    height: scale(44, true),

    borderRadius: scale(16),

    backgroundColor: Colors.primary,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    gap: scale(8),

    shadowColor: Colors.primary,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },

  buttonText: {
    color: Colors.White,
    fontSize: scale(isSmallDevice ? 15 : 16),
    fontWeight: '700',
  },

  /* ================= FOOTER ================= */

  footerTextContent: {
    marginTop: scale(6, true),

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    gap: scale(6),
  },

  footerContainer: {
    marginBottom: scale(12, true),
  },
  footerText: {
    color: Colors.GrayBlue,
    fontSize: scale(10),
    fontWeight: '500',
  },
});
