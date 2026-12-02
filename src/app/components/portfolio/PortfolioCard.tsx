import { ReactNode } from "react";
import { Link } from "react-router";
import { Card, CardContent } from "../ui/card";
import logo from "../../../imports/iptm-logo-nobg.png";

interface PortfolioCardProps {
  to?: string;
  linkTabIndex?: number;
  imageUrl?: string | null;
  title: string;
  imageAlt?: string;
  ambientBlur?: boolean;
  badges?: ReactNode;
  description?: ReactNode;
  metadata?: ReactNode;
  children?: ReactNode;
}

export function PortfolioCard({
  to,
  linkTabIndex,
  imageUrl,
  title,
  imageAlt,
  ambientBlur = false,
  badges,
  description,
  metadata,
  children,
}: PortfolioCardProps) {
  return (
    <Card className={`group relative flex h-full flex-col overflow-hidden rounded-xl border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${to ? "cursor-pointer" : ""}`}>
      <div className="w-full bg-slate-100">
        {imageUrl?.trim() ? (
          ambientBlur ? (
            <div className="relative aspect-video w-full overflow-hidden bg-slate-200">
              <img
                src={imageUrl}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full scale-110 object-cover blur-xl"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-black/20"
              />
              <img
                src={imageUrl}
                alt={imageAlt || title}
                loading="lazy"
                decoding="async"
                className="relative z-10 h-full w-full object-contain"
              />
            </div>
          ) : (
            <img
              src={imageUrl}
              alt={imageAlt || title}
              loading="lazy"
              decoding="async"
              className="block h-auto w-full object-contain"
            />
          )
        ) : (
          <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden bg-[#2e3094]">
            <div className="absolute -right-10 -top-14 size-48 rounded-full border border-white/10" />
            <div className="absolute -right-3 -top-7 size-32 rounded-full border border-white/10" />
            <img
              src={logo}
              alt=""
              aria-hidden="true"
              className="relative max-h-20 max-w-[65%] object-contain"
            />
          </div>
        )}
      </div>

      <CardContent className="flex flex-1 flex-col p-5 sm:p-6">
        {badges && <div className="mb-3 flex flex-wrap gap-2">{badges}</div>}
        <h3 className="line-clamp-2 min-h-12 text-lg font-semibold leading-6 text-slate-950 transition-colors group-hover:text-brand-600">
          {title}
        </h3>
        {description && (
          <div className={`mt-2 text-sm text-slate-600 ${to ? "[&_a]:relative [&_a]:z-30" : ""}`}>
            {description}
          </div>
        )}
        {metadata && (
          <div className={`mt-4 space-y-2 text-sm text-slate-500 ${to ? "[&_a]:relative [&_a]:z-30" : ""}`}>
            {metadata}
          </div>
        )}
        {children && (
          <div
            className={`mt-auto flex flex-col gap-3 pt-5 ${
              to
                ? "pointer-events-none relative z-30 [&_a]:pointer-events-auto [&_button]:pointer-events-auto"
                : ""
            }`}
          >
            {children}
          </div>
        )}
      </CardContent>
      {to && (
        <Link
          to={to}
          tabIndex={linkTabIndex}
          aria-label={`View ${title}`}
          className="absolute inset-0 z-20 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500"
        />
      )}
    </Card>
  );
}