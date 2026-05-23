import {Dimensions, PixelRatio} from 'react-native';
import {Constants} from '@configs';

export const widthDesign = 375;
export const heightDesign = 812;

// Base scale function
const scale = (size, accordingHeight = false) => {
  if (accordingHeight) {
    return (size * Constants.height) / heightDesign;
  }
  return (size * Constants.width) / widthDesign;
};

// Add font scaling as a method to scale()
scale.font = size => {
  const fontScale = PixelRatio.getFontScale();
  const scaleFactor = Constants.width / widthDesign;
  return (size * scaleFactor) / fontScale;
};

export default scale;
