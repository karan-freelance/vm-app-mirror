'use client';

import React from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Image,
  FlatList,
  Text as RNText,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {getFileType, getFileIcon} from '@utils/fileViewerHelper';
import Layout from '@components/Layout/Layout';
import Text from '@components/Text';
import scale from '@utils/scale';
import Theme from '@style/Theme';

function PrescriptionFilesSection({
  selectedFiles,
  onShowFileSelection,
  onRemoveFile,
  onOpenDocument,
  onEditTitle,
}) {
  const renderSelectedFile = ({item}) => {
    const fileType = item.fileType || getFileType(item.name, item.type);
    const isImage = fileType === 'image';
    const iconConfig = getFileIcon(fileType);

    return (
      <View style={styles.selectedFileContainer}>
        {/* Left: preview */}
        {isImage ? (
          <TouchableOpacity onPress={() => onOpenDocument(item)}>
            <Image source={{uri: item.uri}} style={styles.selectedImage} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => onOpenDocument(item)}
            style={styles.documentIcon}>
            <MaterialCommunityIcons
              name={iconConfig.name}
              size={48}
              color={iconConfig.color}
            />
            <RNText style={styles.viewText}>Tap to view</RNText>
          </TouchableOpacity>
        )}
        {/* Right: content */}
        <View style={styles.fileRight}>
          {/* Editable title (without extension) */}
          <TouchableOpacity
            style={styles.titleClickable}
            onPress={() => onEditTitle(item.id, item.title)}>
            <RNText style={styles.titleText} numberOfLines={2}>
              {item.title || 'Tap to add title'}
            </RNText>
            <Feather
              name="edit-2"
              size={16}
              color="#666"
              style={styles.editIcon}
            />
          </TouchableOpacity>

          {/* Filename + badges */}
          <View style={styles.metaRow}>
            <RNText style={styles.fileName} numberOfLines={1}>
              {item.name}
            </RNText>

            <View style={styles.badgeRow}>
              {item.isExisting && (
                <RNText style={[styles.badge, styles.badgeExisting]}>
                  Existing
                </RNText>
              )}
              {item.isNew && (
                <RNText style={[styles.badge, styles.badgeNew]}>New</RNText>
              )}
            </View>
          </View>
        </View>
        {/* Remove */}
        <TouchableOpacity
          style={styles.removeBtn}
          onPress={() => onRemoveFile(item)}
          hitSlop={{top: 8, right: 8, bottom: 8, left: 8}}>
          <Feather name="x" size={18} color="#ef4444" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <Layout style={styles.card}>
      <Text size={20} lineHeight={24} bold marginBottom={16}>
        Prescription Files
      </Text>

      <TouchableOpacity
        style={styles.selectFilesContainer}
        onPress={onShowFileSelection}>
        <Feather name="plus" size={24} color="#0a7d3e" />
        <RNText style={styles.selectFilesText}>
          Select Prescription Files
        </RNText>
        <RNText style={styles.selectFilesSubText}>
          Camera • Gallery • Documents (PDF)
        </RNText>
      </TouchableOpacity>

      {/* Display selected files */}
      {selectedFiles.length > 0 && (
        <View style={styles.selectedFilesSection}>
          <RNText style={styles.selectedFilesTitle}>
            Selected Files ({selectedFiles.length})
          </RNText>
          <FlatList
            data={selectedFiles}
            renderItem={renderSelectedFile}
            keyExtractor={item => item.id.toString()}
            scrollEnabled={false}
          />
        </View>
      )}
    </Layout>
  );
}

export default PrescriptionFilesSection;

const styles = StyleSheet.create({
  card: {
    ...Theme.defaultcard,
    marginBottom: scale(16),
  },
  selectFilesContainer: {
    borderWidth: 2,
    borderColor: '#0a7d3e',
    borderStyle: 'dashed',
    borderRadius: scale(8),
    padding: scale(30),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fffe',
  },
  selectFilesText: {
    color: '#0a7d3e',
    marginTop: scale(8),
    fontSize: scale.font(16),
    fontWeight: '600',
  },
  selectFilesSubText: {
    color: '#666',
    marginTop: scale(4),
    fontSize: scale.font(12),
  },
  selectedFilesSection: {
    marginTop: scale(16),
  },
  selectedFilesTitle: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: '#333',
    marginBottom: scale(8),
  },
  selectedFileContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    marginBottom: 10,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    position: 'relative',
    gap: 12,
  },
  selectedImage: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
  },
  documentIcon: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewText: {
    fontSize: 9,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  fileRight: {
    flex: 1,
  },
  titleClickable: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
    marginBottom: 8,
  },
  titleText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  editIcon: {
    marginLeft: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fileName: {
    flex: 1,
    fontSize: 13,
    color: '#374151',
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
  },
  badge: {
    fontSize: scale.font(10),
    paddingHorizontal: scale(6),
    paddingVertical: scale(2),
    borderRadius: scale(4),
    alignSelf: 'flex-start',
    marginTop: scale(4),
  },
  badgeExisting: {
    color: '#0a7d3e',
    backgroundColor: '#e8f5ee',
  },
  badgeNew: {
    color: '#ff6b35',
    backgroundColor: '#fff4f0',
  },
  removeBtn: {
    padding: scale(8),
    backgroundColor: '#fff',
    borderRadius: scale(20),
    borderWidth: 1,
    borderColor: '#ff4444',
  },
});
