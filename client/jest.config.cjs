module.exports = {
  testEnvironment: 'jsdom',
  setupFiles: ['<rootDir>/jest/polyfills.js'],
  setupFilesAfterEnv: ['<rootDir>/jest/setup.js'],
  moduleNameMapper: {
    '\\.css$': 'identity-obj-proxy',
    '\\.(svg|webp|png|jpe?g)$': '<rootDir>/jest/archivo.js',
    '^(\\.{1,2}/)+config/api(\\.js)?$': '<rootDir>/jest/configApi.js',
  },
};
