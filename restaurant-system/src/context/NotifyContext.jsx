import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const NotifyContext = createContext(null);

const TOAST_MS = 3500;

// Toast messages and a styled confirm dialog, replacing alert() and window.confirm()
export function NotifyProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const nextId = useRef(1);
  const confirmButton = useRef(null);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message, type = "info") => {
      const id = nextId.current++;
      setToasts((current) => [...current, { id, message, type }]);
      setTimeout(() => dismiss(id), TOAST_MS);
    },
    [dismiss]
  );

  // Resolves true if the user confirms, false if they cancel
  const confirm = useCallback(
    (message, { confirmLabel = "Confirm", danger = false } = {}) =>
      new Promise((resolve) => {
        setDialog({ message, confirmLabel, danger, resolve });
      }),
    []
  );

  function closeDialog(result) {
    dialog.resolve(result);
    setDialog(null);
  }

  useEffect(() => {
    if (!dialog) return;
    confirmButton.current?.focus();

    function onKey(event) {
      if (event.key === "Escape") {
        dialog.resolve(false);
        setDialog(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dialog]);

  return (
    <NotifyContext.Provider value={{ toast, confirm }}>
      {children}

      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`} role="status">
            <span>{t.message}</span>
            <button type="button" className="toast-close" aria-label="Dismiss" onClick={() => dismiss(t.id)}>
              ×
            </button>
          </div>
        ))}
      </div>

      {dialog && (
        <div className="dialog-backdrop" onClick={() => closeDialog(false)}>
          <div
            className="dialog"
            role="alertdialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <p>{dialog.message}</p>
            <div className="dialog-actions">
              <button type="button" className="btn-outline" onClick={() => closeDialog(false)}>
                Keep it
              </button>
              <button
                type="button"
                ref={confirmButton}
                className={dialog.danger ? "btn-danger-solid" : ""}
                onClick={() => closeDialog(true)}
              >
                {dialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </NotifyContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNotify() {
  return useContext(NotifyContext);
}
