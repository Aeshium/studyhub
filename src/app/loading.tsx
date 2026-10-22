export default function Loading() {
  return (
    <div className="grid min-h-[50svh] place-items-center px-4" role="status" aria-live="polite">
      <p className="font-mono text-xs font-bold tracking-[0.12em] text-[var(--dash-muted,#526b91)]">
        ĐANG TẢI NỘI DUNG
      </p>
    </div>
  );
}
