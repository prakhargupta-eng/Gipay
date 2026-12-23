import { devDebugger } from '@utils/devDebugger';

export interface ToastOptions {
  type: 'success' | 'error' | 'info' | 'notification';
  text1?: string;
  text2?: string;
  duration?: number;
}

export class Toast {
  private static rootInstance: any = null;
  private static modalInstances: any[] = [];

  /**
   * Register the root Toast instance from App.tsx.
   * If a transient null is passed during re-render, we don't wipe out the existing rootInstance.
   */
  static setInstance(instance: any) {
    if (instance) {
      this.rootInstance = instance;
    }
  }

  /**
   * Push a modal Toast instance when a Modal is open.
   */
  static pushInstance(instance: any) {
    if (instance && !this.modalInstances.includes(instance)) {
      this.modalInstances.push(instance);
    }
  }

  /**
   * Pop a modal Toast instance when a Modal is closed or unmounted.
   */
  static popInstance(instance?: any) {
    if (instance) {
      this.modalInstances = this.modalInstances.filter(inst => inst !== instance);
    } else {
      this.modalInstances.pop();
    }
  }

  /**
   * Show a toast message.
   * Dispatches to:
   * 1. The active modal instance (if one is open).
   * 2. The root instance (so that if the modal is hidden or dismissed, the toast is never lost).
   */
  static show(options: ToastOptions) {
    let delivered = false;

    // Prune any invalid modal instances from the end of the stack
    while (this.modalInstances.length > 0) {
      const topModal = this.modalInstances[this.modalInstances.length - 1];
      if (topModal && typeof topModal.show === 'function') {
        try {
          topModal.show(options);
          delivered = true;
          break;
        } catch (e) {
          devDebugger.warn('Failed to dispatch toast to modal:', e);
          this.modalInstances.pop();
        }
      } else {
        this.modalInstances.pop();
      }
    }

    // Always dispatch to the root instance as well so toasts never get swallowed
    if (this.rootInstance && typeof this.rootInstance.show === 'function') {
      try {
        this.rootInstance.show(options);
        delivered = true;
      } catch (e) {
        devDebugger.warn('Failed to dispatch toast to root instance:', e);
      }
    }

    if (!delivered) {
      devDebugger.warn('Toast: No active instance available to show toast:', options);
    }
  }

  static showSuccess(message: string) {
    this.show({ type: 'success', text1: message });
  }

  static showError(message: string) {
    this.show({ type: 'error', text1: message });
  }

  static showInfo(message: string) {
    this.show({ type: 'info', text1: message });
  }
}
