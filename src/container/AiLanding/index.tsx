import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Container from '@components/Layout/Container';

const AiLanding = () => {
  return (
    <Container style={styles.container}>
      <View>
        <Text>AiLanding</Text>
      </View>
    </Container>
  );
};

export default React.memo(AiLanding);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
