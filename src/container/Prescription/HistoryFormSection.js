'use client';

import React, {useEffect, useState} from 'react';
import {View, StyleSheet, TextInput, ActivityIndicator} from 'react-native';
import Layout from '@components/Layout/Layout';
import Text from '@components/Text';
import {RadioButtonGroup} from '@components/RadioButtonGroup';
import HistoryInlineInput from '@components/HistoryInlineInput';
import {HistoryOptionPills} from '@components/HistoryOptionPills';
import {getHistoryFormGroups} from '@services/historyFormMaster';
import Theme from '@style/Theme';
import Colors from '@configs/Colors';
import scale from '@utils/scale';

/**
 * historyAnswers: { [groupId]: { [questionId]: answerObject } }
 * answerObject: TEXT { type, value_text, notes }, RADIO { type, option_id, notes },
 *   CHECKBOX { type, option_ids, notes }, CHECKBOX_WITH_DETAIL { type, selections: [{ option_id, detail_text }], notes }, RADIO_WITH_DETAIL { type, selections: [{ option_id, detail_text }], notes }
 */
export default function HistoryFormSection({
  visit_id,
  isEdit,
  historyAnswers = {},
  setHistoryAnswers,
  scrollRef,
}) {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await getHistoryFormGroups({enabled_only: 1});
        if (mounted && res?.status === 200 && Array.isArray(res.data?.data)) {
          setGroups(res.data.data);
        }
      } catch (e) {
        console.error('HistoryFormSection load groups:', e);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const setAnswer = (groupId, questionId, answerObj) => {
    setHistoryAnswers(prev => {
      const next = {...prev};
      if (!next[groupId]) next[groupId] = {};
      next[groupId] = {...next[groupId], [questionId]: answerObj};
      return next;
    });
  };

  const getAnswer = (groupId, questionId) => {
    return historyAnswers[groupId]?.[questionId] || null;
  };

  if (loading) {
    return (
      <Layout style={styles.card}>
        <ActivityIndicator size="small" color={Colors.LogoColor} />
      </Layout>
    );
  }

  if (!groups.length) {
    return (
      <Layout style={styles.card}>
        <Text style={styles.emptyText}>No history form groups configured.</Text>
      </Layout>
    );
  }

  return (
    <>
      {groups.map(group => (
        <Layout key={group.id} style={styles.card}>
          <Text size={18} lineHeight={22} bold marginBottom={12}>
            {group.title}
          </Text>
          {(group.questions || []).map(q => {
            const qId = q.id;
            const gId = group.id;
            const answer = getAnswer(gId, qId) || {};
            const type = q.type || 'TEXT';
            const options = (q.options || []).map(o => ({
              id: o.id,
              name: o.label,
            }));

            return (
              <View key={qId} style={styles.questionBlock}>
                {type === 'TEXT' && (
                  <HistoryInlineInput
                    label={q.question + ':'}
                    value={answer.value_text}
                    onChangeText={text =>
                      setAnswer(gId, qId, {
                        type: 'TEXT',
                        value_text: text,
                        notes: answer.notes,
                      })
                    }
                    placeholder=""
                  />
                )}

                {type === 'RADIO' && (
                  <View style={styles.fieldBlock}>
                    <Text style={styles.questionLabel}>{q.question}</Text>
                    <RadioButtonGroup
                      items={options}
                      selectedValue={answer.option_id ?? null}
                      onSelectionChange={id =>
                        setAnswer(gId, qId, {
                          type: 'RADIO',
                          option_id: id ?? null,
                          notes: answer.notes,
                        })
                      }
                      horizontal
                      showRadioIcon={false}
                      buttonStyle={styles.radioButtonStyle}
                      selectedButtonStyle={styles.radioButtonStyle}
                      customHeight={scale(32)}
                      textStyle={{fontSize: scale.font(11)}}
                      selectedTextStyle={{
                        fontSize: scale.font(11),
                        color: '#fff',
                      }}
                    />
                  </View>
                )}

                {type === 'CHECKBOX' && (
                  <View style={styles.fieldBlock}>
                    <Text style={styles.questionLabel}>{q.question}</Text>
                    <HistoryOptionPills
                      options={options}
                      mode="multi"
                      value={answer.option_ids || []}
                      onChange={ids =>
                        setAnswer(gId, qId, {
                          type: 'CHECKBOX',
                          option_ids: ids,
                          notes: answer.notes,
                        })
                      }
                    />
                  </View>
                )}

                {(type === 'CHECKBOX_WITH_DETAIL' ||
                  type === 'RADIO_WITH_DETAIL') && (
                  <View style={styles.fieldBlock}>
                      <Text style={styles.questionLabel}>{q.question}</Text>
                      {(q.options || []).map(opt => {
                        const selections = answer.selections || [];
                        const sel = selections.find(
                          s => s.option_id === opt.id,
                        );
                        const isSelected = !!sel;
                        const detailText = sel?.detail_text ?? '';
                        return (
                          <View key={opt.id} style={styles.detailRow}>
                            <HistoryOptionPills
                              options={[{id: opt.id, name: opt.label}]}
                              mode="multi"
                              value={isSelected ? [opt.id] : []}
                              onChange={ids => {
                                const nextSelections = selections.filter(
                                  s => s.option_id !== opt.id,
                                );
                                if (ids.length > 0) {
                                  nextSelections.push({
                                    option_id: opt.id,
                                    detail_text: detailText,
                                  });
                                }
                                setAnswer(gId, qId, {
                                  type: type,
                                  selections: nextSelections,
                                  notes: answer.notes,
                                });
                              }}
                            />
                            {isSelected && (
                              <TextInput
                                style={styles.detailInput}
                                value={detailText}
                                onChangeText={text => {
                                  const nextSelections = (
                                    answer.selections || []
                                  ).map(s =>
                                    s.option_id === opt.id
                                      ? {...s, detail_text: text}
                                      : s,
                                  );
                                  setAnswer(gId, qId, {
                                    type: type,
                                    selections: nextSelections,
                                    notes: answer.notes,
                                  });
                                }}
                                placeholder="Detail"
                                placeholderTextColor={Colors.GrayBlue}
                              />
                            )}
                          </View>
                        );
                      })}
                    </View>
                  )}

                {/* Question-level notes: show after this question only when q.add_notes === 1 */}
                {q.add_notes === 1 && (
                  <View style={styles.notesBlock}>
                    <Text style={styles.notesLabel}>Notes</Text>
                    <TextInput
                      style={styles.notesInput}
                      value={answer.notes ?? ''}
                      onChangeText={text => {
                        setHistoryAnswers(prev => {
                          const next = {...prev};
                          if (!next[gId]) next[gId] = {};
                          const current = next[gId][qId] || {};
                          next[gId][qId] = {
                            ...current,
                            type: type,
                            notes: text,
                          };
                          return next;
                        });
                      }}
                      placeholder="Optional notes"
                      placeholderTextColor={Colors.GrayBlue}
                      multiline
                      numberOfLines={2}
                    />
                  </View>
                )}
              </View>
            );
          })}

          {/* Group-level notes: one block after all questions when group.add_notes === 1 */}
          {group.add_notes === 1 && (
            <View style={styles.notesBlock}>
              <Text style={styles.notesLabel}>Group notes</Text>
              <TextInput
                style={styles.notesInput}
                value={(getAnswer(group.id, '_groupNotes') || {}).notes ?? ''}
                onChangeText={text => {
                  setHistoryAnswers(prev => {
                    const next = {...prev};
                    if (!next[group.id]) next[group.id] = {};
                    const current = next[group.id]['_groupNotes'] || {};
                    next[group.id]['_groupNotes'] = {...current, notes: text};
                    return next;
                  });
                }}
                placeholder="Optional group notes"
                placeholderTextColor={Colors.GrayBlue}
                multiline
                numberOfLines={2}
              />
            </View>
          )}
        </Layout>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    ...Theme.defaultcard,
    marginBottom: scale(16),
  },
  emptyText: {
    fontSize: scale.font(14),
    color: Colors.GrayBlue,
  },
  questionBlock: {
    marginBottom: scale(16),
  },
  questionLabel: {
    fontSize: scale.font(13),
    fontWeight: '600',
    color: Colors.Black,
    marginBottom: scale(6),
  },
  fieldBlock: {
    marginBottom: scale(8),
  },
  radioButtonStyle: {
    flex: 1,
    minWidth: 0,
    paddingVertical: scale(4),
    paddingHorizontal: scale(4),
    marginHorizontal: scale(1),
    borderRadius: scale(6),
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(8),
    gap: scale(8),
  },
  detailInput: {
    width: scale(140),
    borderWidth: 1,
    borderColor: Colors.GrayBlue,
    borderRadius: scale(6),
    paddingVertical: scale(6),
    paddingHorizontal: scale(8),
    fontSize: scale.font(13),
    color: Colors.Black,
  },
  notesBlock: {
    marginTop: scale(6),
  },
  notesLabel: {
    fontSize: scale.font(12),
    fontWeight: '600',
    color: Colors.Black,
    marginBottom: scale(4),
  },
  notesInput: {
    borderWidth: 1,
    borderColor: Colors.GrayBlue,
    borderRadius: scale(6),
    paddingVertical: scale(8),
    paddingHorizontal: scale(10),
    fontSize: scale.font(13),
    color: Colors.Black,
    minHeight: scale(56),
    textAlignVertical: 'top',
  },
});
