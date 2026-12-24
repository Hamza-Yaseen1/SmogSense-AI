interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="glass-card rounded-3xl p-8 text-center">
      <h3 className="text-base font-semibold text-[#0f2942]">{title}</h3>
      <p className="mt-1 text-sm text-[#0f2942]/70">{description}</p>
    </div>
  );
}