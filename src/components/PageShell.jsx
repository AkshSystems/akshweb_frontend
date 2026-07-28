/**
 * Standard page wrapper: title, optional subtitle, children.
 */
export function PageShell({ title, subtitle, children }) {
  return (
    <div className="page">
      <header className="page-header">
        <h1 className="page-title">{title}</h1>
        {subtitle ? <p className="page-subtitle">{subtitle}</p> : null}
      </header>
      <div className="page-body">{children}</div>
    </div>
  );
}
