import {
  NavigationHelpersContext,
  useFocusEffect,
  useNavigation,
} from "@react-navigation/native";
import ButtonIconHeader from "@components/ButtonIconHeader";
import { Colors, Routes } from "@configs";
import { SOCIAL_MEDIA_ICON } from "@images/SocialMedia";
import React, { memo, useCallback, useLayoutEffect, useState } from "react";
import { StyleSheet, View, Image } from "react-native";
import { TouchableOpacity } from "react-native-gesture-handler";
import Theme from "@style/Theme";
import Text from "@components/Text";
import TextInput from "@components/TextInput";
import { width } from "@configs/Const";
import Container from "@components/Layout/Container";
import { useTheme } from "@configs/Theme";
import LayoutItem from "@components/Layout/LayoutItem";
import scale from "@utils/scale";


export const SOCIAL_MEDIA = [
  {
    icon: SOCIAL_MEDIA_ICON.facebook,
  },
  {
    icon: SOCIAL_MEDIA_ICON.instagram,
  },
  {
    icon: SOCIAL_MEDIA_ICON.twitter,
  },
  {
    icon: SOCIAL_MEDIA_ICON.mail,
  },
];

export default memo(() => {
  const { setOptions, navigate } = useNavigation();
  const { theme } = useTheme();
  useLayoutEffect(() => {
    setOptions({
      title: null,
      headerStyle: {
        shadowColor: "transparent",
        shadowRadius: 0,
        shadowOffset: { height: 0 },
        elevation: 0,
        backgroundColor: theme.background,
      },
      headerLeft: () => <ButtonIconHeader marginLeft={24} />,
    });
  });

  const onCopied = () => {};

  return (
    <Container style={styles.container}>
      <Text style={styles.headerText}>Invite Experts</Text>
      <Text style={styles.regularText}>
        Share refferal link to other experts and get $100 when the expert join
        and verify successfully.
      </Text>
      <LayoutItem style={styles.view}>
        <TextInput
          style={styles.promotionCode}
          value={"doctorplus.com/referral/u249202"}
          editable={false}
        />
        <TouchableOpacity onPress={onCopied}>
          <Text style={styles.copy}>Copied</Text>
        </TouchableOpacity>
      </LayoutItem>
      <Text>Share via</Text>
      <View style={styles.socialMedia}>
        {SOCIAL_MEDIA.map((item, index) => {
          const { icon } = item;
          return (
            <TouchableOpacity
              onPress={() => {}}
              key={index}
              style={styles.socialMediaIcon}
            >
              <Image source={icon} />
            </TouchableOpacity>
          );
        })}
      </View>
      <Text style={styles.regularText}>
        You'll see a preview before anything is posted. Please only share the
        offer with experts you know would be happy to receive it.
      </Text>
    </Container>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  headerText: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 24,
    marginBottom: 40,
  },
  regularText: {
    fontSize: 13,
    lineHeight: 22,
  },
  promotionCode: {
    backgroundColor: Colors.White,
    width: scale(260),
    height: 48,
    color: Colors.DarkJungleGreen,
    marginRight: 15,
    borderWidth: 0,
  },
  copy: {
    color: Colors.Jade,
  },
  view: {
    height: 48,
    marginTop: 24,
    marginBottom: 32,
    color: Colors.DarkJungleGreen,
    borderRadius: 8,
    elevation: 5,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: Colors.boxShadow,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
  },
  socialMedia: {
    ...Theme.flexRow,
    marginTop: 21,
    marginBottom: 24,
    justifyContent: "center",
  },
  socialMediaIcon: {
    marginHorizontal: 12,
  },
});
