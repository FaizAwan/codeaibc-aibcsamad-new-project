// Thin wrapper around localStorage so the rest of the app never touches the raw API.
const Storage = (() => {
  const PREFIX = 'novapay:';
  return {
    get(key, fallback = null) {
      try {
        const raw = localStorage.getItem(PREFIX + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    },
    remove(key) {
      localStorage.removeItem(PREFIX + key);
    }
  };
})();