export const AndroidImportance = { HIGH: 4, DEFAULT: 3, LOW: 2, MIN: 1, NONE: 0 };
export const AndroidStyle = { BIGPICTURE: 0, BIGTEXT: 1, INBOX: 2, MESSAGING: 3 };
export const EventType = { PRESS: 1, DISMISSED: 2, DELIVERED: 3 };

export default {
  getInitialNotification: () => Promise.resolve(null),
  createChannel: () => Promise.resolve('default'),
  displayNotification: () => Promise.resolve(),
  onForegroundEvent: () => () => {},
  onBackgroundEvent: () => () => {},
  setBadgeCount: () => Promise.resolve(),
};
