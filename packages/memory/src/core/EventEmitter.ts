// biome-ignore lint/suspicious/noExplicitAny: Preserve the Core callback signature for arbitrary event names and payloads.
type Listener = (...args: any[]) => void;

/**
 * Event Manager
 * For state notification of asynchronous processing
 */
export class EventEmitter {
  private events: Record<string, Array<Listener>> = {};

  /**
   * Register event listener
   * @param event Event name
   * @param listener Callback function
   */
  on(event: string, listener: Listener): void {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(listener);
  }

  /**
   * Register event listener that will only be executed once
   * @param event Event name
   * @param listener Callback function
   */
  once(event: string, listener: Listener): void {
    const onceWrapper = (...args: unknown[]) => {
      listener(...args);
      this.off(event, onceWrapper);
    };
    this.on(event, onceWrapper);
  }

  /**
   * Remove event listener
   * @param event Event name
   * @param listener Listener to remove (if omitted, all listeners will be removed)
   */
  off(event: string, listener?: Listener): void {
    if (!this.events[event]) {
      return;
    }

    if (!listener) {
      delete this.events[event];
      return;
    }

    this.events[event] = this.events[event].filter((l) => l !== listener);
  }

  /**
   * Emit event
   * @param event Event name
   * @param args Arguments to pass to the event
   */
  emit(event: string, ...args: unknown[]): void {
    if (!this.events[event]) {
      return;
    }

    for (const listener of this.events[event].slice()) {
      try {
        listener(...args);
      } catch (error) {
        console.error(`Error in event listener for "${event}":`, error);
      }
    }
  }

  /**
   * Clear all event listeners
   */
  removeAllListeners(): void {
    this.events = {};
  }
}
