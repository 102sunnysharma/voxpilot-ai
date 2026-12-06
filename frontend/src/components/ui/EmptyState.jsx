export function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-[12px] border border-dashed border-border bg-surface p-8 text-center">
      <h3 className="text-base font-semibold text-text">{title}</h3>
      {description && <p className="mt-1.5 text-sm text-text-muted">{description}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  )
}
