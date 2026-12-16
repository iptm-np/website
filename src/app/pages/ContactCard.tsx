import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, query, where } from "firebase/firestore";
import { useParams } from "react-router";
import {
  Building2,
  Facebook,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Youtube,
} from "lucide-react";
import { SiTiktok, SiX } from "react-icons/si";
import { toast } from "sonner";
import { db } from "../../firebase";
import { useContent, TeamMember } from "../contexts/ContentContext";
import {
  DigitalBusinessCard,
  EmployeeSocialKey,
  downloadVCard,
} from "../utils/digitalBusinessCards";
import { Button } from "../components/ui/button";

const employeeSocialIcons = {
  linkedin: Linkedin,
} satisfies Record<EmployeeSocialKey, React.ComponentType<{ className?: string }>>;

const companySocialIcons = {
  linkedin: Linkedin,
  facebook: Facebook,
  instagram: Instagram,
  youtube: Youtube,
  x: SiX,
  tiktok: SiTiktok,
};

const externalLink = (url: string) =>
  /^https?:\/\//i.test(url) ? url : `https://${url}`;

export function ContactCard() {
  const { slug = "" } = useParams<{ slug: string }>();
  const { contactInfo } = useContent();
  const [card, setCard] = useState<DigitalBusinessCard | null>(null);
  const [teamMember, setTeamMember] = useState<TeamMember | null>(null);
  const [loading, setLoading] = useState(true);
  const [teamMemberLoaded, setTeamMemberLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setCard(null);
    setTeamMember(null);
    setTeamMemberLoaded(false);
    setLoading(true);
    setLoadError(false);

    return onSnapshot(
      query(
        collection(db, "digitalBusinessCards"),
        where("slug", "==", slug),
        where("isPublished", "==", true),
      ),
      (snapshot) => {
        const publishedCard = snapshot.docs[0];
        if (!publishedCard) {
          setCard(null);
          setLoading(false);
          return;
        }

        setCard({
          id: publishedCard.id,
          ...(publishedCard.data() as Omit<DigitalBusinessCard, "id">),
        });
        setLoading(true);
        setTeamMemberLoaded(false);
      },
      (error) => {
        console.error("Could not load published digital business card:", error);
        setLoadError(true);
        setLoading(false);
      },
    );
  }, [slug]);

  useEffect(() => {
    if (!card) return;
    return onSnapshot(
      doc(db, "teamMembers", card.teamMemberId),
      (snapshot) => {
        setTeamMember(
          snapshot.exists()
            ? ({
                id: snapshot.id,
                ...(snapshot.data() as Omit<TeamMember, "id">),
              } as TeamMember)
            : null,
        );
        setTeamMemberLoaded(true);
        setLoading(false);
      },
      (error) => {
        console.error("Could not load team member for digital business card:", error);
        setLoadError(true);
        setTeamMemberLoaded(true);
        setLoading(false);
      },
    );
  }, [card]);

  const employeeSocialLinks = Object.entries(card?.employeeSocialLinks || {})
    .filter(([key, url]) => key === "linkedin" && Boolean(url?.trim()))
    .map(([key, url]) => ({
      key: key as EmployeeSocialKey,
      url: url as string,
      Icon: employeeSocialIcons[key as EmployeeSocialKey],
    }));

  const companySocialLinks = [
    { key: "facebook", url: contactInfo?.facebook },
    { key: "instagram", url: contactInfo?.instagram },
    { key: "youtube", url: contactInfo?.youtube },
    { key: "tiktok", url: contactInfo?.tiktok },
    { key: "x", url: contactInfo?.x },
    { key: "linkedin", url: contactInfo?.linkedin },
  ]
    .filter((item): item is { key: keyof typeof companySocialIcons; url: string } =>
      Boolean(item.url?.trim()),
    )
    .map(({ key, url }) => ({ key, url, Icon: companySocialIcons[key] }));

  const handleAddToContacts = () => {
    if (!card || !teamMember) return;
    try {
      downloadVCard(card, teamMember, contactInfo);
    } catch (error) {
      console.error("Could not generate digital business card contact:", error);
      toast.error("Could not download the contact file");
    }
  };

  if (loading) {
    return (
      <section className="flex min-h-[65vh] items-center justify-center px-4">
        <div className="text-center" role="status" aria-live="polite">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-700" />
          <p className="mt-4 text-sm text-gray-600">Loading contact card...</p>
        </div>
      </section>
    );
  }

  if (loadError || !card || !teamMember || !teamMemberLoaded) {
    return (
      <section className="flex min-h-[65vh] items-center justify-center px-4 py-12">
        <div className="max-w-md rounded-2xl border bg-white p-8 text-center shadow-sm">
          <Building2 className="mx-auto h-10 w-10 text-brand-700" />
          <h1 className="mt-4 text-xl font-semibold text-gray-900">
            {loadError ? "Card temporarily unavailable" : "Contact card unavailable"}
          </h1>
          <p className="mt-2 text-sm leading-6 text-gray-600">
            {loadError
              ? "We couldn't load this contact card right now. Please try again later."
              : "This contact card may have been removed or disabled. Please contact IPTM Nepal for current details."}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-gray-50 px-4 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex min-h-28 items-center justify-center border-b border-gray-100 bg-white px-6 py-5">
          {contactInfo?.logoUrl ? (
            <img
              src={contactInfo.logoUrl}
              alt={`${contactInfo.companyName || "Company"} logo`}
              className="max-h-16 max-w-[240px] object-contain"
            />
          ) : contactInfo?.companyName ? (
            <p className="text-xl font-bold text-brand-800">{contactInfo.companyName}</p>
          ) : (
            <p className="text-sm text-gray-500">Company information unavailable</p>
          )}
        </div>

        <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
          {teamMember.imageUrl && (
            <img
              src={teamMember.imageUrl}
              alt={teamMember.name}
              className="mx-auto h-32 w-32 rounded-full border-4 border-white object-cover shadow-md sm:h-36 sm:w-36"
            />
          )}
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            {teamMember.name}
          </h1>
          <p className="mt-1 text-base font-medium text-brand-700">
            {teamMember.position}
          </p>
          {contactInfo?.companyName && (
            <p className="mt-1 text-sm text-gray-500">{contactInfo.companyName}</p>
          )}

          <Button
            type="button"
            onClick={handleAddToContacts}
            className="mt-6 h-11 rounded-lg bg-brand-700 px-6 text-white hover:bg-brand-800"
          >
            <Phone className="mr-2 h-4 w-4" />
            Add to Contacts
          </Button>

          <div className="mt-8 grid gap-3 text-left sm:grid-cols-2">
            {card.employeePhone && (
              <a
                href={`tel:${card.employeePhone}`}
                className="flex min-w-0 items-center gap-3 rounded-lg border p-4 text-gray-700 transition-colors hover:border-brand-300 hover:bg-brand-50"
              >
                <Phone className="h-5 w-5 shrink-0 text-brand-700" />
                <span className="min-w-0">
                  <span className="block text-xs text-gray-500">Phone</span>
                  <span className="break-all font-medium">{card.employeePhone}</span>
                </span>
              </a>
            )}
            {card.employeeEmail && (
              <a
                href={`mailto:${card.employeeEmail}`}
                className="flex min-w-0 items-center gap-3 rounded-lg border p-4 text-gray-700 transition-colors hover:border-brand-300 hover:bg-brand-50"
              >
                <Mail className="h-5 w-5 shrink-0 text-brand-700" />
                <span className="min-w-0">
                  <span className="block text-xs text-gray-500">Email</span>
                  <span className="break-all font-medium">{card.employeeEmail}</span>
                </span>
              </a>
            )}
            {contactInfo?.address && (
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(contactInfo.address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 items-center gap-3 rounded-lg border p-4 text-gray-700 transition-colors hover:border-brand-300 hover:bg-brand-50"
              >
                <MapPin className="h-5 w-5 shrink-0 text-brand-700" />
                <span className="min-w-0">
                  <span className="block text-xs text-gray-500">Office Address</span>
                  <span className="font-medium">{contactInfo.address}</span>
                </span>
              </a>
            )}
            {contactInfo?.email && (
              <a
                href={`mailto:${contactInfo.email}`}
                className="flex min-w-0 items-center gap-3 rounded-lg border p-4 text-gray-700 transition-colors hover:border-brand-300 hover:bg-brand-50"
              >
                <Mail className="h-5 w-5 shrink-0 text-brand-700" />
                <span className="min-w-0">
                  <span className="block text-xs text-gray-500">Company Email</span>
                  <span className="break-all font-medium">{contactInfo.email}</span>
                </span>
              </a>
            )}
            {contactInfo?.website && (
              <a
                href={externalLink(contactInfo.website)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 items-center gap-3 rounded-lg border p-4 text-gray-700 transition-colors hover:border-brand-300 hover:bg-brand-50"
              >
                <Globe className="h-5 w-5 shrink-0 text-brand-700" />
                <span className="min-w-0">
                  <span className="block text-xs text-gray-500">Company Website</span>
                  <span className="break-all font-medium">{contactInfo.website}</span>
                </span>
              </a>
            )}
          </div>

          {employeeSocialLinks.length > 0 && (
            <div className="mt-8">
              <h2 className="text-sm font-semibold text-gray-800">Employee Social Media</h2>
              <div className="mt-3 flex flex-wrap justify-center gap-3">
                {employeeSocialLinks.map(({ key, url, Icon }) => (
                  <a
                    key={key}
                    href={externalLink(url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Employee ${key}`}
                    title={`Employee ${key}`}
                    className="rounded-full border p-3 text-brand-700 transition-colors hover:bg-brand-50"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {companySocialLinks.length > 0 && (
            <div className="mt-8 border-t pt-6">
              <h2 className="text-sm font-semibold text-gray-800">Company Social Media</h2>
              <div className="mt-3 flex flex-wrap justify-center gap-3">
                {companySocialLinks.map(({ key, url, Icon }) => (
                  <a
                    key={key}
                    href={externalLink(url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Company ${key}`}
                    title={`Company ${key}`}
                    className="rounded-full border p-3 text-brand-700 transition-colors hover:bg-brand-50"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
