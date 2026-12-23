import { Link } from "react-router";
import { Card, CardContent } from "../ui/card";
import logo from "../../../imports/iptm-logo-nobg.png";
import {
  CalendarDays,
  CalendarCheck2,
  Layers3,
  MapPin,
  Monitor,
} from "lucide-react";
import { formatBSDate } from "../../../utils/nepaliDate";

interface PortfolioCardProps {
  to?: string;
  linkTabIndex?: number;
  imageUrl?: string | null;
  title: string;
  imageAlt?: string;
  description?: string | null;
  location?: string | null;
  platform?: string | null;
  sector?: string | null;
  fiscalYear?: string | null;
  startDate?: string | null;
  endDate?: string | null;
}

function truncateWords(value: string | null | undefined, limit = 100) {
  if (!value) return "";

  const text = value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
  const words = text.split(/\s+/);

  return words.length > limit
    ? `${words.slice(0, limit).join(" ")}…`
    : text;
}

function formatDateRange(startDate?: string | null, endDate?: string | null) {
  const start = startDate?.trim();
  const end = endDate?.trim();

  if (!start && !end) return "";
  if (start && end) {
    const formattedStart = formatBSDate(start);
    const formattedEnd = formatBSDate(end);
    return formattedStart === formattedEnd
      ? formattedStart
      : `${formattedStart} - ${formattedEnd}`;
  }

  return formatBSDate(start || end || "");
}

export function PortfolioCard({
  to,
  linkTabIndex,
  imageUrl,
  title,
  imageAlt,
  description,
  location,
  platform,
  sector,
  fiscalYear,
  startDate,
  endDate,
}: PortfolioCardProps) {
  const shortDescription = truncateWords(description);
  const locationText = location?.trim();
  const platformText = platform?.trim();
  const sectorText = sector?.trim();
  const fiscalYearText = fiscalYear?.trim();
  const dateText = formatDateRange(startDate, endDate);

  return (
    <Card className={`group relative flex h-full flex-col overflow-hidden rounded-xl border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${to ? "cursor-pointer" : ""}`}>
      {imageUrl?.trim() ? (
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-none bg-slate-100">
          <img
            src={imageUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="absolute inset-[-12%] h-[124%] w-[124%] max-w-none object-cover blur-2xl scale-105"
          />
          <div className="absolute inset-0 bg-black/10" aria-hidden="true" />
          <img
            src={imageUrl}
            alt={imageAlt || title}
            loading="lazy"
            decoding="async"
            className="relative z-10 block h-full w-full object-contain"
          />
        </div>
      ) : (
          <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-none bg-[#2e3094]">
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

      <CardContent className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="line-clamp-2 min-h-12 text-lg font-semibold leading-6 text-slate-950">
          {title}
        </h3>
        {shortDescription && (
          <p className="mt-2 line-clamp-4 text-sm leading-5 text-slate-600">
            {shortDescription}
          </p>
        )}
        {(locationText || platformText || sectorText || fiscalYearText || dateText) && (
          <div className="mt-4 space-y-2.5 text-sm text-slate-600">
            {(locationText || platformText) && (
              <p className="flex items-start gap-2">
                {platformText ? (
                  <Monitor className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                ) : (
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                )}
                <span>{platformText || locationText}</span>
              </p>
            )}
            {sectorText && (
              <p className="flex items-start gap-2">
                <Layers3 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span>{sectorText}</span>
              </p>
            )}
            {fiscalYearText && (
              <p className="flex items-start gap-2">
                <CalendarCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span>Fiscal Year: {fiscalYearText}</span>
              </p>
            )}
            {dateText && (
              <p className="flex items-start gap-2">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span>{dateText}</span>
              </p>
            )}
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