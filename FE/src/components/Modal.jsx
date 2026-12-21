import { createPortal } from "react-dom";

// Rendered at the top of the dashboard, so it always covers the whole screen.
function Modal({ open, title, children, onClose }) {
  if (!open) return null;

  return createPortal(
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <section className="modal-card">
        <header className="modal-header">
          <h3>{title}</h3>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </header>
        <div>{children}</div>
      </section>
    </div>,
    document.querySelector(".dashboard-shell") || document.body,
  );
}

export default Modal;
