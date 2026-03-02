import React, {useState, useRef, useCallback, useEffect} from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Alert,
  FlatList,
  Animated,
  Platform,
  PermissionsAndroid,
  Linking,
} from 'react-native';
import Text from '@components/Text';
import Feather from 'react-native-vector-icons/Feather';
import Colors from '@configs/Colors';
import scale from '@utils/scale';
import AudioRecord from 'react-native-audio-record';
import RNFS from 'react-native-fs';
import Sound from 'react-native-sound';
import {AlertError} from '@configs/alert';
// Initialize Sound library
Sound.setCategory('Playback');

const VoiceNoteRecorder = ({
  onVoiceNotesChange,
  maxRecordingTime = 180000, // 3 minutes
  slotIndex = 0,
  voiceNotesData = [], // NEW: Accept existing voice notes data
  initialVoiceNotes = [], // NEW: Alternative prop name
  onDeleteVoiceNote, // NEW: Callback for deleting voice notes
  compact = true, // NEW: Compact mode for smaller UI
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [voiceNotes, setVoiceNotes] = useState([]);
  const [recordingTime, setRecordingTime] = useState(0);
  const [playingId, setPlayingId] = useState(null);
  const [permissionStatus, setPermissionStatus] = useState('unknown');
  const [isInitialized, setIsInitialized] = useState(false);

  // Use refs to prevent re-render issues
  const recordingTimerRef = useRef(null);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const soundRef = useRef(null);
  const isRecordingRef = useRef(false);
  const recordingTimeRef = useRef(0);
  const voiceNotesRef = useRef({});

  // Update refs when state changes
  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  useEffect(() => {
    recordingTimeRef.current = recordingTime;
  }, [recordingTime]);

  useEffect(() => {
    voiceNotesRef.current = voiceNotes;
  }, [voiceNotes]);

  // NEW: Initialize with existing voice notes data
  useEffect(() => {
    const key = `slot_${slotIndex}`;
    if (!voiceNotesData || voiceNotesData.length === 0) return;

    const alreadyInitialized = voiceNotesRef.current?.[key];
    if (!alreadyInitialized) {
      const transformedNotes = voiceNotesData.map((note, index) => ({
        id: note.id ? note.id.toString() : `existing_${Date.now()}_${index}`,
        path: note.file || note.path || note.uri,
        duration: note.duration || 0,
        timestamp: note.timestamp ? new Date(note.timestamp) : new Date(),
        name: note.name || note.title || `Voice Note ${index + 1}`,
        isExisting: true,
      }));

      voiceNotesRef.current = {
        ...voiceNotesRef.current,
        [key]: true,
      };
      setVoiceNotes(transformedNotes);
    }
  }, [voiceNotesData, slotIndex]);

  const initAudio = useCallback(() => {
    const options = {
      sampleRate: 16000,
      channels: 1,
      bitsPerSample: 16,
      audioSource: 6,
      wavFile: `voice_note_${Date.now()}.wav`,
    };
    AudioRecord.init(options);
  }, []);

  useEffect(() => {
    // Initialize AudioRecord
    initAudio();
    checkPermissionStatus();

    return () => {
      // Cleanup
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }

      try {
        AudioRecord.stop();
      } catch (error) {
        console.log('AudioRecord stop error:', error);
      }

      if (soundRef.current) {
        soundRef.current.release();
        soundRef.current = null;
      }
    };
  }, []);

  // Stable callback for voice notes change
  const handleVoiceNotesUpdate = useCallback(
    newVoiceNotes => {
      if (onVoiceNotesChange && typeof onVoiceNotesChange === 'function') {
        // Use setTimeout to prevent immediate state updates during render
        setTimeout(() => {
          onVoiceNotesChange(newVoiceNotes);
        }, 0);
      }
    },
    [onVoiceNotesChange],
  );

  // Update parent when voice notes change
  useEffect(() => {
    if (isInitialized) {
      handleVoiceNotesUpdate(voiceNotes);
    }
  }, [voiceNotes, handleVoiceNotesUpdate, isInitialized]);

  const checkPermissionStatus = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        );
        setPermissionStatus(granted ? 'granted' : 'denied');
      } catch (err) {
        console.warn('Error checking permission:', err);
        setPermissionStatus('unknown');
      }
    } else {
      setPermissionStatus('unknown');
    }
  };

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        const grants = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        ]);

        const audioGranted =
          grants[PermissionsAndroid.PERMISSIONS.RECORD_AUDIO] ===
          PermissionsAndroid.RESULTS.GRANTED;

        if (audioGranted) {
          setPermissionStatus('granted');
          initAudio();
          return true;
        } else {
          setPermissionStatus('denied');
          showPermissionDeniedAlert();
          return false;
        }
      } catch (err) {
        console.warn('Error requesting permissions:', err);
        setPermissionStatus('denied');
        return false;
      }
    }
    return true;
  };

  const showPermissionDeniedAlert = () => {
    Alert.alert(
      'Microphone Permission Required',
      'To record voice notes, please enable microphone permission in your device settings.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Open Settings',
          onPress: () => {
            if (Platform.OS === 'android') {
              Linking.openSettings();
            } else {
              Linking.openURL('app-settings:');
            }
          },
        },
      ],
    );
  };

  const startRecording = useCallback(async () => {
    // Prevent multiple simultaneous recordings
    if (isRecordingRef.current) {
      return;
    }

    // Check permission first
    if (permissionStatus !== 'granted') {
      const hasPermission = await requestPermissions();
      if (!hasPermission) {
        return;
      }
    }

    try {
      await AudioRecord.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start animations
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
      ).start();

      Animated.spring(scaleAnim, {
        toValue: 1.1,
        useNativeDriver: true,
      }).start();

      // Start timer
      recordingTimerRef.current = setInterval(() => {
        const newTime = recordingTimeRef.current + 1000;
        setRecordingTime(newTime);

        if (newTime >= maxRecordingTime) {
          stopRecording();
        }
      }, 1000);
    } catch (error) {
      console.error('Error starting recording:', error);
      setIsRecording(false);
      Alert.alert('Error', 'Could not start recording. Please try again.');
    }
  }, [maxRecordingTime, pulseAnim, scaleAnim, permissionStatus]);

  const stopRecording = useCallback(async () => {
    if (!isRecordingRef.current) return;

    try {
      const audioFile = await AudioRecord.stop();
      setIsRecording(false);

      // Stop animations
      pulseAnim.stopAnimation();
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }).start();

      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }

      const currentRecordingTime = recordingTimeRef.current;

      if (audioFile && currentRecordingTime > 1000) {
        const newVoiceNote = {
          id: Date.now().toString(),
          path: audioFile,
          duration: currentRecordingTime,
          timestamp: new Date(),
          name: `Voice Note ${voiceNotesRef.current.length + 1}`,
          isExisting: false,
        };

        setVoiceNotes(prevNotes => {
          const updatedNotes = [...prevNotes, newVoiceNote];
          onVoiceNotesChange?.(updatedNotes); // ✅ Call immediately
          return updatedNotes;
        });
      } else {
        AlertError(
          'Recording Too Short',
          'Please record for at least 1 second.',
        );
      }
    } catch (error) {
      console.error('Error stopping recording:', error);
      setIsRecording(false);
      AlertError('Error', 'Could not save recording. Please try again.');
    }
  }, [pulseAnim, scaleAnim, onVoiceNotesChange]);

  const playVoiceNote = useCallback(
    voiceNote => {
      try {
        if (playingId === voiceNote.id) {
          // Stop current playing
          if (soundRef.current) {
            soundRef.current.stop();
            soundRef.current.release();
            soundRef.current = null;
          }
          setPlayingId(null);
          return;
        }

        // Stop any currently playing audio
        if (soundRef.current) {
          soundRef.current.stop();
          soundRef.current.release();
        }

        // Handle different path formats for existing vs new recordings
        const audioPath = voiceNote.isExisting
          ? voiceNote.path // URL for existing files
          : voiceNote.path; // Local file path for new recordings

        soundRef.current = new Sound(audioPath, '', error => {
          if (error) {
            console.error('Error loading sound:', error);
            AlertError('Error', 'Could not play voice note');
            return;
          }

          setPlayingId(voiceNote.id);
          soundRef.current.play(success => {
            setPlayingId(null);
            if (soundRef.current) {
              soundRef.current.release();
              soundRef.current = null;
            }
          });
        });
      } catch (error) {
        console.error('Error playing voice note:', error);
        AlertError('Error', 'Could not play voice note');
      }
    },
    [playingId],
  );

  const deleteVoiceNote = useCallback(
    id => {
      Alert.alert(
        'Delete Voice Note',
        'Are you sure you want to delete this voice note?',
        [
          {text: 'Cancel', style: 'cancel'},
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => {
              const noteToDelete = voiceNotesRef.current.find(
                note => note.id === id,
              );

              if (noteToDelete && !noteToDelete.isExisting) {
                // Only delete local files for new recordings
                RNFS.unlink(noteToDelete.path).catch(err =>
                  console.log('Error deleting file:', err),
                );
              } else if (noteToDelete && noteToDelete.isExisting) {
                onDeleteVoiceNote?.(noteToDelete.id);
              }

              setVoiceNotes(prevNotes => {
                const updatedNotes = prevNotes.filter(note => note.id !== id);
                onVoiceNotesChange?.(updatedNotes);
                return updatedNotes;
              });

              if (playingId === id && soundRef.current) {
                soundRef.current.stop();
                soundRef.current.release();
                soundRef.current = null;
                setPlayingId(null);
              }
            },
          },
        ],
      );
    },
    [playingId],
  );

  const formatTime = useCallback(ms => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }, []);

  const renderVoiceNote = useCallback(
    ({item}) => {
      const isPlaying = playingId === item.id;

      return (
        <View
          style={[
            styles.voiceNoteCard,
            compact && styles.voiceNoteCardCompact,
          ]}>
          <TouchableOpacity
            style={[
              styles.playButton,
              compact && styles.playButtonCompact,
              isPlaying && styles.playButtonActive,
            ]}
            onPress={() => playVoiceNote(item)}
            hitSlop={{top: 6, bottom: 6, left: 6, right: 6}}>
            <Feather
              name={isPlaying ? 'pause' : 'play'}
              size={compact ? 14 : 16}
              color={isPlaying ? Colors.White : Colors.primary}
            />
          </TouchableOpacity>

          <View
            style={[
              styles.voiceNoteInfo,
              compact && styles.voiceNoteInfoCompact,
            ]}>
            <Text
              style={[
                styles.voiceNoteName,
                compact && styles.voiceNoteNameCompact,
              ]}
              numberOfLines={1}
              ellipsizeMode="tail">
              {item.name}
            </Text>
            <View
              style={[
                styles.voiceNoteDetails,
                compact && styles.voiceNoteDetailsCompact,
              ]}>
              <Text
                style={[
                  styles.voiceNoteTime,
                  compact && styles.voiceNoteTimeCompact,
                ]}>
                {formatTime(item.duration)}
              </Text>
              {/* {item.isExisting && (
                <Text style={styles.existingLabel}>Existing</Text>
              )} */}
            </View>
          </View>

          <TouchableOpacity
            style={[styles.deleteButton, compact && styles.deleteButtonCompact]}
            onPress={() => deleteVoiceNote(item.id)}
            hitSlop={{top: 6, bottom: 6, left: 6, right: 6}}>
            <Feather name="trash-2" size={compact ? 14 : 16} color="#FF5A5F" />
          </TouchableOpacity>
        </View>
      );
    },
    [playingId, playVoiceNote, deleteVoiceNote, formatTime, compact],
  );

  // Show permission status
  const renderPermissionStatus = () => {
    if (permissionStatus === 'denied') {
      return (
        <View style={styles.permissionDeniedContainer}>
          <Feather name="mic-off" size={24} color="#FF5A5F" />
          <Text style={styles.permissionDeniedText}>
            Microphone permission is required to record voice notes
          </Text>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={() => requestPermissions()}>
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return null;
  };

  return (
    <View style={styles.container}>
      {renderPermissionStatus()}

      {permissionStatus !== 'denied' && (
        <>
          {/* Recording Button */}
          <View
            style={[
              styles.recordingSection,
              compact && styles.recordingSectionCompact,
            ]}>
            <TouchableOpacity
              hitSlop={{top: 8, bottom: 8, left: 8, right: 8}} // keeps target comfy
              style={[
                styles.recordButton,
                compact && styles.recordButtonCompact,
                isRecording && styles.recordButtonActive,
              ]}
              onPressIn={startRecording}
              onPressOut={stopRecording}
              activeOpacity={0.8}>
              <Animated.View
                style={isRecording && {transform: [{scale: pulseAnim}]}}>
                <Feather
                  name={isRecording ? 'mic-off' : 'mic'}
                  size={compact ? 16 : 20} // smaller icon in compact
                  color={Colors.White}
                />
              </Animated.View>
            </TouchableOpacity>

            <Text
              style={[
                styles.recordingText,
                {marginLeft: scale(8)},
                compact && styles.recordingTextCompact,
              ]}>
              {isRecording
                ? formatTime(recordingTime)
                : 'Click / Hold to record'}
            </Text>
          </View>

          {/* Voice Notes List */}
          {voiceNotes.length > 0 && (
            <View
              style={[
                styles.voiceNotesSection,
                compact && styles.voiceNotesSectionCompact,
              ]}>
              <Text
                style={[
                  styles.voiceNotesTitle,
                  compact && styles.voiceNotesTitleCompact,
                ]}>
                Voice Notes ({voiceNotes.length})
              </Text>
              <FlatList
                data={voiceNotes}
                renderItem={renderVoiceNote}
                keyExtractor={item => item.id}
                scrollEnabled={false}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={compact && {paddingTop: scale(2)}}
                ItemSeparatorComponent={
                  compact
                    ? () => <View style={{height: scale(2)}} />
                    : undefined
                }
              />
            </View>
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: scale(16),
  },
  permissionDeniedContainer: {
    alignItems: 'center',
    padding: scale(20),
    backgroundColor: '#FFF5F5',
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: '#FFE5E5',
  },
  permissionDeniedText: {
    fontSize: scale.font(14),
    color: '#FF5A5F',
    textAlign: 'center',
    marginVertical: scale(8),
  },
  permissionButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: scale(16),
    paddingVertical: scale(8),
    borderRadius: scale(6),
    marginTop: scale(8),
  },
  permissionButtonText: {
    color: Colors.White,
    fontSize: scale.font(14),
    fontWeight: '600',
  },
  recordingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F3F3',
    paddingVertical: scale(6),
    paddingHorizontal: scale(12),
    borderRadius: scale(24),
    elevation: 1,
    minHeight: scale(44),
  },
  recordingSectionCompact: {
    paddingVertical: scale(4),
    paddingHorizontal: scale(10),
    minHeight: scale(36),
  },

  recordButtonContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseCircle: {
    position: 'absolute',
    width: scale(80),
    height: scale(80),
    borderRadius: scale(40),
    backgroundColor: Colors.primary,
    opacity: 0.3,
  },
  recordButton: {
    width: scale(42),
    height: scale(42),
    borderRadius: scale(21),
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  recordButtonCompact: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
  },

  recordingText: {
    fontSize: scale.font(13),
    color: Colors.Gray,
  },
  recordingTextCompact: {
    fontSize: scale.font(12),
  },

  recordButtonActive: {
    backgroundColor: '#FF5A5F',
  },
  recordButtonText: {
    marginTop: scale(8),
    fontSize: scale.font(14),
    fontWeight: '500',
    color: Colors.Gray,
  },
  recordingInfo: {
    alignItems: 'center',
    marginTop: scale(8),
  },
  recordingTime: {
    fontSize: scale.font(18),
    fontWeight: 'bold',
    color: '#FF5A5F',
    fontFamily: 'monospace',
  },
  recordingSubText: {
    fontSize: scale.font(12),
    color: Colors.Gray,
    marginTop: scale(2),
  },
  voiceNotesSection: {
    marginTop: scale(8),
  },
  voiceNotesSectionCompact: {
    marginTop: scale(6),
  },

  voiceNotesTitle: {
    fontSize: scale.font(14),
    fontWeight: '600',
    color: Colors.Black,
    marginBottom: scale(8),
  },
  voiceNotesTitleCompact: {
    fontSize: scale.font(12),
    marginBottom: scale(6),
  },

  voiceNoteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.White,
    borderRadius: scale(8),
    padding: scale(12),
    marginBottom: scale(8),
    borderWidth: 1,
    borderColor: '#E5E5E5',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  voiceNoteCardCompact: {
    paddingVertical: scale(8),
    paddingHorizontal: scale(10),
    marginBottom: scale(6),
    borderRadius: scale(6),
    elevation: 0,
    shadowOpacity: 0,
  },

  playButton: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: '#F0F8F0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  playButtonCompact: {
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
  },

  playButtonActive: {
    backgroundColor: Colors.primary,
  },
  voiceNoteInfo: {
    flex: 1,
    marginLeft: scale(12),
  },
  voiceNoteInfoCompact: {
    marginLeft: scale(8),
  },
  voiceNoteName: {
    fontSize: scale.font(14),
    fontWeight: '500',
    color: Colors.Black,
  },
  voiceNoteNameCompact: {
    fontSize: scale.font(12),
    fontWeight: '600',
  },

  voiceNoteDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: scale(2),
  },
  voiceNoteDetailsCompact: {
    marginTop: scale(1),
  },

  voiceNoteTime: {
    fontSize: scale.font(12),
    color: Colors.Gray,
    fontFamily: 'monospace',
  },
  voiceNoteTimeCompact: {
    fontSize: scale.font(11),
  },
  existingLabel: {
    fontSize: scale.font(10),
    color: '#0a7d3e',
    backgroundColor: '#e8f5ee',
    paddingHorizontal: scale(6),
    paddingVertical: scale(2),
    borderRadius: scale(4),
  },
  deleteButton: {
    padding: scale(8),
    marginLeft: scale(8),
  },
  deleteButtonCompact: {
    padding: scale(6),
    marginLeft: scale(6),
  },
});

export default VoiceNoteRecorder;
