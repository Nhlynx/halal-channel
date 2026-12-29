const AdminPageHeader = ({ eyebrow, title, description, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 mb-7 border-b border-[var(--admin-line)]">
    <div className="min-w-0">
      {eyebrow && <p className="admin-eyebrow mb-2">{eyebrow}</p>}
      <h2 className="admin-title">{title}</h2>
      {description && <p className="admin-muted mt-2 text-sm max-w-2xl">{description}</p>}
    </div>
    {actions && <div className="flex items-center gap-2.5 flex-shrink-0">{actions}</div>}
  </div>
);

export default AdminPageHeader;
