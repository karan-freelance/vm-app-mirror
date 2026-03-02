import {useEffect, useRef} from 'react';
import {Alert, BackHandler} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {smartNavigate} from '@configs/NavigationService';

const DEFAULT_TITLE = 'Unsaved Changes';
const DEFAULT_MESSAGE =
  'You have unsaved changes. Do you want to discard them or save before leaving?';

export default function useUnsavedChangesGuard({
  isDirtyRef, // REQUIRED
  //   onSave, // async () => boolean | void
  enabled = true,
  title = DEFAULT_TITLE,
  message = DEFAULT_MESSAGE,
  targetRoute = null, // optional fixed route
}) {
  const navigation = useNavigation();
  const navigatingRef = useRef(false);
  const lastDirtyStateRef = useRef(null); // Track previous dirty state
  const wasClearedRef = useRef(false); // Track if was cleared in this lifecycle

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      navigatingRef.current = false;
      wasClearedRef.current = false;
      lastDirtyStateRef.current = null;
    });

    return unsubscribe;
  }, [navigation]);

  const clearDirty = () => {
    if (isDirtyRef && typeof isDirtyRef === 'object') {
      isDirtyRef.current = false;
      wasClearedRef.current = true;
    }
  };

  const navigateAway = action => {
    if (navigatingRef.current) return;
    navigatingRef.current = true;

    clearDirty();
    if (targetRoute) {
      smartNavigate(targetRoute);
      return true;
    }
    /*if (targetRoute) {
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.reset({
          index: 0,
          routes: [{name: targetRoute}],
        });
      }
    } else */ if (action) {
      action();
    } else {
      navigation.goBack();
    }
  };

  const showConfirm = action => {
    Alert.alert(
      title,
      message,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => {
            navigateAway(action);
          },
        },
        // {
        //   text: 'Save',
        //   onPress: async () => {
        //     if (!onSave) return;

        //     const ok = await onSave();

        //     // if save successful (or not explicitly false)
        //     if (ok !== false) {
        //       navigateAway(action);
        //     }
        //   },
        // },
      ],
      {cancelable: true},
    );
  };

  const isDirty = () => {
    const currentDirty = !!isDirtyRef?.current;

    // Auto-detect when dirty goes from true to false (cleared by component)
    if (lastDirtyStateRef.current === true && currentDirty === false) {
      wasClearedRef.current = true;
    }

    // Update last state
    lastDirtyStateRef.current = currentDirty;

    // If was cleared in this lifecycle, don't show popup
    if (wasClearedRef.current) return false;

    return currentDirty;
  };

  // ANDROID hardware back
  useEffect(() => {
    if (!enabled) return;

    const onBackPress = () => {
      if (!isDirty()) {
        if (targetRoute) {
          smartNavigate(targetRoute);
          return true;
        }
        return false;
      }

      showConfirm();
      return true;
    };

    BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () =>
      BackHandler.removeEventListener('hardwareBackPress', onBackPress);
  }, [enabled]);

  // HEADER / GESTURE back
  useEffect(() => {
    if (!enabled) return;

    const unsubscribe = navigation.addListener('beforeRemove', e => {
      // Check if already navigating or not dirty
      if (navigatingRef.current || !isDirty()) return;

      e.preventDefault();
      showConfirm(() => navigation.dispatch(e.data.action));
    });

    return unsubscribe;
  }, [enabled, navigation]);
}
