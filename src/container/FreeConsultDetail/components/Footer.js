import React, { memo, useCallback, useRef } from 'react';
import { StyleSheet, Image, TouchableOpacity, View, LayoutAnimation, UIManager, Platform } from 'react-native';
import Text from '@components/Text';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import { Colors } from '@configs';
import DropList from '@components/DropList';
import QuestionItem from '@components/QuestionItem';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const Footer = memo(() => {
  const renderRelatedTopic = useCallback((item) => (
    <TouchableOpacity
      key={item.id.toString()}
      style={{
        padding: 24,
        borderBottomWidth: 1,
        borderBottomColor: Colors.WhiteSmoke,
      }}
    >
      <Text size={15} lineHeight={24} color={Colors.BlueCrayola} medium>
        {item.name}
      </Text>
    </TouchableOpacity>
  ), []);

  const renderRelatedQuestion = useCallback((item) => (
    <QuestionItem
      key={item.id.toString()}
      question={item.question}
      numberAnswered={item.numberAnswered}
      questionColor={Colors.BlueCrayola}
    />
  ), []);

  const expandList = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    // This function can be used to handle state changes that cause list expansion.
  };

  return (
    <View style={styles.container}>
      <ButtonLinear
        white
        title="More Answers"
        style={{ marginTop: 14 }}
        leftChildren={
          <Image
            source={require('images/ic_arr_down.png')}
            style={{ marginRight: 8 }}
          />
        }
        onPress={expandList} // Add animation on button press if needed
      />
      <DropList
        data={dataRelatedTopic}
        renderItem={renderRelatedTopic}
        numberShow={4}
        title="Related Topics"
        icon={require('images/ic_topic.png')}
        expandAnimation={expandList} // Optional: trigger layout animation in DropList
      />
      <DropList
        data={dataRelatedQuestions}
        renderItem={renderRelatedQuestion}
        numberShow={3}
        title="Related Questions"
        icon={require('images/ic_help_white.png')}
        expandAnimation={expandList} // Optional: trigger layout animation in DropList
      />
    </View>
  );
});

export default Footer;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.White,
  },
});

const dataRelatedTopic = [
  { id: 0, name: 'Flu (Influenza)' },
  { id: 1, name: 'Heart diseases' },
  { id: 2, name: 'Asthma' },
  { id: 3, name: 'Heart attack' },
  { id: 4, name: 'Heart attack' },
  { id: 5, name: 'Flu (Influenza)' },
];

const dataRelatedQuestions = [
  {
    id: 0,
    question: `Why is it when I'm sick, it gets worse at night, whether it's flu or cold?`,
    numberAnswered: 5,
  },
  {
    id: 1,
    question: `Is it true that if you get a cold, flu etc., and you count 3 days backwards, that's when you caught the germ?`,
    numberAnswered: 2,
  },
  {
    id: 2,
    question: `I've been getting excessive nosebleeds all day. I don't smoke, do drugs, or drink, and I don't have asthma...`,
    numberAnswered: 8,
  },
  {
    id: 3,
    question: `Why is it when I'm sick, it gets worse at night, whether it's flu or cold?`,
    numberAnswered: 5,
  },
  {
    id: 4,
    question: `Why is it when I'm sick, it gets worse at night, whether it's flu or cold?`,
    numberAnswered: 5,
  },
];
