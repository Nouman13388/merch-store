import { useEffect, useId, useRef } from "react";
import { Icon } from "./Icon";

export function Dialog({
  open,
  onClose,
  title,
  eyebrow,
  fallbackFocusSelector,
  children,
  className = "",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  fallbackFocusSelector?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const previous = document.activeElement as HTMLElement | null;
    dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (previous && previous !== document.body && previous.isConnected) {
        previous.focus();
      } else if (fallbackFocusSelector) {
        document.querySelector<HTMLElement>(fallbackFocusSelector)?.focus();
      }
    };
  }, [open, fallbackFocusSelector]);
  return (
    <dialog
      ref={ref}
      className={`dialog ${className}`}
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault();
        closeRef.current();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeRef.current();
      }}
    >
      <div className="dialog-content">
        <div className="dialog-header">
          <div>
            {eyebrow && <p className="eyebrow muted">{eyebrow}</p>}
            <h2 id={id}>{title}</h2>
          </div>
          <button
            className="icon-button"
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>
        {open && children}
      </div>
    </dialog>
  );
}
