/* Shared helpers for admin section panels */

/** Generic modal form wrapper */
export function AdminModal({ title, onClose, onSubmit, submitting, submitLabel = "Save", children }) {
  return (
    <div className="adm-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="adm-modal" role="dialog" aria-modal aria-labelledby="adm-modal-title">
        <div className="adm-modal__header">
          <h2 className="adm-modal__title" id="adm-modal-title">{title}</h2>
          <button className="adm-modal__close" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <form method="post" onSubmit={onSubmit}>
          <div className="adm-modal__body">{children}</div>
          <div className="adm-modal__footer">
            <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose} disabled={submitting}>Cancel</button>
            <button type="submit" className="adm-btn adm-btn--primary" disabled={submitting}>
              {submitting ? "Saving…" : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/** A single form field */
export function Field({ label, hint, children }) {
  return (
    <div className="adm-field">
      {label && <span className="adm-label">{label}</span>}
      {children}
      {hint && <span className="adm-hint">{hint}</span>}
    </div>
  );
}

/** Delete confirmation modal */
export function ConfirmDelete({ name, onConfirm, onCancel, deleting }) {
  return (
    <div className="adm-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div className="adm-modal" style={{ maxWidth: "26rem" }}>
        <div className="adm-modal__header">
          <h2 className="adm-modal__title">Delete?</h2>
          <button className="adm-modal__close" onClick={onCancel}>✕</button>
        </div>
        <div className="adm-modal__body">
          <p style={{ margin: 0, fontSize: "0.9rem", color: "#475569" }}>
            Are you sure you want to delete <strong>{name}</strong>? This cannot be undone.
          </p>
        </div>
        <div className="adm-modal__footer">
          <button className="adm-btn adm-btn--ghost" onClick={onCancel} disabled={deleting}>Cancel</button>
          <button className="adm-btn adm-btn--danger" onClick={onConfirm} disabled={deleting}>
            {deleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Section header row with title + add button */
export function SectionHeader({ title, count, onAdd, addLabel = "Add New" }) {
  return (
    <div className="adm-section__header">
      <h2 className="adm-section__title">
        {title}
        {count !== undefined && (
          <span className="adm-section__count"> ({count})</span>
        )}
      </h2>
      {onAdd && (
        <button className="adm-btn adm-btn--primary adm-btn--sm" onClick={onAdd}>
          + {addLabel}
        </button>
      )}
    </div>
  );
}

/** Alert banner */
export function Alert({ type = "error", children }) {
  return <div className={`adm-alert adm-alert--${type}`}>{children}</div>;
}

/** Status badge */
export function Badge({ color = "slate", children }) {
  return <span className={`adm-badge adm-badge--${color}`}>{children}</span>;
}

/** Table skeleton rows */
export function TableSkeleton({ cols = 4, rows = 4 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r}>
          {Array.from({ length: cols }).map((_, c) => (
            <td key={c}>
              <div className="adm-skeleton" style={{ height: "0.9rem", width: c === cols - 1 ? "4rem" : "80%" }} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

/** Format ISO date short */
export function fmtDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
