import React, { memo } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import Theme from '@style/Theme';
import Text from '@components/Text';

const Greeting = memo(() => {
  return (
    <View style={styles.container}>
      <Image
        source={require('../../../images/avatar/Rounded.png')}
        style={{ width: 40, height: 40, marginRight: 16 }}
      />
      <View style={{ justifyContent: 'space-between', height: 40 }}>
        <Text size={17} lineHeight={20} bold>
          Hi Dr,
        </Text>
        <Text size={15} lineHeight={18}>
          How’re you today?
        </Text>
      </View>
    </View>
  );
});

export default Greeting;

const styles = StyleSheet.create({
  container: {
    ...Theme.flexRow,
  },
});
