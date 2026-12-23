export const setGenericPassword = (username, password, options) => Promise.resolve(true);
export const getGenericPassword = (options) => Promise.resolve(false);
export const resetGenericPassword = (options) => Promise.resolve(true);
export default { setGenericPassword, getGenericPassword, resetGenericPassword };
