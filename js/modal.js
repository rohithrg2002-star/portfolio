/**
 * Accessible Modal Controller
 * Handles Case Study dialog with focus trapping, ESC key listener, and focus restoration.
 */

let activeModal = null;
let previousActiveElement = null;
let transitionHook = null;

export function setModalTransitionHook(fn) {
  transitionHook = typeof fn === 'function' ? fn : null;
}

export function openModal(modalElement, triggerElement = null) {
  if (!modalElement) return;

  const performOpen = () => {
    previousActiveElement = triggerElement || document.activeElement;
    activeModal = modalElement;

    modalElement.classList.add('open');
    modalElement.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    const focusable = modalElement.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (focusable.length) {
      requestAnimationFrame(() => focusable[0].focus());
    }

    document.addEventListener('keydown', handleModalKeyDown);
  };

  if (transitionHook) {
    transitionHook('open', modalElement, triggerElement, performOpen);
  } else {
    performOpen();
  }
}

export function closeModal() {
  if (!activeModal) return;

  const modalElement = activeModal;
  const restoreTarget = previousActiveElement;

  const performClose = () => {
    modalElement.classList.remove('open');
    modalElement.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    document.removeEventListener('keydown', handleModalKeyDown);

    if (restoreTarget && typeof restoreTarget.focus === 'function') {
      restoreTarget.focus();
    }

    activeModal = null;
    previousActiveElement = null;
  };

  if (transitionHook) {
    transitionHook('close', modalElement, restoreTarget, performClose);
  } else {
    performClose();
  }
}

function handleModalKeyDown(e) {
  if (!activeModal) return;

  if (e.key === 'Escape') {
    closeModal();
    return;
  }

  if (e.key === 'Tab') {
    const focusable = activeModal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}

export function initModalListeners() {
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-backdrop')) {
      closeModal();
    }
    if (e.target.closest('[data-modal-close]')) {
      closeModal();
    }
  });
}
