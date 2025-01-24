import React, { memo, useCallback } from 'react';
import { View, StyleSheet, Image, TouchableOpacity } from 'react-native';
import Text from '@components/Text';
import { Colors } from '@configs';
import DoctorRate from '@components/DoctorRate';
import ButtonIcon from '@components/ButtonIcon';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Theme from '@style/Theme';
import { SOURCE_ICON } from '@images';
import ModalDoctorAgreed from '@components/ModalDoctorAgreed';
import useModalAnimation from '@hooks/useModalAnimation';


const MyAnswer = memo(
  ({ doctor, image, answer, numberAgreed, numberThanks }) => {
    const onEdit = useCallback(() => {}, []);
    const { visible, open, close, transY } = useModalAnimation();
    return (
      <View
        style={{
          borderRadius: 16,
          marginTop: 14,
          backgroundColor: Colors.White,
        }}
      >
        <View
          style={{
            padding: 16,
            borderBottomColor: Colors.WhiteSmoke,
            borderBottomWidth: 1,
          }}
        >
          <DoctorRate {...doctor} />
        </View>
        {image && <Image source={image} style={{ width: '100%' }} />}
        <View
          style={{
            padding: 16,
            borderBottomColor: Colors.WhiteSmoke,
            borderBottomWidth: 1,
          }}
        >
          <Text size={15} lineHeight={24}>
            {answer}
          </Text>
          <Text
            size={13}
            lineHeight={16}
            color={Colors.GrayBlue}
            marginTop={16}
          >
            {numberThanks} Thanks
          </Text>
          <View style={{ ...Theme.flexRowSpace, marginTop: 16 }}>
            <ButtonIcon
              icon={require('images/ic_option.png')}
              tintColor={Colors.GrayBlue}
              size={50}
              borderRadius={12}
              style={{
                borderWidth: 1,
                borderColor: Colors.Platinum,
              }}
            />

            <ButtonLinear
              white
              title="Edit"
              styleButton={{ flex: 1, marginLeft: 16 }}
              style={{ marginTop: 0 }}
              colors={[Colors.TealBlue, Colors.TealBlue]}
              onPress={onEdit}
              leftChildren={
                <Image
                  source={require('images/ic_edit.png')}
                  style={{
                    width: 24,
                    height: 24,
                    marginRight: 8,
                    tintColor: Colors.White,
                  }}
                />
              }
            />
          </View>
        </View>
        <TouchableOpacity
          style={{ padding: 16, ...Theme.flexRowSpace }}
          onPress={open}
          activeOpacity={0.54}
        >
          <View style={Theme.flexRow}>
            <Image
              source={require('images/avatar/doctor-argee-1.png')}
              style={{ marginRight: 4 }}
            />
            <Image
              source={require('images/avatar/doctor-argee-2.png')}
              style={{ marginRight: 4 }}
            />
            <Image
              source={require('images/avatar/doctor-argee-3.png')}
              style={{ marginRight: 8 }}
            />
            <Text size={13} lineHeight={16} color={Colors.GrayBlue}>
              {numberAgreed} doctors agree
            </Text>
          </View>
          <Image source={SOURCE_ICON.arrowRight} />
        </TouchableOpacity>
        <ModalDoctorAgreed {...{ visible, close, transY }} />
      </View>
    );
  },
);

export default MyAnswer;

const styles = StyleSheet.create({
  container: {},
});
