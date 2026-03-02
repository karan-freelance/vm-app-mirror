'use client';

import {useState, useEffect, useRef, useCallback, useMemo} from 'react';
import {
  View,
  TouchableOpacity,
  Switch,
  StyleSheet,
  FlatList,
  ScrollView,
  Animated,
  PanResponder,
  Alert,
} from 'react-native';
import Text from '@components/Text';
import Autocomplete from '@components/Autocomplete/Autocomplete';
import Feather from 'react-native-vector-icons/Feather';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import FloatingInputApp from '@components/FloatingInputApp';
import Theme from '@style/Theme';
import isEqual from 'lodash/isEqual';
import VoiceNoteRecorder from '@components/VoiceNoteRecorder';
import Icon from '@components/Icon';
import TherapyModal from '@components/TherapyModal';

export default function AdviceTherapyForm({
  visible,
  value,
  onChange,
  packageList,
}) {
  const [slots, setSlots] = useState([
    {therapies: [], sittings: '1', remarks: '', voiceNotes: []},
  ]);
  const [selectPackage, setSelectPackage] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [validity, setValidity] = useState('');
  const [amount, setAmount] = useState('');
  const [custompackagename, Setcustompackagename] = useState('');
  const [shareWithOthers, setShareWithOthers] = useState(false);
  const [selectedTherapies, setSelectedTherapies] = useState(
    value?.selectedTherapies || [],
  );
  const [deletedVoiceNoteIds, setDeletedVoiceNoteIds] = useState([]);
  const [deletedTherapyItemIds, setDeletedTherapyItemIds] = useState([]);
  const [deletedSlotIds, setDeletedSlotIds] = useState([]);
  // Drag and drop states
  const [draggingTherapy, setDraggingTherapy] = useState(null);
  const [dragSourceSlot, setDragSourceSlot] = useState(null);
  const [dropTargetSlot, setDropTargetSlot] = useState(null);
  const [dragType, setDragType] = useState(null); // 'therapy' | 'slot'
  const [draggingSlotIndex, setDraggingSlotIndex] = useState(null);
  const dragPosition = useRef(new Animated.ValueXY()).current;
  const [isDragging, setIsDragging] = useState(false);
  const isDraggingRef = useRef(false);
  const dragTypeRef = useRef(null);
  const draggingTherapyRef = useRef(null);
  const draggingSlotRef = useRef(null);
  const dragSourceSlotRef = useRef(null);
  const dropTargetSlotRef = useRef(null);
  const chipLayouts = useRef({}).current;
  const slotLayouts = useRef({}).current;
  const initialTouchOffset = useRef({x: 0, y: 0});
  const longPressTimer = useRef(null);
  const slotRefs = useRef({});
  const chipRefs = useRef({});

  const clearLongPressTimer = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  const resetDragState = useCallback(() => {
    isDraggingRef.current = false;
    dragTypeRef.current = null;
    draggingTherapyRef.current = null;
    draggingSlotRef.current = null;
    dragSourceSlotRef.current = null;
    dropTargetSlotRef.current = null;
    setIsDragging(false);
    setDragType(null);
    setDraggingTherapy(null);
    setDraggingSlotIndex(null);
    setDragSourceSlot(null);
    setDropTargetSlot(null);
    dragPosition.setValue({x: 0, y: 0});
  }, [dragPosition]);

  const refreshSlotLayouts = useCallback(() => {
    Object.keys(slotRefs.current).forEach(key => {
      const ref = slotRefs.current[key];
      if (ref?.measureInWindow) {
        ref.measureInWindow((pageX, pageY, width, height) => {
          slotLayouts[key] = {x: pageX, y: pageY, width, height};
        });
      }
    });
  }, [slotLayouts]);

  // Create pan responder for drag handling
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponderCapture: (evt, gestureState) => {
        // Only capture if dragging AND only one finger is touching
        return isDraggingRef.current && gestureState.numberActiveTouches === 1;
      },
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // Only capture if dragging AND only one finger is touching
        return isDraggingRef.current && gestureState.numberActiveTouches === 1;
      },
      onPanResponderTerminationRequest: (evt, gestureState) => {
        // Allow termination if multiple fingers detected (for scrolling)
        return gestureState.numberActiveTouches > 1;
      },
      onPanResponderMove: (event, gestureState) => {
        if (!isDraggingRef.current) return;

        // If multiple fingers detected, keep current drag position (don't update)
        if (gestureState.numberActiveTouches > 1) {
          return;
        }

        // Only use the first touch for drag positioning
        const touch = event.nativeEvent.touches[0];
        if (!touch) return;

        const moveX = touch.pageX;
        const moveY = touch.pageY;

        // Position the overlay so the initial touch point stays under the finger
        dragPosition.setValue({
          x: moveX - initialTouchOffset.current.x,
          y: moveY - initialTouchOffset.current.y,
        });

        // Check which slot we're over
        let foundTargetSlot = null;
        Object.keys(slotLayouts).forEach(key => {
          const layout = slotLayouts[key];
          if (!layout) return;
          if (
            moveY >= layout.y &&
            moveY <= layout.y + layout.height &&
            moveX >= layout.x &&
            moveX <= layout.x + layout.width
          ) {
            foundTargetSlot = parseInt(key, 10);
          }
        });

        if (
          foundTargetSlot !== null &&
          foundTargetSlot !== dropTargetSlotRef.current
        ) {
          dropTargetSlotRef.current = foundTargetSlot;
          setDropTargetSlot(foundTargetSlot);
        } else if (
          foundTargetSlot === null &&
          dropTargetSlotRef.current !== null
        ) {
          dropTargetSlotRef.current = null;
          setDropTargetSlot(null);
        }
      },
      onPanResponderRelease: () => {
        if (!isDraggingRef.current) return;

        if (dragTypeRef.current === 'therapy') {
          if (
            draggingTherapyRef.current &&
            dropTargetSlotRef.current !== null &&
            dropTargetSlotRef.current !== dragSourceSlotRef.current
          ) {
            addTherapyToSlot(
              dropTargetSlotRef.current,
              draggingTherapyRef.current,
            );
          }
        }

        if (dragTypeRef.current === 'slot') {
          if (
            draggingSlotRef.current !== null &&
            dropTargetSlotRef.current !== null &&
            dropTargetSlotRef.current !== draggingSlotRef.current
          ) {
            copySlotContent(draggingSlotRef.current, dropTargetSlotRef.current);
          }
        }

        resetDragState();
      },
    }),
  ).current;
  // Use useRef to track the previous form data to prevent unnecessary updates
  const previousFormDataRef = useRef(null);
  const isEditMode = value?.id ? true : false;

  // Therapy list modal states
  const [showTherapyModal, setShowTherapyModal] = useState(false);
  const [currentSlotIndex, setCurrentSlotIndex] = useState(null);

  // Pick a numeric rate from a therapy object
  const extractTherapyRate = useCallback(therapy => {
    const possibleRate =
      therapy?.rate ??
      therapy?.price ??
      therapy?.amount ??
      therapy?.therapy_rate ??
      therapy?.therapy?.rate ??
      0;
    const numericRate = Number(possibleRate);
    return Number.isFinite(numericRate) ? numericRate : 0;
  }, []);

  useEffect(() => {
    if (selectPackage) return;

    const total = slots.reduce((slotSum, slot) => {
      const therapies = Array.isArray(slot?.therapies) ? slot.therapies : [];
      const slotTotal = therapies.reduce(
        (therapySum, therapy) => therapySum + extractTherapyRate(therapy),
        0,
      );
      return slotSum + slotTotal;
    }, 0);

    const nextAmount = total > 0 ? String(total) : '';
    if (amount !== nextAmount) {
      setAmount(nextAmount);
    }
  }, [slots, selectPackage, extractTherapyRate, amount]);

  // Memoize the form data object to prevent recreation on every render
  const formData = useMemo(
    () => ({
      selectPackage,
      selectedPackage,
      selectedTherapies,
      validity,
      amount,
      shareWithOthers,
      slots,
      deletedVoiceNoteIds,
      deletedTherapyItemIds,
      deletedSlotIds,
      custompackagename,
    }),
    [
      selectPackage,
      selectedPackage,
      selectedTherapies,
      validity,
      amount,
      shareWithOthers,
      slots,
      deletedVoiceNoteIds,
      deletedTherapyItemIds,
      deletedSlotIds,
      custompackagename,
    ],
  );

  // Use useCallback to memoize the onChange call
  const handleFormDataChange = useCallback(() => {
    if (onChange && !isEqual(previousFormDataRef.current, formData)) {
      previousFormDataRef.current = formData;
      onChange(formData);
      // console.log('TherapyForm onChange called with:', formData);
    }
  }, [onChange, formData]);

  // Debounced effect to prevent excessive calls
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      handleFormDataChange();
    }, 100); // 100ms debounce

    return () => clearTimeout(timeoutId);
  }, [handleFormDataChange]);

  const hasInitialized = useRef(false);
  const lastInitValue = useRef(null);
  useEffect(() => {
    const valueStr = JSON.stringify(value);
    // console.log('TherapyForm value:', valueStr);
    if (lastInitValue.current !== valueStr) {
      hasInitialized.current = false;
      lastInitValue.current = valueStr;
    }

    if (!value || hasInitialized.current) return;
    const incoming = {
      slots: value.slots || [
        {therapies: [], sittings: '1', remarks: '', voiceNotes: []},
      ],
      validity: value.validity || '',
      amount: value.amount || '',
      shareWithOthers: !!value.shareWithOthers,
      selectedPackage: value.selectedPackage || null,
      custompackagename: value.custompackagename || null,
    };

    // Only update if values are actually different
    if (!isEqual(slots, incoming.slots)) {
      setSlots(incoming.slots);
    }
    if (validity !== incoming.validity) {
      setValidity(incoming.validity);
    }
    if (amount !== incoming.amount) {
      setAmount(incoming.amount);
    }

    Setcustompackagename(incoming.custompackagename);

    if (shareWithOthers !== incoming.shareWithOthers) {
      setShareWithOthers(incoming.shareWithOthers);
    }
    if (!isEqual(selectedPackage, incoming.selectedPackage)) {
      setSelectedPackage(incoming.selectedPackage);
      setSelectPackage(!!incoming.selectedPackage);
    }

    hasInitialized.current = true;
  }, [
    value,
    slots,
    validity,
    amount,
    shareWithOthers,
    selectedPackage,
    custompackagename,
  ]);

  // If package selected, fill slots/fields
  useEffect(() => {
    if (selectedPackage) {
      // const newSlots = [
      //   {
      //     therapies: selectedPackage.therapies.map(t => ({
      //       id: t.id,
      //       name: t.name,
      //     })),
      //     sittings: selectedPackage.sittings || '1',
      //     remarks: selectedPackage.remarks || '',
      //     voiceNotes: [],
      //   },
      // ];
      if (!Array.isArray(selectedPackage.packageinfo)) {
        // console.warn('Invalid packageinfo format:', selectedPackage.packageinfo);
        return;
      }
      const newSlots = (selectedPackage?.packageinfo || []).map(pi => ({
        therapies: Array.isArray(pi.items)
          ? pi.items.map(it => ({
              item_id: it?.id,
              id: it?.therapy_id,
              name: it?.therapy?.name,
            }))
          : pi.items
          ? [
              {
                item_id: pi.items?.id,
                id: pi.items.therapy_id,
                name: pi.items.therapy?.name,
              },
            ]
          : [],
        sittings: String(pi.sitting ?? 1),
        remarks: pi?.remarks || '',
        voiceNotes: [],
      }));
      if (!isEqual(slots, newSlots)) {
        setSlots(newSlots);
      }
      if (validity !== (selectedPackage.validity || '')) {
        setValidity(selectedPackage.validity || '');
      }
      if (amount !== (selectedPackage.amount || '')) {
        setAmount(selectedPackage.amount || '');
      }
      if (custompackagename !== (selectedPackage.custompackagename || '')) {
        Setcustompackagename(selectedPackage.custompackagename || '');
      }
      if (shareWithOthers !== !!selectedPackage.share_with_others) {
        setShareWithOthers(!!selectedPackage.share_with_others);
      }
    } else if (!selectPackage) {
      const defaultSlots = [
        {therapies: [], sittings: '1', remarks: '', voiceNotes: []},
      ];

      if (!isEqual(slots, defaultSlots)) {
        setSlots(defaultSlots);
      }
      if (validity !== '') {
        setValidity('');
      }
      if (amount !== '') {
        setAmount('');
      }
      if (custompackagename !== '') {
        Setcustompackagename('');
      }
      if (shareWithOthers !== false) {
        setShareWithOthers(false);
      }
    }
  }, [selectedPackage, selectPackage]); // Removed slots, validity, amount, shareWithOthers from dependencies

  // Add new empty slot
  const addSlot = useCallback(() => {
    setSlots(prevSlots => [
      ...prevSlots,
      {therapies: [], sittings: '1', remarks: '', voiceNotes: []},
    ]);
  }, []);

  const confirmRemoveSlot = useCallback(idx => {
    Alert.alert(
      'Remove Slot',
      `Are you sure you want to remove Slot ${idx + 1}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeSlot(idx),
        },
      ],
      {cancelable: true},
    );
  }, []);

  const removeSlot = useCallback(idx => {
    setSlots(prevSlots => {
      const slotToRemove = prevSlots[idx];
      if (slotToRemove?.id) {
        setDeletedSlotIds(prev => [...new Set([...prev, slotToRemove.id])]);
      }
      return prevSlots.filter((_, i) => i !== idx);
    });
  }, []);

  // Add therapy to slot (improved version)
  const addTherapyToSlot = useCallback((idx, therapy) => {
    setSlots(prevSlots => {
      const newSlots = [...prevSlots];
      const targetSlot = newSlots[idx];

      if (!targetSlot) {
        return prevSlots;
      }

      const safeTherapies = Array.isArray(targetSlot.therapies)
        ? targetSlot.therapies
        : [];

      // Check if therapy already exists
      const therapyExists = safeTherapies.some(t => t.id === therapy.id);

      if (!therapyExists) {
        newSlots[idx] = {
          ...targetSlot,
          therapies: [...safeTherapies, {...therapy}],
        };
        return newSlots;
      }

      return prevSlots; // Return previous state if no change
    });
  }, []);

  // Copy whole slot content onto another slot (keep target id)
  const copySlotContent = useCallback((sourceIdx, targetIdx) => {
    setSlots(prevSlots => {
      if (!prevSlots[sourceIdx] || !prevSlots[targetIdx]) {
        return prevSlots;
      }

      const source = prevSlots[sourceIdx];
      const target = prevSlots[targetIdx];

      const clonedTherapies = Array.isArray(source.therapies)
        ? source.therapies.map(t => ({...t}))
        : [];
      const clonedVoiceNotes = Array.isArray(source.voiceNotes)
        ? source.voiceNotes.map(v => ({...v}))
        : [];

      const updatedSlots = [...prevSlots];
      updatedSlots[targetIdx] = {
        ...target,
        therapies: clonedTherapies,
        sittings: source?.sittings ?? '',
        remarks: source?.remarks ?? '',
        voiceNotes: clonedVoiceNotes,
      };

      return updatedSlots;
    });
  }, []);

  const removeTherapyFromSlot = useCallback(
    (idx, therapyId) => {
      // If the chip being removed is the one being dragged, reset drag state
      if (draggingTherapyRef.current?.id === therapyId) {
        resetDragState();
      }

      setSlots(prevSlots =>
        prevSlots.map((slot, i) => {
          if (i !== idx) return slot;

          const slotTherapies = slot.therapies || [];

          const removed = slotTherapies.find(t => t.id === therapyId);
          if (removed?.item_id) {
            setDeletedTherapyItemIds(prev => [
              ...new Set([...prev, removed.item_id]),
            ]);
          }

          return {
            ...slot,
            therapies: slotTherapies.filter(t => t.id !== therapyId),
          };
        }),
      );
    },
    [resetDragState],
  );

  // Update sittings for slot
  const updateSlotSittings = useCallback((slotIdx, val) => {
    setSlots(prevSlots =>
      prevSlots.map((slot, i) =>
        i === slotIdx ? {...slot, sittings: val} : slot,
      ),
    );
  }, []);

  const updateSlotRemarks = useCallback((slotIdx, val) => {
    setSlots(prevSlots =>
      prevSlots.map((slot, i) =>
        i === slotIdx ? {...slot, remarks: val} : slot,
      ),
    );
  }, []);

  // Handle voice notes change for a specific slot
  const handleVoiceNotesChange = useCallback((slotIdx, voiceNotes) => {
    setSlots(prevSlots =>
      prevSlots.map((slot, i) =>
        i === slotIdx ? {...slot, voiceNotes} : slot,
      ),
    );
  }, []);

  // Remove package
  const clearPackage = useCallback(() => {
    setSelectedPackage(null);
    setSelectPackage(false);
    setSlots([{therapies: [], sittings: '1', remarks: '', voiceNotes: []}]);
    setValidity('');
    setAmount('');
    Setcustompackagename('');
    setShareWithOthers(false);
  }, []);

  // Handle package select
  const handlePackageSelect = useCallback(pkg => {
    setSelectedPackage(pkg);
  }, []);

  // Open therapy modal for a specific slot
  const openTherapyModal = useCallback(slotIndex => {
    setCurrentSlotIndex(slotIndex);
    setShowTherapyModal(true);
  }, []);

  // Handle adding therapies from modal
  const handleAddTherapiesFromModal = useCallback(
    therapies => {
      if (currentSlotIndex === null) return;
      therapies.forEach(therapy => {
        addTherapyToSlot(currentSlotIndex, therapy);
      });
      setCurrentSlotIndex(null);
    },
    [currentSlotIndex, addTherapyToSlot],
  );

  // Close therapy modal
  const closeTherapyModal = useCallback(() => {
    setShowTherapyModal(false);
    setCurrentSlotIndex(null);
  }, []);

  const handleSlotHandleLongPress = useCallback(
    (slotIndex, event) => {
      const {pageX, pageY, locationX, locationY} = event.nativeEvent;

      refreshSlotLayouts();

      const slotRef = slotRefs.current[slotIndex];
      if (slotRef?.measureInWindow) {
        slotRef.measureInWindow((sX, sY, width, height) => {
          // Calculate offset from the touch point to the element's top-left corner
          // locationX/locationY are relative to the element, pageX/pageY are absolute
          const offsetX = Number.isFinite(locationX) ? locationX : width / 2;
          const offsetY = Number.isFinite(locationY) ? locationY : height / 2;
          initialTouchOffset.current = {x: offsetX, y: offsetY};

          setDraggingSlotIndex(slotIndex);
          draggingSlotRef.current = slotIndex;
          dragTypeRef.current = 'slot';
          setDragType('slot');
          setIsDragging(true);
          isDraggingRef.current = true;
          dropTargetSlotRef.current = null;
          setDropTargetSlot(null);

          // Position overlay so the touch point is at the same relative position
          dragPosition.setValue({
            x: pageX - offsetX,
            y: pageY - offsetY,
          });
        });
      }
    },
    [dragPosition, refreshSlotLayouts],
  );

  // Drag and drop handlers
  const handleChipTouchStart = useCallback(
    (therapy, slotIndex, event) => {
      const {pageX, pageY, locationX, locationY} = event.nativeEvent;
      const startPageX = pageX;
      const startPageY = pageY;

      // Start long press timer
      longPressTimer.current = setTimeout(() => {
        const chipKey = `${slotIndex}-${therapy.id}`;
        const chipRef = chipRefs.current[chipKey];

        // Refresh slot layouts just before drag starts
        refreshSlotLayouts();

        if (chipRef?.measureInWindow) {
          chipRef.measureInWindow((cX, cY, width, height) => {
            const layout = {x: cX, y: cY, width, height};
            chipLayouts[chipKey] = layout;

            // Calculate offset from touch point to chip's top-left corner
            // If locationX/Y available, use it; otherwise use touch relative to element position
            let offsetX, offsetY;
            if (Number.isFinite(locationX) && Number.isFinite(locationY)) {
              offsetX = locationX;
              offsetY = locationY;
            } else {
              // Calculate relative position from absolute coordinates
              offsetX = startPageX - cX;
              offsetY = startPageY - cY;
            }

            initialTouchOffset.current = {x: offsetX, y: offsetY};

            setDraggingTherapy(therapy);
            draggingTherapyRef.current = therapy;
            setDragSourceSlot(slotIndex);
            dragSourceSlotRef.current = slotIndex;
            setDragType('therapy');
            dragTypeRef.current = 'therapy';
            setIsDragging(true);
            isDraggingRef.current = true;

            // Position overlay so the touch point stays at the same relative position
            dragPosition.setValue({
              x: startPageX - offsetX,
              y: startPageY - offsetY,
            });
          });
        }
      }, 500);
    },
    [dragPosition, chipLayouts, refreshSlotLayouts],
  );

  const handleChipTouchEnd = useCallback(() => {
    clearLongPressTimer();
  }, [clearLongPressTimer]);

  const handleSlotLayout = useCallback(
    slotIndex => {
      if (slotRefs.current[slotIndex]) {
        slotRefs.current[slotIndex].measureInWindow(
          (pageX, pageY, width, height) => {
            slotLayouts[slotIndex] = {x: pageX, y: pageY, width, height};
          },
        );
      }
    },
    [slotLayouts],
  );

  const handleChipLayout = useCallback(
    (slotIndex, therapy) => {
      const chipKey = `${slotIndex}-${therapy.id}`;
      if (chipRefs.current[chipKey]) {
        chipRefs.current[chipKey].measureInWindow(
          (pageX, pageY, width, height) => {
            chipLayouts[chipKey] = {x: pageX, y: pageY, width, height};
          },
        );
      }
    },
    [chipLayouts],
  );

  // Get existing therapy IDs for a slot
  const getExistingTherapyIds = useCallback(
    slotIndex => {
      if (slotIndex === null || !slots[slotIndex]) return [];
      return (slots[slotIndex].therapies || []).map(t => t.id);
    },
    [slots],
  );

  const renderSlot = useCallback(
    ({item, index}) => {
      // Calculate z-index: higher for items that appear first
      const slotZIndex = 1000 - index;
      const isDropTarget =
        dropTargetSlot === index &&
        (draggingTherapy !== null || dragType === 'slot');

      return (
        <View
          ref={ref => {
            slotRefs.current[index] = ref;
            if (ref) {
              setTimeout(() => handleSlotLayout(index), 100);
            }
          }}
          style={[
            styles.slotCard,
            {zIndex: slotZIndex},
            isDropTarget && styles.slotCardDropTarget,
          ]}>
          <View style={styles.rowBetween}>
            <Text style={[styles.slotTitle, {flex: 1}]}>Slot {index + 1}</Text>
            {slots.length > 1 && (
              <TouchableOpacity onPress={() => confirmRemoveSlot(index)}>
                <Feather name="trash-2" size={18} color="#FF5A5F" />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.slotCopyHandle}
              onLongPress={event => handleSlotHandleLongPress(index, event)}
              delayLongPress={400}
              hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
              <Feather name="copy" size={18} color={Colors.primary} />
            </TouchableOpacity>
          </View>
          <View style={{marginVertical: scale(8)}}>
            <View style={styles.rowBetween}>
              <View style={styles.flex8}>
                <Autocomplete
                  placeholder="Add Therapy"
                  endpoint="/setting/therapy"
                  searchKey="name"
                  onSelectItem={therapy => addTherapyToSlot(index, therapy)}
                  zIndex={slotZIndex}
                  style={styles.chipAutocomplete}
                  clearInput={true}
                  isShowIcon={true}
                  icon={
                    <Feather name="list" size={20} color={Colors.primary} />
                  }
                  iconPress={() => openTherapyModal(index)}
                />
              </View>
              {/* <TouchableOpacity
                activeOpacity={0.7}
                style={styles.listIconBtn}
                onPress={() => openTherapyModal(index)}>
                <Feather name="list" size={20} color={Colors.primary} />
              </TouchableOpacity> */}
              <View style={styles.flex2}>
                <FloatingInputApp
                  value={item.sittings}
                  onChangeText={val => updateSlotSittings(index, val)}
                  keyboardType="numeric"
                  placeholder="Days"
                />
              </View>
            </View>
            <View style={styles.chipWrap}>
              {item.therapies.map(t => {
                const isDraggingThis =
                  draggingTherapy?.id === t.id && dragSourceSlot === index;
                const chipKey = `${index}-${t.id}`;
                return (
                  <View
                    key={t.id}
                    style={isDraggingThis ? styles.chipHidden : null}>
                    <View
                      ref={ref => {
                        chipRefs.current[chipKey] = ref;
                        if (ref) {
                          setTimeout(() => handleChipLayout(index, t), 100);
                        }
                      }}
                      style={styles.chip}
                      onTouchStart={e => handleChipTouchStart(t, index, e)}
                      onTouchEnd={handleChipTouchEnd}>
                      <Text style={styles.chipText}>{t.name}</Text>
                      <TouchableOpacity
                        onPressIn={clearLongPressTimer}
                        onPress={() => {
                          clearLongPressTimer();
                          resetDragState();
                          removeTherapyFromSlot(index, t.id);
                        }}
                        hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                        style={styles.chipClose}>
                        <Feather name="x" size={scale.font(14)} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </View>
            <FloatingInputApp
              value={item.remarks}
              onChangeText={val => updateSlotRemarks(index, val)}
              placeholder="Remarks"
              marginTop={scale(12)}
            />

            {/* Voice Notes Section */}
            <View style={styles.voiceNotesSection}>
              <View
                style={[styles.voiceNotesHeader, {marginBottom: scale(-5)}]}>
                <Feather name="mic" size={16} color={Colors.primary} />
                <Text style={styles.voiceNotesLabel}>
                  Voice Notes for Slot {index + 1}
                </Text>
              </View>
              <VoiceNoteRecorder
                onVoiceNotesChange={voiceNotes =>
                  handleVoiceNotesChange(index, voiceNotes)
                }
                onDeleteVoiceNote={deletedId => {
                  setDeletedVoiceNoteIds(prev => [...prev, deletedId]);
                }}
                slotIndex={index}
                voiceNotesData={item.voiceNotes}
                maxRecordingTime={180000} // 3 minutes
                compact={true} // Use compact mode for smaller UI
              />
            </View>
          </View>
        </View>
      );
    },
    [
      slots.length,
      selectedPackage,
      addTherapyToSlot,
      updateSlotSittings,
      removeTherapyFromSlot,
      updateSlotRemarks,
      handleVoiceNotesChange,
      removeSlot,
      draggingTherapy,
      dragSourceSlot,
      dragType,
      dropTargetSlot,
      handleChipTouchStart,
      handleChipTouchEnd,
      handleSlotLayout,
      handleChipLayout,
      handleSlotHandleLongPress,
      isDragging,
    ],
  );

  if (!visible) return null;

  return (
    <View style={{flex: 1}} {...panResponder.panHandlers}>
      <View style={styles.container}>
        {/* Package Toggle */}
        <View style={styles.toggleRow}>
          <Text bold size={15} lineHeight={scale.font(20)}>
            Select Package
          </Text>
          <Switch
            value={selectPackage}
            onValueChange={val => {
              setSelectPackage(val);
              if (!val) clearPackage();
            }}
            trackColor={{false: '#ccc', true: '#0a7d3e'}}
            thumbColor="#fff"
            // ios_backgroundColor="#ccc"
          />
        </View>

        {selectPackage && (
          <View
            style={{
              marginTop: scale(10),
              marginBottom: scale(16),
              zIndex: 2000,
            }}>
            <Autocomplete
              placeholder="Search Package"
              endpoint="/setting/therapy-package"
              searchKey="name"
              onSelectItem={handlePackageSelect}
              zIndex={2000}
            />
            {selectedPackage && (
              <View style={styles.selectedPackageInfo}>
                <Text style={{fontWeight: 'bold'}}>{selectedPackage.name}</Text>
                <TouchableOpacity
                  style={styles.clearPkgBtn}
                  onPress={clearPackage}>
                  <Feather name="x" size={15} color="#888" />
                  <Text style={styles.clearPkgText}>Remove Package</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* Therapy Slots */}
        <FlatList
          data={slots}
          keyExtractor={(_, i) => String(i)}
          renderItem={renderSlot}
          scrollEnabled={true}
          ListFooterComponent={
            <TouchableOpacity style={styles.addSlotBtn} onPress={addSlot}>
              <Icon
                iconType="Feather"
                name="plus-circle"
                size={scale.font(18)}
                color={Colors.primary}
              />
              <Text style={styles.addSlotText}>Add Slot</Text>
            </TouchableOpacity>
          }
          contentContainerStyle={{paddingBottom: scale(16)}}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled={true}
        />

        {!selectPackage && (
          <FloatingInputApp
            value={custompackagename}
            onChangeText={Setcustompackagename}
            placeholder="Custom Package Name"
            marginTop={scale(0)}
            marginBottom={scale(16)}
          />
        )}

        {/* Validity / Amount / Share toggle */}
        <View style={styles.rowBetween}>
          <View style={styles.flex}>
            <FloatingInputApp
              placeholder="Validity days"
              value={validity}
              onChangeText={setValidity}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.flex}>
            <FloatingInputApp
              placeholder="Amount"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />
          </View>
        </View>
        <View style={[styles.rowBetween, {marginTop: 12}]}>
          <Text bold fontSize={12}>
            Sharing with Others?
          </Text>
          <Switch
            trackColor={{false: '#ccc', true: '#0a7d3e'}}
            thumbColor="#fff"
            ios_backgroundColor="#ccc"
            value={shareWithOthers}
            onValueChange={setShareWithOthers}
          />
        </View>

        {/* Therapy Selection Modal */}
        <TherapyModal
          visible={showTherapyModal}
          onClose={closeTherapyModal}
          onAddTherapies={handleAddTherapiesFromModal}
          existingTherapyIds={getExistingTherapyIds(currentSlotIndex)}
          slotIndex={currentSlotIndex}
        />

        {/* Dragging overlay */}
        {isDragging && dragType === 'therapy' && draggingTherapy && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.draggingOverlay,
              {
                transform: [
                  {translateX: dragPosition.x},
                  {translateY: dragPosition.y},
                ],
              },
            ]}>
            <View style={styles.draggingChip}>
              <Text style={styles.chipText}>{draggingTherapy.name}</Text>
            </View>
          </Animated.View>
        )}

        {isDragging && dragType === 'slot' && draggingSlotIndex !== null && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.draggingOverlay,
              {
                transform: [
                  {translateX: dragPosition.x},
                  {translateY: dragPosition.y},
                ],
              },
            ]}>
            <View style={styles.draggingSlotCard}>
              <Text style={styles.draggingSlotTitle}>
                Slot {draggingSlotIndex + 1}
              </Text>
              <Text style={styles.draggingSlotHint}>Drop to copy</Text>
            </View>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  pageTitle: {
    fontSize: scale.font(20),
    fontWeight: 'bold',
    letterSpacing: 0.2,
    marginBottom: scale(12),
    color: Colors.primary,
  },
  label: {fontSize: scale.font(15), fontWeight: '500', color: Colors.Black},
  subLabel: {
    fontSize: scale.font(13),
    fontWeight: '500',
    color: Colors.Gray,
    marginBottom: 2,
  },
  sectionCard: {
    backgroundColor: Colors.White,
    borderRadius: scale(12),
    padding: scale(14),
    marginBottom: scale(16),
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 5,
    shadowOffset: {width: 0, height: 2},
    elevation: 1,
  },
  slotCard: {
    ...Theme.therapyformBox,
    marginBottom: scale(16),
    overflow: 'visible',
    position: 'relative',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: scale(0),
    gap: scale(8),
  },
  flex: {flex: 1},
  flex8: {flex: 8},
  flex2: {flex: 2},
  slotTitle: {
    fontWeight: 'bold',
    fontSize: scale.font(16),
    color: Colors.primary,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
    alignItems: 'center',
    marginVertical: 2,
    marginTop: scale(8),
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 12,
    marginRight: 7,
    marginBottom: 7,
    minHeight: 28,
  },
  chipText: {
    color: Colors.White,
    fontSize: scale.font(14),
    fontWeight: '500',
    marginRight: 2,
  },
  chipClose: {
    marginLeft: 6,
    padding: 2,
  },
  chipHidden: {
    opacity: 0.3,
  },
  draggingOverlay: {
    position: 'absolute',
    zIndex: 9999,
  },
  draggingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 12,
    minHeight: 28,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  draggingSlotCard: {
    paddingVertical: scale(10),
    paddingHorizontal: scale(14),
    backgroundColor: Colors.White,
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: Colors.primary,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  draggingSlotTitle: {
    fontSize: scale.font(14),
    fontWeight: '700',
    color: Colors.primary,
  },
  draggingSlotHint: {
    marginTop: scale(2),
    fontSize: scale.font(12),
    color: Colors.Gray,
  },
  slotCardDropTarget: {
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    backgroundColor: '#E8F5E9',
  },
  chipAutocomplete: {
    minWidth: 120,
    marginTop: 0,
    marginLeft: 0,
  },
  addSlotBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.White,
    borderRadius: scale(12),
    padding: scale(16),
    marginBottom: scale(20),
    borderWidth: 2,
    borderColor: Colors.LogoColor,
    borderStyle: 'dashed',
  },
  addSlotText: {
    marginLeft: scale(8),
    fontSize: scale.font(16),
    color: Colors.LogoColor,
    fontWeight: '600',
  },
  slotCopyHandle: {
    marginLeft: scale(6),
    padding: scale(8),
    // borderWidth: 1,
    // borderColor: Colors.primary,
    // borderRadius: scale(8),
    backgroundColor: Colors.White,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedPackageInfo: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  clearPkgBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
    padding: 4,
    borderRadius: 7,
    backgroundColor: '#f7eaea',
  },
  clearPkgText: {fontSize: scale.font(13), color: '#d43f3a', marginLeft: 3},
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: scale(8),
  },
  // Voice Notes Styles
  voiceNotesSection: {
    marginTop: scale(16),
    paddingTop: scale(16),
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    backgroundColor: '#FAFBFC',
    borderRadius: scale(8),
    padding: scale(12),
  },
  voiceNotesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(8),
  },
  voiceNotesLabel: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: Colors.Black,
    marginLeft: scale(6),
  },
});
