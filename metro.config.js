const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  resolver: {
    extraNodeModules: {
      '@style': `${__dirname}/src/style`,
      '@components': `${__dirname}/src/components`,
      '@container': `${__dirname}/src/container`,
      '@configs': `${__dirname}/src/configs`,
      '@context': `${__dirname}/src/context`,
      '@hooks': `${__dirname}/src/hooks`,
      '@navigation': `${__dirname}/src/navigation`,
      '@images': `${__dirname}/src/images`,
      '@store': `${__dirname}/src/store`,
      '@redux': `${__dirname}/src/redux`,
      '@utils': `${__dirname}/src/utils`,
      '@lib': `${__dirname}/src/lib`,
      '@services': `${__dirname}/src/services`,
    },
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
