interface WorkshopScooterLoaderProps {
  variant?: "card" | "lightCard" | "overlay";
  label?: string;
}

export function WorkshopScooterLoader({
  variant = "overlay",
  label = "Loading Santa’s workshop…",
}: WorkshopScooterLoaderProps) {
  const containerClass =
    variant === "card"
      ? "w-full max-w-3xl mx-auto rounded-[28px] bg-slate-950/90 p-8 flex items-center justify-center min-h-[240px]"
      : variant === "lightCard"
        ? "mx-auto w-full max-w-3xl rounded-3xl bg-white/90 p-8 flex items-center justify-center min-h-[240px]"
        : "fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-6";

  const imageShadowClass =
    variant === "lightCard"
      ? "drop-shadow-[0_10px_20px_rgba(15,23,42,0.18)]"
      : "drop-shadow-[0_14px_26px_rgba(0,0,0,0.45)]";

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
        className={`w-44 sm:w-56 h-auto object-contain select-none pointer-events-none ${imageShadowClass}`}
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}
