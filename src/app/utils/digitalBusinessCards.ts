import type { ContactInfo, TeamMember } from "../contexts/ContentContext";

export const EMPLOYEE_SOCIAL_KEYS = [
  "linkedin",
] as const;

export type EmployeeSocialKey = (typeof EMPLOYEE_SOCIAL_KEYS)[number];
export type EmployeeSocialLinks = Partial<Record<EmployeeSocialKey, string>>;

export interface DigitalBusinessCard {
  id: string;
  teamMemberId: string;
  slug: string;
  employeePhone?: string;
  employeeEmail?: string;
  employeeSocialLinks?: EmployeeSocialLinks;
  isPublished: boolean;
}

export function slugifyCardName(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function escapeVCardValue(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function foldVCardLine(line: string) {
  const chunks: string[] = [];
  let chunk = "";
  let byteLength = 0;
  const encoder = new TextEncoder();

  for (const character of line) {
    const characterBytes = encoder.encode(character).length;
    if (byteLength + characterBytes > 75) {
      chunks.push(chunk);
      chunk = ` ${character}`;
      byteLength = 1 + characterBytes;
    } else {
      chunk += character;
      byteLength += characterBytes;
    }
  }

  chunks.push(chunk);
  return chunks.join("\r\n");
}

export function createVCard(
  card: DigitalBusinessCard,
  teamMember: TeamMember,
  contactInfo: ContactInfo | null,
) {
  const nameParts = teamMember.name.trim().split(/\s+/);
  const givenName = nameParts.shift() || teamMember.name;
  const familyName = nameParts.join(" ");
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeVCardValue(teamMember.name.trim())}`,
    `N:${escapeVCardValue(familyName)};${escapeVCardValue(givenName)};;;`,
  ];

  const title = teamMember.position.trim();
  const companyName = contactInfo?.companyName?.trim();
  const employeePhone = card.employeePhone?.trim();
  const employeeEmail = card.employeeEmail?.trim();
  const address = contactInfo?.address?.trim();
  const website = contactInfo?.website?.trim();
  const imageUrl = teamMember.imageUrl?.trim();

  if (title) {
    lines.push(`TITLE:${escapeVCardValue(title)}`);
  }
  if (companyName) {
    lines.push(`ORG:${escapeVCardValue(companyName)}`);
  }
  if (employeePhone) {
    lines.push(`TEL;TYPE=CELL:${escapeVCardValue(employeePhone)}`);
  }
  if (employeeEmail) {
    lines.push(`EMAIL;TYPE=INTERNET,WORK:${escapeVCardValue(employeeEmail)}`);
  }
  if (address) {
    lines.push(`ADR;TYPE=WORK:;;${escapeVCardValue(address)};;;;`);
  }
  if (website) {
    lines.push(`URL:${escapeVCardValue(website)}`);
  }
  if (imageUrl) {
    lines.push(`PHOTO;VALUE=URI:${escapeVCardValue(imageUrl)}`);
  }

  const socials = [
    ...EMPLOYEE_SOCIAL_KEYS.map((key) => ({
      type: key,
      url: card.employeeSocialLinks?.[key],
    })),
    ...(["facebook", "instagram", "youtube", "tiktok", "x", "linkedin"] as const).map(
      (key) => ({ type: key, url: contactInfo?.[key] }),
    ),
  ];
  socials.forEach(({ type, url }) => {
    const trimmedUrl = url?.trim();
    if (trimmedUrl) {
      lines.push(`URL;TYPE=${type}:${escapeVCardValue(trimmedUrl)}`);
    }
  });

  lines.push("END:VCARD");
  return `${lines.map(foldVCardLine).join("\r\n")}\r\n`;
}

export function downloadVCard(
  card: DigitalBusinessCard,
  teamMember: TeamMember,
  contactInfo: ContactInfo | null,
) {
  const blob = new Blob(
    [createVCard(card, teamMember, contactInfo)],
    { type: "text/vcard;charset=utf-8" },
  );
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${slugifyCardName(teamMember.name) || card.slug}.vcf`;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
