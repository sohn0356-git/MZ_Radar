"use client";

import { useMemo, useState } from "react";

export function SafeImage({
  src,
  alt,
  label,
  className,
  fallbackSrc,
  loading = "lazy"
}: {
  src?: string | null;
  alt?: string;
  label: string;
  className?: string;
  fallbackSrc?: string;
  loading?: "eager" | "lazy";
}) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const usableSrc = src?.trim() && src !== failedSrc ? src : fallbackSrc;
  const initials = useMemo(() => buildInitials(label), [label]);

  if (!usableSrc) {
    return (
      <div className={`safe-art ${className || ""}`} aria-label={alt || label}>
        <span>{initials}</span>
      </div>
    );
  }

  return (
    <img
      className={className}
      src={usableSrc}
      alt={alt || ""}
      loading={loading}
      onError={usableSrc === fallbackSrc ? undefined : () => setFailedSrc(usableSrc)}
    />
  );
}

function buildInitials(label: string) {
  const compact = label.replace(/\s+/g, "");
  return compact.slice(0, Math.min(4, compact.length || 1));
}
