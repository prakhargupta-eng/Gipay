const messaging = () => ({
  getToken: () => Promise.resolve('mock-token'),
  onMessage: () => () => {},
  onNotificationOpenedApp: () => () => {},
  onTokenRefresh: () => () => {},
  setBackgroundMessageHandler: () => {},
  getInitialNotification: () => Promise.resolve(null),
});
export default messaging;
