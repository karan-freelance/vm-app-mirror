import React, { memo } from 'react';
import { View, StyleSheet, TextInput, TouchableOpacity, Animated } from 'react-native';
import Text from '@components/Text';
import { Colors } from '@configs';
import { useKeyboardShowTranslation } from '@hooks/useKeyboardShowTranslation';

const ModalNote = memo((props) => {
  const { note, setNote, close } = props;
  const { animatedStyle } = useKeyboardShowTranslation();

  return (
    <View style={styles.overlay}>
      <TouchableOpacity
        style={StyleSheet.absoluteFillObject}
        onPress={close}
      />
      <Animated.View style={[styles.modalContainer, animatedStyle]}>
        <View style={styles.textInputContainer}>
          <TextInput
            multiline
            style={styles.textInput}
            value={note}
            onChangeText={setNote}
            maxLength={150}
            autoFocus
          />
        </View>
        <Text
          right
          marginRight={24}
          size={11}
          lineHeight={14}
          color={Colors.GrayBlue}
        >
          {note.length}/150
        </Text>
      </Animated.View>
    </View>
  );
});

export default ModalNote;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#00000020',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: Colors.White,
    borderColor: Colors.Isabelline,
    borderWidth: 1,
    borderRadius: 8,
    marginHorizontal: 24,
    marginTop: 4,
    marginBottom: 8,
    padding: 12,
  },
  textInputContainer: {
    height: 110,
  },
  textInput: {
    flex: 1,
    lineHeight: 18,
    fontSize: 14,
  },
});
