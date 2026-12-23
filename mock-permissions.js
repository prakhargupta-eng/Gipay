export const RESULTS = {
  UNAVAILABLE: 'unavailable',
  DENIED: 'denied',
  LIMITED: 'limited',
  GRANTED: 'granted',
  BLOCKED: 'blocked',
};

export const PERMISSIONS = {
  ANDROID: {},
  IOS: {},
  WINDOWS: {}
};

export const check = () => Promise.resolve(RESULTS.GRANTED);
export const request = () => Promise.resolve(RESULTS.GRANTED);
export const checkNotifications = () => Promise.resolve({ status: RESULTS.GRANTED, settings: {} });
export const requestNotifications = () => Promise.resolve({ status: RESULTS.GRANTED, settings: {} });
export const checkMultiple = () => Promise.resolve({});
export const requestMultiple = () => Promise.resolve({});
export const openSettings = () => Promise.resolve();

export default {
  RESULTS,
  PERMISSIONS,
  check,
  request,
  checkNotifications,
  requestNotifications,
  checkMultiple,
  requestMultiple,
  openSettings
};
