interface WorkshopScooterLoaderProps {
  variant?: "card" | "lightCard" | "overlay";
  label?: string;
}

export function WorkshopScooterLoader({
  variant = "overlay",
  label = "Loading Santa’s workshop…",
}: WorkshopScooterLoaderProps) {
  const containerClass =
    variant === "overlay"
      ? "fixed inset-0 z-50 flex items-center justify-center p-6 bg-transparent pointer-events-none"
      : "w-full max-w-3xl mx-auto p-8 flex items-center justify-center min-h-[240px] bg-transparent";

  return (
    <div role="status" aria-live="polite" className={containerClass}>
      <img
        src="/assets/aistudio/santa_scooter_loader.webp"
        alt=""
        aria-hidden="true"
        width={360}
        height={314}
        loading="eager"
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-44 sm:w-56 h-auto object-contain select-none pointer-events-none drop-shadow-[0_12px_22px_rgba(0,0,0,0.35)]"
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}
