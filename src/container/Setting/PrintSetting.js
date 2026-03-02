// PrintSetting.js
'use client';
import React, {useEffect, useMemo, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Linking,
} from 'react-native';
import {Formik} from 'formik';
import * as Yup from 'yup';

import Container from '@components/Layout/Container';
import Layout from '@components/Layout/Layout';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import api from '@configs/api';
import {AlertError, AlertSuccess} from '@configs/alert';
import MediaUpload from '@components/MediaUpload';
import {useNavigation} from '@react-navigation/native';
import Routes from '@configs/Routes';

// --------- Skeleton (optional) ----------
let SkeletonPlaceholder = null;
try {
  SkeletonPlaceholder = require('react-native-skeleton-placeholder').default;
} catch (e) {
  SkeletonPlaceholder = null;
}

// --------- Small placeholder atoms ----------
const Dot = ({size = 28, style}) => (
  <View
    style={[
      {
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#e8eef5',
      },
      style,
    ]}
  />
);
const Line = ({w = '70%', h = 6, style}) => (
  <View
    style={[
      {width: w, height: h, backgroundColor: '#e8eef5', borderRadius: 3},
      style,
    ]}
  />
);
const Rect = ({w = '100%', h = 60, style}) => (
  <View
    style={[
      {width: w, height: h, backgroundColor: '#f0f4f8', borderRadius: 8},
      style,
    ]}
  />
);
const Banner = ({h = 48, style}) => (
  <Rect w="94%" h={h} style={[{borderRadius: 6}, style]} />
);

// --------- Template mock preview ----------
const renderDesignPlaceholder = design => {
  switch (design) {
    case 1:
      return (
        <>
          <View style={styles.previewRow}>
            <Dot />
            <View style={{alignItems: 'center', width: '55%'}}>
              <Line w="80%" />
              <Line w="60%" style={{marginTop: 4}} />
            </View>
            <Dot />
          </View>
          <Rect h={68} />
        </>
      );
    case 2:
      return (
        <>
          <View style={styles.previewRowSpace}>
            <Dot />
            <Dot />
            <View style={{alignItems: 'flex-end', width: '45%'}}>
              <Line w="90%" />
              <Line w="60%" style={{marginTop: 4}} />
              <Line w="75%" style={{marginTop: 4}} />
            </View>
          </View>
          <Rect h={68} />
        </>
      );
    case 3:
      return (
        <>
          <Banner h={56} />
          <View style={{height: 10}} />
          <Rect h={80} />
        </>
      );
    case 4:
      return (
        <>
          <Banner h={56} />
          <View style={{height: 10}} />
          <Rect h={20} />
          <View style={{height: 10}} />
          <Banner h={20} />
        </>
      );
    case 5:
      return (
        <>
          <View style={styles.previewRow}>
            <Dot />
            <Dot />
          </View>
          <Rect h={68} />
          <View style={{alignItems: 'center', marginTop: 8}}>
            <Line w="80%" />
            <Line w="60%" style={{marginTop: 4}} />
          </View>
        </>
      );
    case 6:
    default:
      return (
        <>
          <View style={styles.previewRowSpace}>
            <Dot />
            <View style={{alignItems: 'center', width: '55%'}}>
              <Line w="85%" />
              <Line w="65%" style={{marginTop: 4}} />
              <Line w="70%" style={{marginTop: 4}} />
            </View>
            <Dot />
          </View>
          <Rect h={68} />
        </>
      );
  }
};

// --------- Validation ----------
const validationSchema = Yup.object().shape({
  design: Yup.number().required('Please choose a template'),
  margin: Yup.string().oneOf(['none', 'narrow', 'standard']).required(),
  nabh: Yup.number().oneOf([0, 1]).required(),
  nabh_type: Yup.string().oneOf(['circle', 'square']),
  // images optional but we wire proper upload/delete flags
});

const CARD_W = 170;
const CARD_H = 200;

