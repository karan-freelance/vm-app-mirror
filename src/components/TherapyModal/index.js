'use client';
import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
  memo,
} from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import scale from '@utils/scale';
import Colors from '@configs/Colors';
import api from '@configs/api';

// Memoized therapy row - only re-renders when its props change
const TherapyRowItem = memo(function TherapyRowItem({
  therapy,
  isSelected,
  isAlreadyInSlot,
  onPress,
  durationText,
  styles,
}) {
  const handlePress = useCallback(() => {
    if (!isAlreadyInSlot) onPress(therapy.id);
  }, [therapy.id, isAlreadyInSlot, onPress]);

  return (
    <TouchableOpacity
      style={[
        styles.therapyItem,
        isSelected && styles.therapyItemSelected,
        isAlreadyInSlot && styles.therapyItemDisabled,
      ]}
      onPress={handlePress}
      disabled={isAlreadyInSlot}
      activeOpacity={0.7}>
      <View style={styles.therapyItemLeft}>
        <View
          style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
          {isSelected && <Feather name="check" size={14} color="#fff" />}
        </View>
        <View style={styles.therapyInfo}>
          <Text style={styles.therapyName}>{therapy.name}</Text>
          <View style={styles.therapyMeta}>
            {therapy.rate && (
              <Text style={styles.therapyRate}>₹{therapy.rate}</Text>
            )}
            {durationText && (
              <Text style={styles.therapyDuration}>{durationText}</Text>
            )}
          </View>
        </View>
      </View>
      {isAlreadyInSlot && (
        <Text style={styles.alreadyAddedText}>Already added</Text>
      )}
    </TouchableOpacity>
  );
});

// Memoized section - only re-renders when this letter's data or selection changes
const AlphabetSection = memo(
  function AlphabetSection({
    letter,
    therapies,
    selectedTherapyIds,
    existingTherapyIds,
    onToggleTherapy,
    formatDuration,
    styles,
  }) {
    return (
      <View style={styles.alphabetSection}>
        <View style={styles.alphabetHeader}>
          <Text style={styles.alphabetHeaderText}>{letter}</Text>
        </View>
        {therapies.map(therapy => (
          <TherapyRowItem
            key={therapy.id}
            therapy={therapy}
            isSelected={selectedTherapyIds.includes(therapy.id)}
            isAlreadyInSlot={existingTherapyIds.includes(therapy.id)}
            onPress={onToggleTherapy}
            durationText={formatDuration(therapy.duration, therapy.duration_type)}
            styles={styles}
          />
        ))}
      </View>
    );
  },
  (prev, next) => {
    if (prev.letter !== next.letter) return false;
    if (prev.therapies !== next.therapies) return false;
    if (prev.onToggleTherapy !== next.onToggleTherapy) return false;
    if (prev.formatDuration !== next.formatDuration) return false;
    if (prev.styles !== next.styles) return false;
    const ids = prev.therapies.map(t => t.id);
    for (const id of ids) {
      if (
        prev.selectedTherapyIds.includes(id) !==
        next.selectedTherapyIds.includes(id)
      )
        return false;
      if (
        prev.existingTherapyIds.includes(id) !==
        next.existingTherapyIds.includes(id)
      )
        return false;
    }
    return true;
  },
);

