import { useEffect } from "react";
import Confetti from "./Confetti";

/* Centred pop-up used for confirmations (logout, delete, collect reward ...). */
export default function ConfirmDialog({
  open,
  icon: Icon,
  tone = "primary", // primary | danger | ok
  title,
  text,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  hideCancel = false,
  confetti = false,
  onConfirm,
  onCancel,
  children,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && onCancel) onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="modal-overlay" onMouseDown={onCancel}>
      <div className="modal-card dialog" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
        {confetti && <Confetti />}
        {Icon && (
          <div className={`modal-ico ${tone}`}>
            <Icon size={32} />
          </div>
        )}
        <h3>{title}</h3>
        {text && <p>{text}</p>}
        {children}
        <div className="modal-actions">
          {!hideCancel && (
            <button type="button" className="btn btn-outline" onClick={onCancel}>
              {cancelLabel}
            </button>
          )}
          <button type="button" className={`btn ${tone === "danger" ? "btn-danger" : "btn-primary"}`} onClick={onConfirm} autoFocus>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