const PrintSetting = () => {
  const {navigate} = useNavigation();
  // mimic load for skeleton (optional)
  const [loading, setLoading] = useState(true);
  const [initialValues, setInitialValues] = useState({
    design: 1,
    margin: 'standard', // none | narrow | standard
    nabh: 0,
    nabh_type: 'circle', // circle | square

    header_design: null, // file object from MediaUpload
    header_design_url: '', // existing URL (if any) to show preview
    header_design_delete: 0, // 1 => delete on save

    footer_design: null,
    footer_design_url: '',
    footer_design_delete: 0,
  });

  const templateList = useMemo(
    () => [
      {id: 1, title: 'Template 1'},
      {id: 2, title: 'Template 2'},
      {id: 3, title: 'Template 3'},
      {id: 4, title: 'Template 4'},
      {id: 5, title: 'Template 5'},
      {id: 6, title: 'Template 6'},
    ],
    [],
  );

  // --------- Load initial data from API ----------
  const loadingInitialData = async () => {
    try {
      setLoading(true);
      const res = await api.get(`print/setting`);
      const data = res?.data.data;
      console.log('Print settings data', data);
      if (data) {
        setInitialValues({
          design: data.type || 1,
          margin: data.margin_type || 'standard',
          nabh: data.want_nabh_logo || 0,
          nabh_type: data.nabh_logo_type || 'circle',
          header_design: null,
          header_design_url: data.header_design || '',
          header_design_delete: 0,
          footer_design: null,
          footer_design_url: data.footer_design || '',
          footer_design_delete: 0,
        });
      }
    } catch (e) {
      console.log('Error loading print settings:', e);
      AlertError('Error', 'Failed to load print settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadingInitialData();
  }, []);

  // --------- Handlers using values from Formik ----------
  const handlePreview = async values => {
    try {
      navigate(Routes.PrintScreen, {
        type: 'preview',
        id: values.design,
      });
      // const res = await api.get(`print-preview/${values.design}`);
      // const url = res?.data?.url;
      // if (!url) throw new Error('Failed to get preview link');
      // Linking.openURL(url);
    } catch (e) {
      AlertError('Error', e?.message || 'Failed to open preview');
    }
  };

  const handleSubmitForm = async (values, {setSubmitting}) => {
    try {
      setSubmitting(true);

      const formData = new FormData();

      formData.append('type', String(values.design));
      formData.append('margin_type', String(values.margin));
      formData.append('want_nabh_logo', String(values.nabh)); // 0/1
      formData.append('nabh_logo_type', String(values.nabh_type || 'circle'));

      if (values.header_design?.uri) {
        formData.append('header_design', {
          uri: values.header_design.uri,
          name: values.header_design.name || `header_${Date.now()}.jpg`,
          type: values.header_design.type || 'image/jpeg',
        });
      }
      formData.append(
        'header_design_delete',
        String(values.header_design_delete || 0),
      );

      if (values.footer_design?.uri) {
        formData.append('footer_design', {
          uri: values.footer_design.uri,
          name: values.footer_design.name || `footer_${Date.now()}.jpg`,
          type: values.footer_design.type || 'image/jpeg',
        });
      }
      formData.append(
        'footer_design_delete',
        String(values.footer_design_delete || 0),
      );

      const res = await api.post('print-settings', formData);
      if (res?.data?.success === false) {
        throw new Error(res?.data?.message || 'Failed to save settings');
      }
      AlertSuccess('Success', 'Print settings saved successfully');
    } catch (e) {
      console.log('Save error', e);
      AlertError('Error', e?.message || 'Failed to save settings');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container style={styles.container}>
      <Text style={styles.header}>Print Template</Text>
      <Text style={styles.subtitle}>
        Choose a design and upload header/footer
      </Text>

      <Formik
        enableReinitialize
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmitForm}>
        {({values, setFieldValue, isSubmitting, handleSubmit}) => (
          <>
            {/* Horizontal list of templates */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{height: scale(0)}}
              contentContainerStyle={styles.hScrollContent}>
              {loading && SkeletonPlaceholder ? (
                <SkeletonPlaceholder>
                  <View style={styles.skeletonRow}>
                    {Array.from({length: 6}).map((_, idx) => (
                      <View key={idx} style={styles.skeletonCard} />
                    ))}
                  </View>
                </SkeletonPlaceholder>
              ) : loading ? (
                <View style={styles.skeletonRow}>
                  {Array.from({length: 6}).map((_, idx) => (
                    <View
                      key={idx}
                      style={[styles.templateCard, {opacity: 0.35}]}
                    />
                  ))}
                </View>
              ) : (
                templateList.map(item => (
                  <TouchableOpacity
                    key={item.id}
                    activeOpacity={0.85}
                    style={[
                      styles.templateCard,
                      values.design === item.id && styles.selectedCard,
                    ]}
                    onPress={() => setFieldValue('design', item.id)}>
                    {values.design === item.id && (
                      <View style={styles.checkmarkBadge}>
                        <Text style={styles.checkmark}>✓</Text>
                      </View>
                    )}
                    <Text
                      style={
                        styles.templateTitle
                      }>{`Template ${item.id}`}</Text>
                    <View style={styles.placeholderCanvas}>
                      {renderDesignPlaceholder(item.id)}
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>

            {/* Options */}
            <ScrollView
              style={styles.options}
              contentContainerStyle={{paddingBottom: scale(40)}}
              showsVerticalScrollIndicator={false}>
              {values.design !== 3 && values.design !== 4 && (
                <View style={styles.optionsContainer}>
                  <Text style={styles.optionHeading}>Customization</Text>

                  {/* Margin */}
                  <View style={styles.optionSection}>
                    <Text style={styles.optionLabel}>Page Margin</Text>
                    <View style={styles.rowWrap}>
                      {[
                        {key: 'none', label: 'No Margin'},
                        {key: 'narrow', label: 'Narrow'},
                        {key: 'standard', label: 'Standard'},
                      ].map(opt => (
                        <TouchableOpacity
                          key={opt.key}
                          onPress={() => setFieldValue('margin', opt.key)}
                          style={[
                            styles.choicePill,
                            values.margin === opt.key &&
                              styles.choicePillActive,
                          ]}>
                          <View
                            style={[
                              styles.radioDot,
                              values.margin === opt.key &&
                                styles.radioDotActive,
                            ]}
                          />
                          <Text
                            style={[
                              styles.choiceText,
                              values.margin === opt.key &&
                                styles.choiceTextActive,
                            ]}>
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  {/* NABH toggle */}
                  <View style={styles.optionSection}>
                    <View style={styles.rowBetween}>
                      <View>
                        <Text style={styles.optionLabel}>NABH Logo</Text>
                        <Text style={styles.optionDescription}>
                          Include accreditation badge
                        </Text>
                      </View>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() =>
                          setFieldValue('nabh', values.nabh ? 0 : 1)
                        }
                        style={[
                          styles.switchLike,
                          values.nabh ? styles.switchOn : styles.switchOff,
                        ]}>
                        <View
                          style={[
                            styles.switchKnob,
                            values.nabh ? styles.knobOn : styles.knobOff,
                          ]}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* NABH type */}
                  {!!values.nabh && (
                    <View style={styles.optionSection}>
                      <Text style={styles.optionLabel}>Logo Style</Text>
                      <View style={styles.rowWrap}>
                        {[
                          {key: 'circle', label: 'Circle'},
                          {key: 'square', label: 'Square'},
                        ].map(opt => (
                          <TouchableOpacity
                            key={opt.key}
                            onPress={() => setFieldValue('nabh_type', opt.key)}
                            style={[
                              styles.choicePill,
                              values.nabh_type === opt.key &&
                                styles.choicePillActive,
                            ]}>
                            <View
                              style={[
                                styles.radioDot,
                                values.nabh_type === opt.key &&
                                  styles.radioDotActive,
                              ]}
                            />
                            <Text
                              style={[
                                styles.choiceText,
                                values.nabh_type === opt.key &&
                                  styles.choiceTextActive,
                              ]}>
                              {opt.label}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              )}

              {/* Header image */}
              {(values.design === 3 || values.design === 4) && (
                <Layout style={styles.card}>
                  <Text style={styles.cardTitle}>Header</Text>
                  <MediaUpload
                    title="Header Image"
                    mode="single"
                    value={
                      values.header_design ??
                      (values.header_design_url
                        ? {
                            uri: values.header_design_url,
                            type: 'image/*',
                            name: 'header_design.jpg',
                          }
                        : '')
                    }
                    onChange={file => setFieldValue('header_design', file)}
                    onRemove={() => {
                      setFieldValue('header_design_delete', 1);
                      setFieldValue('header_design', null);
                      setFieldValue('header_design_url', '');
                    }}
                    mediaType="image"
                  />
                </Layout>
              )}

              {values.design === 3 && (
                <Layout style={styles.card}>
                  <Text style={styles.cardTitle}>Footer</Text>
                  <MediaUpload
                    title="Footer Image"
                    mode="single"
                    value={
                      values.footer_design ??
                      (values.footer_design_url
                        ? {
                            uri: values.footer_design_url,
                            type: 'image/*',
                            name: 'footer_design.jpg',
                          }
                        : '')
                    }
                    onChange={file => setFieldValue('footer_design', file)}
                    onRemove={() => {
                      setFieldValue('footer_design_delete', 1);
                      setFieldValue('footer_design', null);
                      setFieldValue('footer_design_url', '');
                    }}
                    mediaType="image"
                  />
                </Layout>
              )}

              {/* Actions: 50/50 buttons */}
              <View style={styles.actionsRow}>
                <View style={styles.col}>
                  <ButtonLinear
                    title="Preview Template"
                    white
                    onPress={() => handlePreview(values)}
                    style={styles.btn}
                  />
                </View>
                <View style={styles.col}>
                  <ButtonLinear
                    title={isSubmitting ? 'Saving...' : 'Save'}
                    onPress={handleSubmit}
                    disabled={isSubmitting}
                    white
                    style={styles.btn}
                  />
                </View>
              </View>
            </ScrollView>
          </>
        )}
      </Formik>
    </Container>
  );
};

export default PrintSetting;

// --------- Styles ----------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: scale(16),
  },
  header: {
    fontSize: scale.font(26),
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: scale(4),
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: scale.font(15),
    color: '#64748b',
    fontWeight: '400',
  },

  // Carousel
  hScrollContent: {
    paddingRight: scale(8),
    paddingVertical: scale(10),
    height: scale(CARD_H + 20),
  },
  skeletonRow: {flexDirection: 'row'},
  skeletonCard: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 16,
    marginRight: scale(14),
  },
  templateCard: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 16,
    marginRight: scale(14),
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    paddingVertical: scale(12),
    paddingHorizontal: scale(10),
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {elevation: 3},
    }),
  },
  selectedCard: {
    borderColor: Colors.LogoColor,
    borderWidth: 2.5,
    backgroundColor: '#ffffff',
    ...Platform.select({
      ios: {
        shadowColor: Colors.LogoColor,
        shadowOffset: {width: 0, height: 4},
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
      android: {elevation: 6},
    }),
  },
  checkmarkBadge: {
    position: 'absolute',
    top: scale(8),
    right: scale(8),
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.LogoColor,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  checkmark: {
    color: '#ffffff',
    fontSize: scale.font(14),
    fontWeight: '700',
  },
  templateTitle: {
    fontWeight: '600',
    fontSize: scale.font(15),
    color: '#334155',
    marginBottom: scale(10),
  },
  placeholderCanvas: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    width: '100%',
    paddingHorizontal: scale(6),
  },

  // Options
  options: {flex: 1, marginTop: scale(-100)},
  optionsContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: scale(16),
    marginBottom: scale(16),
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: {elevation: 2},
    }),
  },
  optionHeading: {
    fontSize: scale.font(20),
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: scale(20),
    letterSpacing: -0.3,
  },
  optionSection: {marginBottom: scale(20)},
  optionLabel: {
    fontSize: scale.font(16),
    color: '#334155',
    fontWeight: '600',
    marginBottom: scale(10),
  },
  optionDescription: {
    fontSize: scale.font(13),
    color: '#94a3b8',
    marginTop: scale(2),
  },
  rowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  choicePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scale(10),
    paddingHorizontal: scale(16),
    backgroundColor: '#f8fafc',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    borderRadius: 999,
    marginRight: scale(10),
    marginBottom: scale(10),
  },
  choicePillActive: {
    borderColor: Colors.LogoColor,
    backgroundColor: Colors.LogoColor + '15',
  },
  radioDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#cbd5e1',
    marginRight: scale(8),
    backgroundColor: '#ffffff',
  },
  radioDotActive: {
    borderColor: Colors.LogoColor,
    backgroundColor: Colors.LogoColor,
    borderWidth: 5,
  },
  choiceText: {fontSize: scale.font(14), color: '#64748b', fontWeight: '500'},
  choiceTextActive: {color: Colors.LogoColor, fontWeight: '600'},

  // Toggle
  switchLike: {
    width: 56,
    height: 32,
    borderRadius: 999,
    padding: 2,
    justifyContent: 'center',
  },
  switchOn: {backgroundColor: Colors.LogoColor},
  switchOff: {backgroundColor: '#cbd5e1'},
  switchKnob: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#ffffff',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.15,
        shadowRadius: 3,
      },
      android: {elevation: 3},
    }),
  },
  knobOn: {alignSelf: 'flex-end'},
  knobOff: {alignSelf: 'flex-start'},

  // Actions
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: scale(8),
    gap: scale(8),
  },
  col: {flex: 1},
  btn: {height: scale(46), borderRadius: scale(12)},

  // Misc preview rows
  previewRow: {
    flexDirection: 'row',
    width: '92%',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  previewRowSpace: {
    flexDirection: 'row',
    width: '92%',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: scale(16),
    marginBottom: scale(16),
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: {elevation: 2},
    }),
  },
  cardTitle: {
    fontSize: scale.font(20),
    fontWeight: '700',
    marginBottom: scale(16),
    color: '#1a202c',
  },
});
