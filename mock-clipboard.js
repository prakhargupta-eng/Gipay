const Clipboard = {
  getString: async () => {
    try {
      return await navigator.clipboard.readText();
    } catch (e) {
      return '';
    }
  },
  setString: (text) => {
    try {
      navigator.clipboard.writeText(text);
    } catch (e) {}
  },
  hasString: async () => {
    try {
      const text = await navigator.clipboard.readText();
      return text.length > 0;
    } catch (e) {
      return false;
    }
  }
};

export const useClipboard = () => [
  '',
  Clipboard.setString
];

export default Clipboard;
