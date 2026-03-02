import React from 'react';
import {
  View,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';

import Text from '@components/Text';
import Colors from '@configs/Colors';
import scale from '@utils/scale';

const Card = ({
  item,
  index,
  isExpanded,
  onToggleExpand,
  onPressMenu,
  menuButtonRefs,
  cardConfig,
  onActionPress,
  menuActions = [],
}) => {
  const {
    titleField,
    subtitleFields = [],
    statusField,
    statusColors = {},
    expandedFields = [],
    actionButtons = [],
    showViewMore = true,
    customStyles = {},
    rightField,
  } = cardConfig;

  // Check if any menu action should be visible
  const hasVisibleMenuActions = menuActions.some(action => {
    const shouldShow =
      action.show !== undefined
        ? typeof action.show === 'function'
          ? action.show(item)
          : action.show
        : action.condition !== undefined
        ? typeof action.condition === 'function'
          ? action.condition(item)
          : action.condition
        : true;
    return shouldShow;
  });

  const getStatusColor = status => {
    return statusColors[status] || '#757575';
  };

  const getIconComponent = type => {
    switch (type) {
      case 'MaterialIcons':
        return MaterialIcons;
      case 'MaterialCommunityIcons':
        return MaterialCommunityIcons;
      case 'FontAwesome':
        return FontAwesome;
      case 'FontAwesome5':
        return FontAwesome5;
      case 'Feather':
        return Feather;
      case 'Ionicons':
        return Ionicons;
      default:
        return Feather;
    }
  };

  const renderSubtitleField = (field, idx) => {
    const IconComponent = getIconComponent(field.iconType || 'MaterialIcons');
    const rawValue = item[field.key];
    const value = field.render ? field.render(rawValue, item) : rawValue;

    return (
      <View key={idx} style={styles.infoRow}>
        {field.icon && (
          <IconComponent name={field.icon} size={scale.font(14)} color="#666" />
        )}
        <Text style={styles.detail}>
          {field.label ? `${field.label}: ` : ''}
          {value ?? 'N/A'}
        </Text>
      </View>
    );
  };

  const renderExpandedSection = (section, idx) => {
    const IconComponent = getIconComponent(section.iconType || 'MaterialIcons');

    return (
      <View key={idx} style={styles.section}>
        <View style={styles.sectionTitleContainer}>
          {section.icon && (
            <IconComponent
              name={section.icon}
              size={scale.font(16)}
              color="#0a7d3e"
            />
          )}
          <Text style={styles.sectionTitle}>{section.title}</Text>
        </View>

        {section.fields.map((field, fieldIdx) => {
          const rawValue = item[field.key];

          // 👇 render ne value + item banne pass karo
          const renderedValue = field.render
            ? field.render(rawValue, item)
            : rawValue ?? field.defaultValue ?? 'N/A';

          return (
            <View key={fieldIdx} style={{marginBottom: 6}}>
              {/* joiye to pure custom JSX return kari sako */}
              {React.isValidElement(renderedValue) ? (
                renderedValue
              ) : (
                <Text style={styles.remarkText}>
                  {field.label ? `${field.label}: ` : ''}
                  {renderedValue}
                </Text>
              )}
            </View>
          );
        })}
      </View>
    );
  };

  const renderActionButton = (button, idx) => {
    // Check if button should be shown based on condition
    const shouldShow =
      button.show !== undefined
        ? typeof button.show === 'function'
          ? button.show(item)
          : button.show
        : button.condition !== undefined
        ? typeof button.condition === 'function'
          ? button.condition(item)
          : button.condition
        : true;

    if (!shouldShow) {
      return null;
    }

    const IconComponent = getIconComponent(button.iconType || 'Feather');

    return (
      <TouchableOpacity
        key={idx}
        style={[
          button.type === 'full'
            ? styles.fullActionButton
            : styles.smallActionButton,
          button.style,
          customStyles.actionButton,
        ]}
        onPress={() => onActionPress(button.action, item)}
        activeOpacity={0.7}>
        {button.icon && (
          <IconComponent
            name={button.icon}
            size={scale.font(button.type === 'full' ? 14 : 12)}
            color={button.iconColor || Colors.LogoColor}
          />
        )}
        <Text
          style={[
            button.type === 'full'
              ? styles.fullButtonText
              : styles.smallButtonText,
            {color: button.textColor || Colors.LogoColor},
            customStyles.actionButtonText,
          ]}>
          {button.text}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.genericCard, customStyles.card]}>
      {/* Header */}
      <TouchableOpacity
        activeOpacity={0.7}
        style={[styles.cardHeader, customStyles.cardHeader]}>
        <View style={styles.infoContainer}>
          <View style={styles.mainInfo}>
            <Text style={[styles.title, customStyles.title]} numberOfLines={1}>
              {item[titleField]}
            </Text>
            {subtitleFields.map(renderSubtitleField)}
          </View>
        </View>
        <View style={styles.headerActions}>
          {rightField && (
            <View
              style={[
                styles.rightBadge,
                rightField.containerStyle,
                customStyles.rightBadge,
              ]}>
              <Text
                style={[
                  styles.rightBadgeText,
                  rightField.textStyle,
                  customStyles.rightBadgeText,
                ]}>
                {rightField.render
                  ? rightField.render(item[rightField.key], item)
                  : item[rightField.key]}
              </Text>
            </View>
          )}
          {statusField && (
            <View style={styles.statusContainer}>
              <View
                style={[
                  styles.statusBadge,
                  {backgroundColor: getStatusColor(item[statusField])},
                  customStyles.statusBadge,
                ]}>
                <Text style={[styles.statusText, customStyles.statusText]}>
                  {item[statusField]}
                </Text>
              </View>
            </View>
          )}
          {hasVisibleMenuActions && (
            <TouchableWithoutFeedback onPress={onPressMenu}>
              <View
                style={styles.menuButton}
                ref={ref => (menuButtonRefs.current[index] = ref)}>
                <Feather
                  name="more-vertical"
                  size={scale.font(20)}
                  color="#555"
                />
              </View>
            </TouchableWithoutFeedback>
          )}
        </View>
      </TouchableOpacity>

      {/* View More Button */}
      {showViewMore && (
        <TouchableOpacity
          style={[styles.viewMoreButton, customStyles.viewMoreButton]}
          activeOpacity={0.7}
          onPress={onToggleExpand}>
          <Text semiBold size={15} style={styles.viewMoreText}>
            {isExpanded ? 'View Less' : 'View More'}
          </Text>
          <MaterialIcons
            name={isExpanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
            size={scale.font(16)}
            color="#0a7d3e"
          />
        </TouchableOpacity>
      )}

      {/* Expanded Content */}
      {isExpanded && expandedFields.length > 0 && (
        <View style={[styles.expandedContent, customStyles.expandedContent]}>
          {expandedFields.map(renderExpandedSection)}

          {/* Action Buttons */}
          {actionButtons.length > 0 && (
            <View
              style={[
                styles.actionButtonsContainer,
                customStyles.actionButtonsContainer,
              ]}>
              {actionButtons.map(renderActionButton)}
            </View>
          )}
        </View>
      )}
    </View>
  );
};

export default Card;

const styles = StyleSheet.create({
  genericCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: scale(12),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: scale(16),
    alignItems: 'flex-start',
  },
  infoContainer: {
    flex: 1,
    marginRight: scale(12),
  },
  mainInfo: {
    flex: 1,
  },
  title: {
    fontSize: scale.font(16),
    fontWeight: '600',
    color: '#000',
    marginBottom: scale(8),
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(4),
  },
  detail: {
    fontSize: scale.font(13),
    color: '#555',
    marginLeft: scale(6),
  },
  headerActions: {
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
  },
  rightBadge: {
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    borderRadius: 16,
    backgroundColor: '#E3F6E9',
    marginBottom: scale(8),
  },
  rightBadgeText: {
    fontSize: scale.font(13),
    fontWeight: '600',
    color: '#0a7d3e',
  },
  statusContainer: {
    marginBottom: scale(8),
  },
  statusBadge: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    borderRadius: 16,
  },
  statusText: {
    color: 'white',
    fontSize: scale.font(12),
    fontWeight: '500',
  },
  menuButton: {
    padding: scale(4),
  },
  viewMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(12),
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#fafafa',
  },
  viewMoreText: {
    color: '#0a7d3e',
    fontWeight: '500',
    marginRight: scale(4),
  },
  expandedContent: {
    padding: scale(16),
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  section: {
    marginBottom: scale(16),
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(8),
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: scale(6),
  },
  sectionTitle: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#0a7d3e',
    marginLeft: scale(6),
  },
  remarkText: {
    fontSize: scale.font(13),
    color: '#555',
    lineHeight: scale.font(18),
    marginBottom: scale(4),
  },
  actionButtonsContainer: {
    marginTop: scale(8),
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(4),
  },
  fullActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(12),
    paddingHorizontal: scale(16),
    borderRadius: 8,
    marginBottom: scale(8),
    width: '100%',
    borderWidth: 1,
    backgroundColor: 'white',
  },
  smallActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(8),
    paddingHorizontal: scale(6),
    borderRadius: 6,
    marginBottom: scale(4),
    width: '23.5%',
    borderWidth: 1,
    backgroundColor: 'white',
  },
  fullButtonText: {
    fontSize: scale.font(14),
    fontWeight: '600',
    marginLeft: scale(6),
  },
  smallButtonText: {
    fontSize: scale.font(11),
    fontWeight: '500',
    marginLeft: scale(4),
  },
});
