export const createMMKV = (config) => {
  const store = new Map();
  return {
    set: (k, v) => { store.set(k, v); try { localStorage.setItem(k, JSON.stringify(v)) } catch(e){} },
    getString: (k) => { 
        let v = store.get(k); 
        if(!v) {
             try { const stored = localStorage.getItem(k); v = stored ? JSON.parse(stored) : undefined; } catch(e){}
        }
        return typeof v === 'string' ? v : undefined;
    },
    getBoolean: (k) => { 
        let v = store.get(k); 
        if(!v) {
             try { const stored = localStorage.getItem(k); v = stored ? JSON.parse(stored) : undefined; } catch(e){}
        }
        return typeof v === 'boolean' ? v : undefined; 
    },
    getNumber: (k) => { 
        let v = store.get(k); 
        if(!v) {
             try { const stored = localStorage.getItem(k); v = stored ? JSON.parse(stored) : undefined; } catch(e){}
        }
        return typeof v === 'number' ? v : undefined; 
    },
    remove: (k) => { store.delete(k); try { localStorage.removeItem(k) } catch(e){} },
    contains: (k) => { try { return store.has(k) || localStorage.getItem(k) !== null } catch(e){ return false } },
    getAllKeys: () => Array.from(store.keys()),
    clearAll: () => { store.clear(); try { localStorage.clear() } catch(e){} },
    recrypt: () => {}
  }
};
export default { createMMKV };
