import {CommonActions} from '@react-navigation/native';
import Routes from './Routes';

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
          routes: [{name, params}],
        }),
      );
    } else {
      navigator.navigate(name, params);
    }
  }
}

const mainTabRoutes = [Routes.AccountStack, Routes.PatientStack];

export function smartNavigate(routeName, params = {}) {
  if (!navigator) return;

  if (mainTabRoutes.includes(routeName)) {
    navigator.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: Routes.MainTab,
            state: {
              index: getTabIndex(routeName),
              routes: [
                {name: Routes.HomeStack},
                {name: Routes.PatientStack},
                {name: Routes.InventoryHome},
                {name: Routes.searchBottom},
                {name: Routes.AccountStack},
              ],
            },
          },
        ],
      }),
    );
  } else {
    navigator.navigate(routeName, params);
  }
}

// Helper to map routeName to tab index dynamically
function getTabIndex(routeName) {
  const tabs = [
    Routes.HomeStack,
    Routes.PatientStack,
    Routes.analysticDashboard,
    Routes.searchBottom,
    Routes.AccountStack,
  ];
  return tabs.indexOf(routeName);
}
