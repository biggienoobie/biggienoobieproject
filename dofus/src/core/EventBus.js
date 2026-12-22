export class EventBus {
  #listeners = new Map();

  on(eventName, callback) {
    if (!this.#listeners.has(eventName)) this.#listeners.set(eventName, new Set());
    this.#listeners.get(eventName).add(callback);
    return () => this.off(eventName, callback);
  }

  once(eventName, callback) {
    const unsubscribe = this.on(eventName, (payload) => {
      unsubscribe();
      callback(payload);
    });
    return unsubscribe;
  }

  off(eventName, callback) {
    this.#listeners.get(eventName)?.delete(callback);
  }

  emit(eventName, payload) {
    for (const callback of this.#listeners.get(eventName) ?? []) callback(payload);
  }

  clear() {
    this.#listeners.clear();
  }
}