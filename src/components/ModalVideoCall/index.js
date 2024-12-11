import React, { memo, useCallback, useEffect } from 'react';
import { View, StyleSheet, Modal, Image } from 'react-native';
import Text from '@components/Text';
import ModalSlideBottom from '@components/ModalSlideBottom';
import useModalAnimation from '@hooks/useModalAnimation';
import { getBottomSpace } from 'react-native-iphone-x-helper';
import { Colors, Routes } from '@configs';
import UserInfo from '@components/ConsultDetail/UserInfo';
import scale from '@utils/scale';
import Theme from '@style/Theme';
import ButtonBorder from '@components/Buttons/ButtonBorder';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import { fakeData } from '@container/Consults/TodayConsults';
import { useNavigation } from '@react-navigation/native';
import { getStatus } from '@components/ConsultItem';
import { ConsultsType } from '@configs/Const';
import Container from '@components/Layout/Container';
import Layout from '@components/Layout/Layout';
import Line from '@components/Layout/Line';
import { useTheme } from '@configs/Theme';
import LayoutItem from '@components/Layout/LayoutItem';


const ModalVideoCall = memo(({}) => {
  const { theme } = useTheme();
  const { visible, open, close, transY } = useModalAnimation();
  const { navigate } = useNavigation();

  const onCancel = useCallback(() => {
    close();
  }, []);
  const consult = fakeData[0];

  const { statusName, statusColor } = getStatus(3);
  const onViewDetail = useCallback(() => {
    navigate(Routes.ConsultDetail, {
      item: { ...consult, status: 3, type: ConsultsType.VideoCall },
      statusColor: statusColor,
      statusName: statusName,
    });
    close();
  }, []);
  const onCallNow = useCallback(() => {
    navigate(Routes.VideoCall, { user: consult.user });
    close();
  }, [navigate, consult]);
  useEffect(() => {
    open();
  }, []);
  return (
    <Modal
      visible={visible}
      onRequestClose={close}
      transparent
      animationType={'none'}
    >
      <ModalSlideBottom onClose={close} transY={transY}>
        <LayoutItem
          style={{
            marginTop: 22,
            paddingBottom: 8 + getBottomSpace(),
          }}
        >
          <LayoutItem
            style={{
              paddingBottom: 24,
              paddingHorizontal: 24,
            }}
          >
            <Text size={17} lineHeight={20} bold>
              Private Video Call Request
            </Text>
          </LayoutItem>
          <Line />
          <LayoutItem>
            <UserInfo
              dark
              user={consult.user}
              style={{
                marginTop: 24,
                marginHorizontal: 24,
              }}
            />
            <View
              style={{
                alignSelf: 'center',
                marginTop: scale(60),
              }}
            >
              <Image source={require('images/done.png')} />
              <View
                style={{
                  position: 'absolute',
                  width: 16,
                  height: 16,
                  borderRadius: 8,
                  backgroundColor: Colors.Malachite,
                  right: -4,
                  top: -4,
                }}
              />
              <View
                style={{
                  ...StyleSheet.absoluteFillObject,
                  ...Theme.center,
                  paddingTop: 8,
                }}
              >
                <Text size={32} center color={Colors.TealBlue}>
                  56
                </Text>
              </View>
            </View>
            <Text
              size={13}
              lineHeight={16}
              color={Colors.GrayBlue}
              center
              marginTop={40}
            >
              I'm not readry to consult.{' '}
              <Text
                size={13}
                lineHeight={16}
                color={Colors.GrayBlue}
                onPress={onCancel}
                textDecorationLine={'underline'}
              >
                Cancel Request
              </Text>
            </Text>
          </LayoutItem>
          <View
            style={{ ...Theme.flexRow, marginTop: 48, marginHorizontal: 24 }}
          >
            <ButtonBorder
              style={{ flex: 1, marginRight: 8 }}
              title={'View Detail'}
              onPress={onViewDetail}
              placeholder
            />
            <ButtonLinear
              white
              styleButton={{ flex: 1, marginLeft: 8 }}
              style={{ marginTop: 0 }}
              title={'Call Now'}
              onPress={onCallNow}
            />
          </View>
        </LayoutItem>
      </ModalSlideBottom>
    </Modal>
  );
});

export default ModalVideoCall;

const styles = StyleSheet.create({
  container: {},
});
