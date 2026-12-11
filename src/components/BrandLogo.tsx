/** Original EGS artwork, consistently framed for full and compact placements. */
export default function BrandLogo({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  return (
    <span className={`brand-logo ${compact ? "brand-logo--compact" : ""} ${className}`}>
      <svg viewBox={compact ? "36 -24 112 112" : "38 0 108 60"} role="img" aria-label="Evren Global Solutions Pvt. Ltd.">
        <image href="/brand/egs-logo.png" width="180" height="60" />
      </svg>
      {!compact && <span aria-hidden="true">Evren Global Solutions Pvt. Ltd.</span>}
    </span>
  );
}
