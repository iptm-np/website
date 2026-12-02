import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface PortfolioCardImagePreviewProps {
  image?: string | null;
  title: string;
}

export function PortfolioCardImagePreview({
  image,
  title,
}: PortfolioCardImagePreviewProps) {
  const [isOpen, setIsOpen] = useState(false);
  const imageSrc = typeof image === "string" ? image.trim() : "";

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === "Escape") setIsOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (!imageSrc) return null;

  return (
    <>
      <section className="py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="block w-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            aria-label="Expand portfolio card image"
          >
            <img
              src={imageSrc}
              alt={`${title} portfolio card`}
              className="mx-auto h-auto max-h-[70vh] max-w-full rounded-lg object-contain"
            />
          </button>
        </div>
      </section>

      {isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
            onClick={(clickEvent) => {
              if (clickEvent.target === clickEvent.currentTarget) {
                setIsOpen(false);
              }
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Portfolio card image preview"
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close image preview"
              className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="h-6 w-6" />
            </button>
            <img
              src={imageSrc}
              alt={`${title} portfolio card`}
              className="h-auto max-h-[calc(100vh-2rem)] max-w-[calc(100vw-2rem)] rounded-lg object-contain"
            />
          </div>,
          document.body,
        )}
    </>
  );
}
