module.exports = {
  presets: ['module:metro-react-native-babel-preset'],
  plugins: [
    [
      '@babel/plugin-transform-class-properties',
      {
        loose: true,
      },
    ],
    [
      '@babel/plugin-transform-private-methods',
      {
        loose: true,
      },
    ],
    [
      '@babel/plugin-transform-private-property-in-object',
      {
        loose: true,
      },
    ],
    [
      'module-resolver',
      {
        root: ['./src'],
        alias: {
          '@style': './src/style',
          '@components': './src/components',
          '@container': './src/container',
          '@configs': './src/configs',
          '@context': './src/context',
          '@hooks': './src/hooks',
          '@navigation': './src/navigation',
          '@images': './src/images',
          '@store': './src/store',
          '@redux': './src/redux',
          '@utils': './src/utils',
          '@lib': './src/lib',
          '@services': './src/services',
        },
      },
    ],
    ['react-native-reanimated/plugin'],
  ],
};
