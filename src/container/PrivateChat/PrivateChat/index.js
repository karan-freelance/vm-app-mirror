import React, { memo } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  FlatList,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import Text from '@components/Text';
import SearchBox from '@components/Home/SearchBox';
import { Colors, Routes } from '@configs';
import Theme from '@style/Theme';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { LIST_DOCTOR_DATA, PRIVATE_CHAT } from '@configs/Data';
import keyExtractor from '@utils/keyExtractor';
import PrivateChatItem from '@components/PrivateChat/PrivateChatItem';
import Container from '@components/Layout/Container';


export default memo(() => {
  const { navigate } = useNavigation();
  const [search, setSearch] = React.useState('');
  const [listDoctor, setListDoctor] = React.useState([]);
  const [privateChat, setPrivateChat] = React.useState([]);

  useFocusEffect(
    React.useCallback(() => {
      setListDoctor(LIST_DOCTOR_DATA);
      setPrivateChat(PRIVATE_CHAT);
    }, []),
  );

  const listHeaderComponent = React.useCallback(() => {
    return (
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          contentContainerStyle={styles.contentStyle}
        >
          {listDoctor.map((item, index) => {
            const { avatar, name, online } = item;
            return (
              <TouchableOpacity
                style={{ width: 80, marginRight: 16, alignItems: 'center' }}
                key={index}
              >
                <Image style={styles.avatar} source={avatar} />
                <Text center marginTop={12} size={11} lineHeight={14}>
                  {name}
                </Text>
                <View style={styles.statusView}>
                  <View
                    style={[
                      styles.circle,
                      {
                        backgroundColor: online
                          ? Colors.Malachite
                          : Colors.RedNeonFuchsia,
                      },
                    ]}
                  />
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  }, [listDoctor]);

  const handlePressMessage = React.useCallback(() => {
    navigate(Routes.ChatDetail);
  }, []);

  const renderItem = React.useCallback(({ item }) => {
    return <PrivateChatItem onPress={handlePressMessage} {...item} />;
  }, []);

  return (
    <Container style={styles.container}>
      <View style={styles.searchView}>
        <SearchBox
          placeholder={'Search...'}
          borderColor={Colors.TealBlue}
          value={search}
          onChangeText={setSearch}
          style={styles.searchBox}
        />
      </View>
      <FlatList
        data={privateChat}
        renderItem={renderItem}
        ListHeaderComponent={listHeaderComponent}
        keyExtractor={keyExtractor}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
      />
    </Container>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchBox: {},
  searchView: {
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  avatar: {
    width: 64,
    height: 64,
  },
  statusView: {
    width: 14,
    height: 14,
    borderRadius: 14,
    backgroundColor: Colors.White,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    shadowOpacity: 0.5,
    position: 'absolute',
    right: 8,
    ...Theme.center,
  },
  circle: {
    width: 10,
    height: 10,
    borderRadius: 10,
  },
  contentStyle: {
    paddingHorizontal: 24,
    marginTop: 24,
  },
});
