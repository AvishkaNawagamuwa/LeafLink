/* eslint-env jest */
jest.mock('@react-native-async-storage/async-storage', () => ({setItem: jest.fn(), getItem: jest.fn(async () => null), removeItem: jest.fn()}));
jest.mock('react-native-keychain', () => ({setGenericPassword: jest.fn(), getGenericPassword: jest.fn(async () => false), resetGenericPassword: jest.fn()}));
