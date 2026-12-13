module.exports = {
  preset: '@react-native/jest-preset',
  transformIgnorePatterns: [
    'node_modules/(?!(@react-native|react-native|@react-navigation|@reduxjs|immer|react-redux|react-native-vector-icons|@react-native-async-storage)/)',
  ],
  setupFiles: ['./jest.setup.js'],
};
