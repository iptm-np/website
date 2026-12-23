import { useEffect, useState } from 'react';

interface ClientLogoProps {
  name: string;
  logoUrl?: string;
}

export function ClientLogo({ name, logoUrl }: ClientLogoProps) {
  const [hasImageLoaded, setHasImageLoaded] = useState(false);
  const [hasImageError, setHasImageError] = useState(false);

  useEffect(() => {
    setHasImageLoaded(false);
    setHasImageError(false);

    const url = logoUrl?.trim();
    if (!url) return;

    const image = new Image();
    image.onload = () => setHasImageLoaded(true);
    image.onerror = () => setHasImageError(true);
    image.src = url;
  }, [logoUrl]);

  const showFallback = !logoUrl?.trim() || hasImageError || !hasImageLoaded;

  if (showFallback) {
    return (
      <div
        className="flex h-16 w-full items-center justify-center overflow-hidden bg-white"
        role="img"
        aria-label={`${name} logo`}
      >
        <span className="max-w-full px-2 text-center text-sm font-semibold leading-tight text-[#2e3094] break-words sm:text-base">
          {name}
        </span>
      </div>
    );
  }

  return (
    <div className="flex h-16 w-full items-center justify-center overflow-hidden bg-white">
      <img
        src={logoUrl}
        alt={name}
        className="max-h-16 max-w-full object-contain"
        onError={() => setHasImageError(true)}
      />
    </div>
  );
}
