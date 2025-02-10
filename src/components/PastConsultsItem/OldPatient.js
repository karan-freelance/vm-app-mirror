import React, {memo, useCallback, useState, useRef} from 'react';
import {
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
  Modal,
  FlatList,
  Pressable,
  LayoutRectangle,
} from 'react-native';
import Text from '@components/Text';
import {Colors, Constants, Routes} from '@configs';
import Theme from '@style/Theme';
import {ConsultsStatus, ConsultsType} from '@configs/Const';
import {useNavigation} from '@react-navigation/native';
import {useTheme} from '@configs/Theme';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

export const getStatus = status => {
  switch (status) {
    case ConsultsStatus.stillInProgress:
      return {statusName: 'Still in Progress', statusColor: Colors.BlueCrayola};
    case ConsultsStatus.accepted:
      return {statusName: 'Accepted', statusColor: Colors.TealBlue};
    case ConsultsStatus.unConFirmed:
      return {statusName: 'Unconfirmed', statusColor: Colors.Orange};
    case ConsultsStatus.completed:
      return {statusName: 'Completed', statusColor: Colors.Jade};
    case ConsultsStatus.iDeclined:
      return {statusName: 'I Declined', statusColor: Colors.RedNeonFuchsia};
    case ConsultsStatus.iCanceled:
      return {statusName: 'I Canceled', statusColor: Colors.RedNeonFuchsia};
    case ConsultsStatus.patientCanceled:
      return {
        statusName: 'Patient Canceled',
        statusColor: Colors.RedNeonFuchsia,
      };
    default:
      return {statusName: 'Unconfirmed', statusColor: Colors.Orange};
  }
};

const OldPatient = memo(props => {
  let typeName;
  let iconSource;
  const {statusName, statusColor} = getStatus(props.status);

  const {navigate} = useNavigation();
  const {theme} = useTheme();

  const [menuVisible, setMenuVisible] = useState(false);
  const [menuPosition, setMenuPosition] = useState({top: 0, left: 0});
  const itemRef = useRef(null);

  const toggleMenu = useCallback(() => setMenuVisible(prev => !prev), []);

  const onPressItem = useCallback(() => {
    navigate(Routes.PastConsultDetail, {
      item: props,
      statusColor: statusColor,
      statusName: statusName,
    });
  }, [navigate, statusColor, statusName]);

  const menuOptions = [
    {label: 'Prescription', icon: 'stethoscope', action: () => onPressItem()},
    {
      label: 'Appointment',
      icon: 'calendar',
      action: () => console.log('Reschedule Clicked'),
    },
    {
      label: 'Add to waiting list',
      icon: 'arrow-right',
      action: () => console.log('Cancel Clicked'),
    },
    {
      label: 'Add Remark',
      icon: 'plus',
      action: () => console.log('Cancel Clicked'),
    },
    {
      label: 'View Remark',
      icon: 'info-circle',
      action: () => console.log('Cancel Clicked'),
    },
    {
      label: 'Edit Status',
      icon: 'pencil',
      action: () => console.log('Cancel Clicked'),
    },
    {
      label: 'Delete',
      icon: 'trash',
      action: () => console.log('Cancel Clicked'),
    },
  ];

  const onMenuPress = () => {
    if (itemRef.current) {
      itemRef.current.measureInWindow((x, y, width, height) => {
        setMenuPosition({top: y + height / 2, left: x + width / 2});
        setMenuVisible(true);
      });
    }
  };

  return (
    <TouchableOpacity
      ref={itemRef}
      style={[styles.container, {backgroundColor: theme.backgroundItem}]}
      onPress={onMenuPress}>
      {/* Profile Image & Icon */}
      {props.user.img && (
        <View style={{width: 56, height: 56}}>
          <Image source={props.user.img} style={{width: 56, height: 56}} />
          <View style={styles.iconContainer}>
            <Image source={iconSource} />
          </View>
        </View>
      )}

      {/* Details Section */}
      <View style={{flex: 1, marginLeft: 24}}>
        <View style={Theme.flexRow}>
          <Text size={13} lineHeight={16} color={Colors.GrayBlue}>
            {props.type}
          </Text>
          <Text size={13} lineHeight={16} marginLeft={18} color={statusColor}>
            {props.status}
          </Text>
        </View>
        <Text size={15} lineHeight={18} bold marginTop={8}>
          {props.user.name}
        </Text>
        <Text size={13} lineHeight={16} marginTop={8}>
          Last Visit : {props.time.date}
        </Text>
      </View>

      {/* Three-Dot Menu */}
      <TouchableOpacity onPress={onMenuPress} style={styles.menuButton}>
        <FontAwesome name="ellipsis-v" size={20} color={Colors.GrayBlue} />
      </TouchableOpacity>

      {/* Action Menu Modal with Dynamic Positioning */}
      {menuVisible && (
        <Modal
          transparent
          animationType="fade"
          visible={menuVisible}
          onRequestClose={toggleMenu}>
          <Pressable style={styles.overlay} onPress={toggleMenu}>
            <View
              style={[
                styles.menuContainer,
                {top: menuPosition.top, left: menuPosition.left},
              ]}>
              <FlatList
                data={menuOptions}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({item}) => (
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => {
                      item.action();
                      toggleMenu();
                    }}>
                    {/* FontAwesome Icon */}
                    <FontAwesome
                      name={item.icon}
                      size={16}
                      color={Colors.GrayBlue}
                      style={styles.menuIcon}
                    />
                    {/* Label Text */}
                    <Text size={14} style={styles.menuText}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          </Pressable>
        </Modal>
      )}
    </TouchableOpacity>
  );
});

export default OldPatient;

const styles = StyleSheet.create({
  container: {
    padding: 24,
    borderRadius: 16,
    width: Constants.width - 48,
    ...Theme.shadow,
    ...Theme.flexRow,
    marginBottom: 5,
    marginTop: 10,
    position: 'relative',
  },
  iconContainer: {
    width: 24,
    height: 24,
    position: 'absolute',
    bottom: -8,
    right: -8,
  },
  menuButton: {
    padding: 10,
  },
  menuIcon: {
    width: 20,
    height: 20,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  menuContainer: {
    backgroundColor: 'white',
    width: 190,
    borderRadius: 8,
    padding: 8,
    position: 'absolute',
    elevation: 5,
  },
  menuItem: {
    flexDirection: 'row', // ✅ Align items in a row
    alignItems: 'center', // ✅ Align vertically
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  menuIcon: {
    marginRight: 10, // ✅ Space between icon & text
  },
  menuText: {
    color: Colors.GrayBlue,
  },
});
