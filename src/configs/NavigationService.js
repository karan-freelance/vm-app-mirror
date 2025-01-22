import { CommonActions } from '@react-navigation/native';

let navigator;

export function setNavigator(ref) {
  navigator = ref;
}

export function navigate(name, params = {}, resetStack = false) {
  if (navigator) {
    if (resetStack) {
      navigator.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name, params }],
        }),
      );
    } else {
      navigator.navigate(name, params);
    }
  }
}
