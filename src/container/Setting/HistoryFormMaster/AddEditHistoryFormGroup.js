import React, {useEffect, useLayoutEffect, useState} from 'react';
import {
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  Switch,
  View,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import Container from '@components/Layout/Container';
import Text from '@components/Text';
import FloatingInputApp from '@components/FloatingInputApp';
import FloatingDropdownApp from '@components/FloatingDropdownApp';
import ButtonLinear from '@components/Buttons/ButtonLinear';
import scale from '@utils/scale';
import Colors from '@configs/Colors';
import {AlertError, AlertSuccess} from '@configs/alert';
import Routes from '@configs/Routes';
import {useLoading} from '@context/LoadingContext';
import useCustomBack from '@hooks/useCustomBack';
import {
  createHistoryFormGroup,
  getHistoryFormGroupById,
  updateHistoryFormGroup,
} from '@services/historyFormMaster';
import Theme from '@style/Theme';
import Layout from '@components/Layout/Layout';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';

const QUESTION_TYPES = [
  {id: 'TEXT', name: 'Text'},
  {id: 'RADIO', name: 'Radio'},
  {id: 'CHECKBOX', name: 'Checkbox'},
  {id: 'CHECKBOX_WITH_DETAIL', name: 'Checkbox with detail'},
  {id: 'RADIO_WITH_DETAIL', name: 'Radio with detail'},
];

const emptyQuestion = () => ({
  id: 0,
  question: '',
  type: 'TEXT',
  add_notes: 0,
  is_required: 0,
  sort_order: 0,
  options: [],
});

const emptyOption = (sortOrder = 1) => ({
  id: 0,
  label: '',
  sort_order: sortOrder,
});

export default function AddEditHistoryFormGroup() {
  const navigation = useNavigation();
  const {params} = useRoute();
  const {Id, editItems = {}, mode = 'add'} = params || {};
  const {setLoading} = useLoading();
  useCustomBack(Routes.setting.HistoryFormGroupList);

  const [form, setForm] = useState({
    title: '',
    status: 1,
    sort_order: 0,
    add_notes: 0,
    questions: [emptyQuestion()],
  });
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      e => setKeyboardHeight(e.endCoordinates?.height ?? 0),
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardHeight(0),
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useLayoutEffect(() => {
    navigation.setOptions({
      title:
        mode === 'edit' ? 'Edit History Form Group' : 'Add History Form Group',
    });
  }, [navigation, mode]);

  useEffect(() => {
    if (mode === 'edit' && Id) {
      const load = async () => {
        try {
          setLoading(true);
          const res = await getHistoryFormGroupById(Id);
          if (res?.status === 200 && res.data?.data) {
            const g = res.data.data;
            const questions = (g.questions || []).map((q, idx) => ({
              id: q.id,
              question: q.question || '',
              type: q.type || 'TEXT',
              add_notes: q.add_notes ?? 0,
              is_required: q.is_required ?? 0,
              sort_order: q.sort_order ?? idx,
              options: (q.options || []).map((o, oidx) => ({
                id: o.id,
                label: o.label || '',
                sort_order: o.sort_order ?? oidx + 1,
              })),
            }));
            setForm({
              title: g.title || '',
              status: g.status ?? 1,
              sort_order: g.sort_order ?? 0,
              add_notes: g.add_notes ?? 0,
              questions: questions.length ? questions : [emptyQuestion()],
            });
          }
        } catch (e) {
          console.error(e);
          AlertError('Error', 'Failed to load group');
        } finally {
          setLoading(false);
        }
      };
      load();
    }
  }, [mode, Id]);

  const updateForm = (key, value) => {
    setForm(prev => ({...prev, [key]: value}));
  };

  const updateQuestion = (index, key, value) => {
    setForm(prev => {
      const next = {...prev};
      const q = {...next.questions[index], [key]: value};
      if (key === 'type') {
        if (value === 'TEXT') {
          q.options = [];
        } else if (!q.options?.length) {
          q.options = [emptyOption(1)];
        }
      }
      next.questions = [...next.questions];
      next.questions[index] = q;
      return next;
    });
  };

  const addQuestion = () => {
    setForm(prev => ({
      ...prev,
      questions: [...prev.questions, emptyQuestion()],
    }));
  };

  const removeQuestion = index => {
    if (form.questions.length <= 1) return;
    setForm(prev => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
    }));
  };

  const addOption = qIndex => {
    setForm(prev => {
      const next = {...prev};
      const q = {...next.questions[qIndex]};
      const opts = q.options || [];
      q.options = [...opts, emptyOption(opts.length + 1)];
      next.questions = [...next.questions];
      next.questions[qIndex] = q;
      return next;
    });
  };

  const updateOption = (qIndex, oIndex, key, value) => {
    setForm(prev => {
      const next = {...prev};
      const q = {...next.questions[qIndex]};
      q.options = [...(q.options || [])];
      q.options[oIndex] = {...q.options[oIndex], [key]: value};
      next.questions = [...next.questions];
      next.questions[qIndex] = q;
      return next;
    });
  };

  const removeOption = (qIndex, oIndex) => {
    setForm(prev => {
      const next = {...prev};
      const q = {...next.questions[qIndex]};
      const opts = (q.options || []).filter((_, i) => i !== oIndex);
      q.options = opts.length ? opts : [emptyOption(1)];
      next.questions = [...next.questions];
      next.questions[qIndex] = q;
      return next;
    });
  };

  const handleSave = async () => {
    if (!form.title?.trim()) {
      AlertError('Validation', 'Group title is required');
      return;
    }
    const questions = form.questions
      .map((q, idx) => {
        if (!q.question?.trim()) return null;
        const payload = {
          id: q.id || 0,
          question: q.question.trim(),
          type: q.type,
          add_notes: q.add_notes ? 1 : 0,
          is_required: q.is_required ? 1 : 0,
          sort_order: q.sort_order ?? idx,
          options: [],
        };
        if (
          [
            'RADIO',
            'CHECKBOX',
            'CHECKBOX_WITH_DETAIL',
            'RADIO_WITH_DETAIL',
          ].includes(q.type) &&
          q.options?.length
        ) {
          payload.options = q.options
            .map((o, oidx) => ({
              id: o.id || 0,
              label: (o.label || '').trim(),
              sort_order: o.sort_order ?? oidx + 1,
            }))
            .filter(o => o.label);
          if (!payload.options.length) {
            AlertError(
              'Validation',
              `Question "${q.question}" must have at least one option.`,
            );
            return null;
          }
        }
        return payload;
      })
      .filter(Boolean);

    if (!questions.length) {
      AlertError('Validation', 'Add at least one question.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      status: form.status,
      sort_order: form.sort_order,
      add_notes: form.add_notes ? 1 : 0,
      questions,
    };

    try {
      setLoading(true);
      if (mode === 'edit' && Id) {
        const res = await updateHistoryFormGroup(Id, payload);
        if (res?.status === 200) {
          AlertSuccess('Success', 'Group updated successfully');
          navigation.navigate(Routes.setting.HistoryFormGroupList);
        } else {
          AlertError('Error', res?.data?.message || 'Update failed');
        }
      } else {
        const res = await createHistoryFormGroup(payload);
        if (res?.status === 201 || res?.status === 200) {
          AlertSuccess('Success', 'Group created successfully');
          navigation.navigate(Routes.setting.HistoryFormGroupList);
        } else {
          AlertError('Error', res?.data?.message || 'Create failed');
        }
      }
    } catch (error) {
      console.error(error);
      const msg =
        error?.response?.data?.message || error?.response?.data?.errors
          ? Object.values(error.response.data.errors || {})
              .flat()
              .join(' ')
          : 'Failed to save';
      AlertError('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container style={styles.container}>
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            {paddingBottom: scale(80) + keyboardHeight},
          ]}
          automaticallyAdjustKeyboardInsets={true}
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}>
          {/* Group Information Card */}
          <Layout style={styles.card}>
            <Text size={20} lineHeight={24} bold marginBottom={16}>
              Group Information
            </Text>
            <FloatingInputApp
              title="Group Title"
              value={form.title}
              onChangeText={v => updateForm('title', v)}
              placeholder="Group Title"
              marginTop={0}
            />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Add Notes</Text>
              <Switch
                value={!!form.add_notes}
                onValueChange={v => updateForm('add_notes', v ? 1 : 0)}
                trackColor={{false: Colors.GrayBlue, true: Colors.LogoColor}}
                thumbColor="#fff"
              />
            </View>
          </Layout>

          {form.questions.map((q, qIndex) => (
            <Layout key={qIndex} style={styles.card}>
              <View style={styles.questionHeader}>
                <Text size={20} lineHeight={24} bold marginBottom={16}>
                  Question {qIndex + 1}
                </Text>
                {form.questions.length > 1 && (
                  <TouchableOpacity
                    onPress={() => removeQuestion(qIndex)}
                    hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                    style={styles.removeQuestionBtn}>
                    <Feather
                      name="trash-2"
                      size={scale(22)}
                      color={Colors.Red}
                    />
                  </TouchableOpacity>
                )}
              </View>

              <FloatingInputApp
                title="Question"
                value={q.question}
                onChangeText={v => updateQuestion(qIndex, 'question', v)}
                placeholder="Question"
                marginTop={scale(5)}
              />

              <FloatingDropdownApp
                title="Type"
                data={QUESTION_TYPES}
                selectedValue={q.type}
                onValueChange={v => updateQuestion(qIndex, 'type', v)}
                placeholder="Select type"
                marginTop={scale(16)}
              />

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Add Notes (question)</Text>
                <Switch
                  value={!!q.add_notes}
                  onValueChange={v =>
                    updateQuestion(qIndex, 'add_notes', v ? 1 : 0)
                  }
                  trackColor={{false: Colors.GrayBlue, true: Colors.LogoColor}}
                  thumbColor="#fff"
                />
              </View>

              {[
                'RADIO',
                'CHECKBOX',
                'CHECKBOX_WITH_DETAIL',
                'RADIO_WITH_DETAIL',
              ].includes(q.type) && (
                <View style={styles.optionsSection}>
                  <Text style={styles.optionsTitle}>Options</Text>
                  {(q.options || []).map((opt, oIndex) => (
                    <View key={oIndex} style={styles.optionRow}>
                      <View style={styles.optionInputWrap}>
                        <FloatingInputApp
                          value={opt.label}
                          onChangeText={v =>
                            updateOption(qIndex, oIndex, 'label', v)
                          }
                          placeholder={`Option ${oIndex + 1}`}
                          marginTop={scale(8)}
                        />
                      </View>
                      <TouchableOpacity
                        onPress={() => removeOption(qIndex, oIndex)}
                        style={styles.removeOptBtn}
                        disabled={(q.options || []).length <= 1}>
                        <MaterialCommunityIcons
                          name="close-circle"
                          size={scale(28)}
                          color={
                            (q.options || []).length <= 1
                              ? Colors.GrayBlue
                              : Colors.Red
                          }
                        />
                      </TouchableOpacity>
                    </View>
                  ))}
                  <TouchableOpacity
                    onPress={() => addOption(qIndex)}
                    style={styles.addOptionBtn}>
                    <Feather
                      name="plus"
                      size={scale(18)}
                      color={Colors.LogoColor}
                    />
                    <Text style={styles.addOptionText}>Add Option</Text>
                  </TouchableOpacity>
                </View>
              )}
            </Layout>
          ))}

          <TouchableOpacity onPress={addQuestion} style={styles.addQuestionBtn}>
            <Feather name="plus" size={scale(20)} color={Colors.LogoColor} />
            <Text style={styles.addQuestionText}>Add Question</Text>
          </TouchableOpacity>

          <View style={styles.saveWrap}>
            <ButtonLinear
              title="Save"
              onPress={handleSave}
              style={styles.saveBtn}
              white
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: scale(20),
  },
  scrollContent: {
    paddingBottom: scale(80),
  },
  card: {
    ...Theme.defaultcard,
    marginBottom: scale(16),
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: scale(16),
  },
  removeQuestionBtn: {
    padding: scale(4),
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: scale(12),
    marginBottom: scale(8),
  },
  switchLabel: {
    fontSize: scale.font(14),
    color: Colors.GrayBlue,
  },
  optionsSection: {
    marginTop: scale(12),
  },
  optionsTitle: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: Colors.Black,
    marginBottom: scale(8),
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
    marginBottom: scale(4),
  },
  optionInputWrap: {
    flex: 1,
    minWidth: 0,
  },
  removeOptBtn: {
    padding: scale(4),
    alignSelf: 'center',
  },
  addOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: scale(12),
    paddingVertical: scale(8),
  },
  addOptionText: {
    marginLeft: scale(8),
    fontSize: scale.font(14),
    color: Colors.LogoColor,
  },
  addQuestionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: scale(24),
    paddingVertical: scale(12),
    borderWidth: 1,
    borderColor: Colors.LogoColor,
    borderRadius: scale(8),
    justifyContent: 'center',
  },
  addQuestionText: {
    marginLeft: scale(8),
    fontSize: scale.font(15),
    color: Colors.LogoColor,
  },
  saveWrap: {
    marginTop: scale(32),
  },
  saveBtn: {
    height: scale(48),
    borderRadius: scale(8),
  },
});
