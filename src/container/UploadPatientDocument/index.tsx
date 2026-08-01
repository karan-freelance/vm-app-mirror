import React, {useLayoutEffect} from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';

import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {getBottomSpace, getStatusBarHeight} from 'react-native-iphone-x-helper';

import Container from '@components/Layout/Container';
import Text from '@components/Text';
import Colors from '@configs/Colors';

import scale from '@utils/scale';

import {useUploadPatientDocument} from './useUploadPatientDocument';

const ICON_BG_GREEN = '#E8F5EC';
const ICON_BG_RED = '#FFEBEE';
const BORDER = '#E5E5E5';
const SUBTITLE = '#8A8A8A';
const FOOTER_BG = '#F5F5F5';
const DISABLED_BTN = '#E8E8E8';
const DISABLED_TEXT = '#9E9E9E';

type SourceCardProps = {
  icon: string;
  iconFamily?: 'feather' | 'material';
  iconColor: string;
  iconBg: string;
  title: string;
  subtitle: string;
  onPress: () => void;
};

const SourceCard = ({
  icon,
  iconFamily = 'feather',
  iconColor,
  iconBg,
  title,
  subtitle,
  onPress,
}: SourceCardProps) => (
  <TouchableOpacity
    style={styles.sourceCard}
    activeOpacity={0.7}
    onPress={onPress}>
    <View style={[styles.sourceIconCircle, {backgroundColor: iconBg}]}>
      {iconFamily === 'material' ? (
        <MaterialCommunityIcons
          name={icon}
          size={scale(20)}
          color={iconColor}
        />
      ) : (
        <Feather name={icon} size={scale(20)} color={iconColor} />
      )}
    </View>
    <Text size={13} bold center style={styles.sourceTitle} numberOfLines={2}>
      {title}
    </Text>
    <Text size={11} center style={styles.sourceSubtitle} numberOfLines={2}>
      {subtitle}
    </Text>
  </TouchableOpacity>
);

