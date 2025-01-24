import Colors from './Colors.js';
import React, { useContext } from 'react';

export const themes = {
  dark: {
    background: Colors.DarkLicorice,
    backgroundItem: Colors.DarkJungleGreen,
    text: Colors.White,
    placeholder: Colors.WhiteOpacity,
    activeBackgroundColor: Colors.TealBlue,
    activeTincolor: Colors.WhiteSmoke,
    inactiveBackgroundColor: Colors.Platinum,
    backgroundHeader: Colors.Dark,
    textCalender: Colors.White,
    lineColor: Colors.RaisinBlack,
    innearColor: Colors.InnearColor,
    userInfo: Colors.RaisinBlack,
    modalColor: Colors.Dark,
    searchBox: Colors.RaisinBlack,
  },
  light: {
    background: Colors.Snow,
    backgroundItem: Colors.White,
    text: Colors.DarkJungleGreen,
    placeholder: Colors.Isabelline,
    activeTincolor: Colors.RaisinBlack,
    inactiveBackgroundColor: Colors.DarkJungleGreen,
    activeBackgroundColor: Colors.TealBlue,
    backgroundHeader: Colors.White,
    textCalender: Colors.RaisinBlack,
    lineColor: Colors.Black34,
    innearColor: Colors.Platinum,
    userInfo: Colors.WhiteSmoke,
    searchBox: Colors.Isabelline,
    modalColor: Colors.White,
  },
};

export const ThemeContext = React.createContext({
  theme: themes.light,
  toggleTheme: () => {},
});

export const useTheme = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  return {
    theme,
    toggleTheme,
  };
};
