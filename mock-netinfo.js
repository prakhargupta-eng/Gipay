export const fetch = () => Promise.resolve({ isConnected: true, isInternetReachable: true, type: 'wifi' });
export const addEventListener = () => () => {};
export const useNetInfo = () => ({ isConnected: true, isInternetReachable: true, type: 'wifi' });
export default { fetch, addEventListener, useNetInfo };