const UploadPatientDocument = () => {
  const navigation = useNavigation();

  const {
    selectedFile,
    isImage,
    iconConfig,
    canUpload,
    scanDocument,
    openGallery,
    openDocumentPicker,
    clearSelectedFile,
    handlePreviewPress,
    handleUpload,
  } = useUploadPatientDocument();

  useLayoutEffect(() => {
    navigation.setOptions({title: 'Upload Patient Document'});
  }, [navigation]);

  return (
    <Container style={styles.container}>
      {/* <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
          activeOpacity={0.7}>
          <Feather name="arrow-left" size={scale(22)} color={Colors.Dark} />
        </TouchableOpacity>
        <Text size={20} bold style={styles.headerTitle}>
          Upload Patient Document
        </Text>
        <Text size={13} style={styles.headerSubtitle}>
          Upload clear document for better results
        </Text>
      </View>
      <View style={styles.divider} /> */}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <Text size={16} bold style={styles.sectionTitle}>
          Choose Source
        </Text>
        <View style={styles.sourceRow}>
          <SourceCard
            icon="camera"
            iconColor={Colors.LogoColor}
            iconBg={ICON_BG_GREEN}
            title="Camera"
            subtitle="Take a new photo"
            onPress={scanDocument}
          />
          <SourceCard
            icon="image"
            iconColor={Colors.LogoColor}
            iconBg={ICON_BG_GREEN}
            title="Gallery"
            subtitle="Choose from gallery"
            onPress={openGallery}
          />
          <SourceCard
            icon="file-pdf-box"
            iconFamily="material"
            iconColor="#E53935"
            iconBg={ICON_BG_RED}
            title="Upload Document"
            subtitle="Upload PDF file"
            onPress={openDocumentPicker}
          />
        </View>

        <View style={styles.previewCard}>
          <Text size={16} bold style={styles.previewTitle}>
            File Preview
          </Text>
          <Text size={13} style={styles.previewSubtitle}>
            Selected file will appear here
          </Text>

          <View style={styles.previewArea}>
            {selectedFile ? (
              <>
                <TouchableOpacity
                  style={styles.clearButton}
                  onPress={clearSelectedFile}
                  hitSlop={{top: 8, right: 8, bottom: 8, left: 8}}>
                  <Feather name="x" size={scale(18)} color="#ef4444" />
                </TouchableOpacity>

                {isImage ? (
                  <TouchableOpacity
                    style={styles.previewImageWrap}
                    activeOpacity={0.85}
                    onPress={handlePreviewPress}>
                    <Image
                      source={{uri: selectedFile.uri}}
                      style={styles.previewImage}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.docPreview}
                    activeOpacity={0.85}
                    onPress={handlePreviewPress}>
                    <MaterialCommunityIcons
                      name={iconConfig.name}
                      size={scale(56)}
                      color={iconConfig.color}
                    />
                    <Text
                      size={14}
                      bold
                      center
                      style={styles.docName}
                      numberOfLines={2}>
                      {selectedFile.name}
                    </Text>
                    <Text size={12} center style={styles.tapToView}>
                      Tap to view
                    </Text>
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <View style={styles.emptyPreview}>
                <View style={styles.emptyIconCircle}>
                  <MaterialCommunityIcons
                    name="file-image-outline"
                    size={scale(28)}
                    color={Colors.LogoColor}
                  />
                </View>
                <Text size={15} bold center style={styles.emptyTitle}>
                  No file selected
                </Text>
                <Text size={12} center style={styles.emptySubtitle}>
                  Please select a file from above options to preview here
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.uploadButton,
            canUpload
              ? styles.uploadButtonEnabled
              : styles.uploadButtonDisabled,
          ]}
          activeOpacity={canUpload ? 0.7 : 1}
          disabled={!canUpload}
          onPress={handleUpload}>
          <Feather
            name="upload-cloud"
            size={scale(18)}
            color={canUpload ? Colors.White : DISABLED_TEXT}
          />
          <Text
            size={15}
            bold
            style={[
              styles.uploadButtonText,
              {color: canUpload ? Colors.White : DISABLED_TEXT},
            ]}>
            Upload
          </Text>
        </TouchableOpacity>
        <View style={styles.hintRow}>
          <Feather name="lock" size={scale(12)} color={SUBTITLE} />
          <Text size={12} style={styles.hintText}>
            Upload button will be enabled after selecting a file
          </Text>
        </View>
      </View>
    </Container>
  );
};

export default UploadPatientDocument;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.White,
    paddingTop: getStatusBarHeight(true),
  },
  header: {
    paddingHorizontal: scale(16),
    paddingTop: scale(8),
    paddingBottom: scale(14),
  },
  backButton: {
    marginBottom: scale(12),
    alignSelf: 'flex-start',
  },
  headerTitle: {
    color: Colors.Dark,
    marginBottom: scale(4),
  },
  headerSubtitle: {
    color: SUBTITLE,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: BORDER,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: scale(16),
    // paddingTop: scale(18),
    paddingBottom: scale(24),
  },
  sectionTitle: {
    color: Colors.Dark,
    marginBottom: scale(12),
  },
  sourceRow: {
    flexDirection: 'row',
    gap: scale(10),
    marginBottom: scale(20),
  },
  sourceCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: scale(12),
    paddingVertical: scale(14),
    paddingHorizontal: scale(8),
    alignItems: 'center',
    backgroundColor: Colors.White,
  },
  sourceIconCircle: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(22),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: scale(10),
  },
  sourceTitle: {
    color: Colors.Dark,
    marginBottom: scale(4),
  },
  sourceSubtitle: {
    color: SUBTITLE,
  },
  previewCard: {
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: scale(12),
    padding: scale(16),
    backgroundColor: Colors.White,
  },
  previewTitle: {
    color: Colors.Dark,
    marginBottom: scale(4),
  },
  previewSubtitle: {
    color: SUBTITLE,
    marginBottom: scale(14),
  },
  previewArea: {
    minHeight: scale(220),
    borderWidth: 1.5,
    borderColor: '#D0D0D0',
    borderStyle: 'dashed',
    borderRadius: scale(12),
    backgroundColor: '#FAFAFA',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(16),
  },
  emptyPreview: {
    alignItems: 'center',
    paddingHorizontal: scale(12),
  },
  emptyIconCircle: {
    width: scale(64),
    height: scale(64),
    borderRadius: scale(32),
    backgroundColor: ICON_BG_GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: scale(14),
  },
  emptyTitle: {
    color: '#555555',
    marginBottom: scale(6),
  },
  emptySubtitle: {
    color: SUBTITLE,
    lineHeight: scale(18),
  },
  clearButton: {
    position: 'absolute',
    top: scale(10),
    right: scale(10),
    zIndex: 2,
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    backgroundColor: Colors.White,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: BORDER,
  },
  previewImageWrap: {
    width: '100%',
    height: scale(200),
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  docPreview: {
    alignItems: 'center',
    paddingHorizontal: scale(12),
  },
  docName: {
    color: Colors.Dark,
    marginTop: scale(10),
  },
  tapToView: {
    color: SUBTITLE,
    marginTop: scale(4),
  },
  footer: {
    backgroundColor: FOOTER_BG,
    paddingHorizontal: scale(16),
    paddingTop: scale(14),
    paddingBottom: getBottomSpace() + scale(14),
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: BORDER,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: scale(10),
    height: scale(48),
    gap: scale(8),
  },
  uploadButtonDisabled: {
    backgroundColor: DISABLED_BTN,
  },
  uploadButtonEnabled: {
    backgroundColor: Colors.LogoColor,
  },
  uploadButtonText: {
    marginLeft: scale(2),
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: scale(10),
    gap: scale(6),
  },
  hintText: {
    color: SUBTITLE,
  },
});