export default function TherapyModal({
  visible,
  onClose,
  onAddTherapies,
  existingTherapyIds = [],
  slotIndex = null,
}) {
  const [therapyList, setTherapyList] = useState([]);
  const [loadingTherapies, setLoadingTherapies] = useState(false);
  const [selectedTherapyIds, setSelectedTherapyIds] = useState([]);
  const [activeLetter, setActiveLetter] = useState(null);
  const therapyListRef = useRef(null);
  const hasFetchedRef = useRef(false);

  // Fetch all therapies for the modal
  const fetchAllTherapies = useCallback(async () => {
    if (hasFetchedRef.current || loadingTherapies) return;

    hasFetchedRef.current = true;
    setLoadingTherapies(true);
    try {
      const response = await api.get('/setting/therapy');
      let therapies = [];
      if (response.data && Array.isArray(response.data)) {
        therapies = response.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        therapies = response.data.data;
      } else if (response.data?.success && Array.isArray(response.data.data)) {
        therapies = response.data.data;
      }
      setTherapyList(therapies);
    } catch (error) {
      console.error('Error fetching therapies:', error);
      setTherapyList([]);
      hasFetchedRef.current = false; // Allow retry on error
    } finally {
      setLoadingTherapies(false);
    }
  }, [loadingTherapies]);

  // Fetch therapies when modal becomes visible for the first time
  useEffect(() => {
    if (visible && !hasFetchedRef.current && !loadingTherapies) {
      fetchAllTherapies();
    }
  }, [visible]);

  // Reset selections when modal closes
  useEffect(() => {
    if (!visible) {
      setSelectedTherapyIds([]);
    }
  }, [visible]);

  // Group therapies by first letter
  const groupedTherapies = useMemo(() => {
    const groups = {};
    therapyList.forEach(therapy => {
      const firstLetter = (therapy.name || '').charAt(0).toUpperCase();
      if (/[A-Z]/.test(firstLetter)) {
        if (!groups[firstLetter]) {
          groups[firstLetter] = [];
        }
        groups[firstLetter].push(therapy);
      } else {
        if (!groups['#']) {
          groups['#'] = [];
        }
        groups['#'].push(therapy);
      }
    });
    return groups;
  }, [therapyList]);

  // Get available alphabet letters
  const availableLetters = useMemo(() => {
    return Object.keys(groupedTherapies).sort();
  }, [groupedTherapies]);

  // Scroll to specific letter section
  const scrollToLetter = useCallback(
    letter => {
      setActiveLetter(letter);
      const letterIndex = availableLetters.indexOf(letter);
      if (letterIndex >= 0 && therapyListRef.current) {
        therapyListRef.current.scrollToIndex({
          index: letterIndex,
          animated: true,
          viewPosition: 0,
        });
      }
      // Reset active letter after a delay
      setTimeout(() => setActiveLetter(null), 500);
    },
    [availableLetters],
  );

  // Get duration type label
  const getDurationTypeLabel = useCallback(durationType => {
    const durationTypes = {
      1: 'Minutes',
      2: 'Hours',
      3: 'Days',
      4: 'Weeks',
      5: 'Months',
      6: 'Years',
    };
    return durationTypes[durationType] || '';
  }, []);

  // Format duration display (e.g., "55 Days")
  const formatDuration = useCallback(
    (duration, durationType) => {
      if (!duration || !durationType) return null;
      const typeLabel = getDurationTypeLabel(durationType);
      if (!typeLabel) return null;
      return `${duration} ${typeLabel}`;
    },
    [getDurationTypeLabel],
  );

  // Toggle therapy selection in modal
  const toggleTherapySelection = useCallback(therapyId => {
    setSelectedTherapyIds(prev => {
      if (prev.includes(therapyId)) {
        return prev.filter(id => id !== therapyId);
      }
      return [...prev, therapyId];
    });
  }, []);

  // Add selected therapies to slot
  const handleAddSelectedTherapies = useCallback(() => {
    const therapiesToAdd = therapyList.filter(t =>
      selectedTherapyIds.includes(t.id),
    );
    onAddTherapies(therapiesToAdd);
    onClose();
  }, [selectedTherapyIds, therapyList, onAddTherapies, onClose]);

  // Stable renderItem for FlatList - returns memoized section
  const renderSection = useCallback(
    ({item: letter}) => (
      <AlphabetSection
        letter={letter}
        therapies={groupedTherapies[letter] || []}
        selectedTherapyIds={selectedTherapyIds}
        existingTherapyIds={existingTherapyIds}
        onToggleTherapy={toggleTherapySelection}
        formatDuration={formatDuration}
        styles={styles}
      />
    ),
    [
      groupedTherapies,
      selectedTherapyIds,
      existingTherapyIds,
      toggleTherapySelection,
      formatDuration,
    ],
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              Select Therapies{' '}
              {slotIndex !== null ? `for Slot ${slotIndex + 1}` : ''}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Feather name="x" size={24} color={Colors.Black} />
            </TouchableOpacity>
          </View>

          {loadingTherapies ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={Colors.primary} />
              <Text style={styles.loadingText}>Loading therapies...</Text>
            </View>
          ) : (
            <View style={styles.contentWrapper}>
              <View style={styles.listContainer}>
                <FlatList
                  ref={therapyListRef}
                  data={availableLetters}
                  keyExtractor={letter => letter}
                  renderItem={renderSection}
                  extraData={[selectedTherapyIds, existingTherapyIds]}
                  initialNumToRender={8}
                  maxToRenderPerBatch={6}
                  windowSize={11}
                  removeClippedSubviews={true}
                  scrollEnabled={true}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  style={styles.flatListStyle}
                  ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                      <Text style={styles.emptyText}>No therapies found</Text>
                    </View>
                  }
                  contentContainerStyle={styles.therapyListContainer}
                  ListFooterComponent={<View style={{height: scale(20)}} />}
                  onScrollToIndexFailed={info => {
                    const wait = new Promise(resolve =>
                      setTimeout(resolve, 500),
                    );
                    wait.then(() => {
                      therapyListRef.current?.scrollToIndex({
                        index: info.index,
                        animated: true,
                      });
                    });
                  }}
                />
                {/* Alphabet Scrollbar - contact directory style - only show available letters */}
                {availableLetters.length > 0 && (
                  <View style={styles.alphabetScrollbar}>
                    {availableLetters.map(letter => {
                      const isActive = activeLetter === letter;
                      return (
                        <TouchableOpacity
                          key={letter}
                          style={[
                            styles.alphabetLetter,
                            isActive && styles.alphabetLetterActive,
                          ]}
                          onPress={() => scrollToLetter(letter)}>
                          <Text
                            style={[
                              styles.alphabetLetterText,
                              isActive && styles.alphabetLetterTextActive,
                            ]}>
                            {letter}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>

              <View style={styles.modalFooter}>
                <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.addBtn,
                    selectedTherapyIds.length === 0 && styles.addBtnDisabled,
                  ]}
                  onPress={handleAddSelectedTherapies}
                  disabled={selectedTherapyIds.length === 0}>
                  <Text style={styles.addBtnText}>
                    Add{' '}
                    {selectedTherapyIds.length > 0
                      ? `(${selectedTherapyIds.length})`
                      : ''}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: Colors.White,
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    maxHeight: '95%',
    minHeight: '95%',
    paddingBottom: 0,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: scale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  modalTitle: {
    fontSize: scale.font(18),
    fontWeight: 'bold',
    color: Colors.Black,
  },
  loadingContainer: {
    padding: scale(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: scale(12),
    fontSize: scale.font(14),
    color: Colors.Gray,
  },
  therapyListContainer: {
    padding: scale(16),
    paddingRight: scale(40), // Add padding to avoid overlap with alphabet scrollbar
    paddingBottom: scale(100),
    flexGrow: 1,
  },
  therapyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: scale(12),
    backgroundColor: Colors.White,
    borderRadius: scale(8),
    marginBottom: scale(8),
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  therapyItemSelected: {
    backgroundColor: '#E8F5E9',
    borderColor: Colors.primary,
  },
  therapyItemDisabled: {
    opacity: 0.5,
    backgroundColor: '#F5F5F5',
  },
  therapyItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  checkbox: {
    width: scale(20),
    height: scale(20),
    borderRadius: scale(4),
    borderWidth: 2,
    borderColor: Colors.Gray,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(12),
  },
  checkboxSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  therapyInfo: {
    flex: 1,
  },
  therapyName: {
    fontSize: scale.font(15),
    fontWeight: '600',
    color: Colors.Black,
    marginBottom: scale(4),
  },
  therapyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
  },
  therapyRate: {
    fontSize: scale.font(13),
    color: Colors.Black68,
  },
  therapyDuration: {
    fontSize: scale.font(13),
    color: Colors.Black68,
  },
  alreadyAddedText: {
    fontSize: scale.font(12),
    color: Colors.Gray,
    fontStyle: 'italic',
  },
  emptyContainer: {
    padding: scale(40),
    alignItems: 'center',
  },
  emptyText: {
    fontSize: scale.font(14),
    color: Colors.Gray,
    textAlign: 'center',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: scale(16),
    paddingBottom: scale(60),
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    gap: scale(12),
    backgroundColor: Colors.White,
  },
  cancelBtn: {
    flex: 1,
    padding: scale(12),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: Colors.Gray,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: scale.font(15),
    fontWeight: '600',
    color: Colors.Gray,
  },
  addBtn: {
    flex: 1,
    padding: scale(12),
    borderRadius: scale(8),
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  addBtnDisabled: {
    backgroundColor: '#CCCCCC',
  },
  addBtnText: {
    fontSize: scale.font(15),
    fontWeight: '600',
    color: Colors.White,
  },
  alphabetSection: {
    marginBottom: scale(4),
  },
  alphabetHeader: {
    backgroundColor: '#F0F0F0',
    paddingVertical: scale(6),
    paddingHorizontal: scale(16),
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
    marginBottom: scale(4),
  },
  alphabetHeaderText: {
    fontSize: scale.font(15),
    fontWeight: 'bold',
    color: Colors.primary,
  },
  contentWrapper: {
    flex: 1,
    minHeight: 0, // Needed for FlatList to scroll inside flex
  },
  listContainer: {
    flex: 1,
    flexDirection: 'row',
    position: 'relative',
    minHeight: 0,
  },
  flatListStyle: {
    flex: 1,
    minHeight: 0,
  },
  alphabetScrollbar: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: scale(30),
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: scale(8),
    zIndex: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  alphabetLetter: {
    width: scale(24),
    height: scale(24),
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: scale(1),
  },
  alphabetLetterActive: {
    backgroundColor: Colors.primary,
    borderRadius: scale(12),
  },
  alphabetLetterText: {
    fontSize: scale.font(11),
    fontWeight: '600',
    color: Colors.LogoColor,
  },
  alphabetLetterTextActive: {
    color: Colors.White,
    fontWeight: 'bold',
  },
});
