import { useEffect, useMemo, useState } from "react";
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import QRCode from "qrcode";
import {
  Copy,
  Download,
  Edit,
  ExternalLink,
  Eye,
  LoaderCircle,
  Plus,
  QrCode,
  Search,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { db } from "../../../firebase";
import { useContent, TeamMember } from "../../contexts/ContentContext";
import {
  DigitalBusinessCard,
  EMPLOYEE_SOCIAL_KEYS,
  EmployeeSocialKey,
  EmployeeSocialLinks,
  downloadVCard,
  isValidHttpUrl,
  slugifyCardName,
} from "../../utils/digitalBusinessCards";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

interface CardForm {
  teamMemberId: string;
  employeePhone: string;
  employeeEmail: string;
  employeeSocialLinks: EmployeeSocialLinks;
}

const emptyForm: CardForm = {
  teamMemberId: "",
  employeePhone: "",
  employeeEmail: "",
  employeeSocialLinks: {},
};

const socialLabels: Record<EmployeeSocialKey, string> = {
  linkedin: "Employee LinkedIn Profile (optional)",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[0-9\s().-]{7,20}$/;

export function DigitalBusinessCardsSection() {
  const { teamMembers, contactInfo } = useContent();
  const [cards, setCards] = useState<DigitalBusinessCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<CardForm>(emptyForm);
  const [editingCard, setEditingCard] = useState<DigitalBusinessCard | null>(null);
  const [teamSearch, setTeamSearch] = useState("");
  const [teamPickerOpen, setTeamPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DigitalBusinessCard | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [preview, setPreview] = useState<{ card: DigitalBusinessCard; member: TeamMember } | null>(null);
  const [qrTarget, setQrTarget] = useState<DigitalBusinessCard | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrLoading, setQrLoading] = useState(false);

  useEffect(() => {
    return onSnapshot(
      collection(db, "digitalBusinessCards"),
      (snapshot) => {
        setCards(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...(item.data() as Omit<DigitalBusinessCard, "id">),
          })),
        );
        setLoadError("");
        setLoading(false);
      },
      (error) => {
        console.error("Error loading digital business cards:", error);
        setLoadError("Digital business cards could not be loaded.");
        setLoading(false);
      },
    );
  }, []);

  const selectedMember = teamMembers.find((member) => member.id === form.teamMemberId);
  const filteredMembers = useMemo(() => {
    const search = teamSearch.trim().toLowerCase();
    return teamMembers.filter((member) => {
      const alreadyHasCard = cards.some(
        (card) => card.teamMemberId === member.id && card.id !== editingCard?.id,
      );
      const matchesSearch =
        !search ||
        `${member.name} ${member.position}`.toLowerCase().includes(search);
      return !alreadyHasCard && matchesSearch;
    });
  }, [cards, editingCard?.id, teamMembers, teamSearch]);

  const publicUrl = (card: DigitalBusinessCard) =>
    `${window.location.origin}/contact-card/${encodeURIComponent(card.slug)}`;

  const openCreateForm = () => {
    setEditingCard(null);
    setForm(emptyForm);
    setTeamSearch("");
    setFormOpen(true);
  };

  const openEditForm = (card: DigitalBusinessCard) => {
    setEditingCard(card);
    setForm({
      teamMemberId: card.teamMemberId,
      employeePhone: card.employeePhone || "",
      employeeEmail: card.employeeEmail || "",
      employeeSocialLinks: card.employeeSocialLinks?.linkedin
        ? { linkedin: card.employeeSocialLinks.linkedin }
        : {},
    });
    const member = teamMembers.find((item) => item.id === card.teamMemberId);
    setTeamSearch(member ? `${member.name} — ${member.position}` : "");
    setFormOpen(true);
  };

  const validateForm = () => {
    if (!selectedMember) {
      toast.error("Select an existing team member");
      return false;
    }
    if (form.employeeEmail.trim() && !emailPattern.test(form.employeeEmail.trim())) {
      toast.error("Enter a valid employee email address");
      return false;
    }
    if (form.employeePhone.trim() && !phonePattern.test(form.employeePhone.trim())) {
      toast.error("Enter a valid employee phone number");
      return false;
    }
    const invalidSocialLink = Object.entries(form.employeeSocialLinks).find(
      ([, url]) => Boolean(url?.trim()) && !isValidHttpUrl(url!.trim()),
    );
    if (invalidSocialLink) {
      toast.error(`Enter a valid ${socialLabels[invalidSocialLink[0] as EmployeeSocialKey]} URL`);
      return false;
    }
    return true;
  };

  const generateSlug = (member: TeamMember) => {
    const base = slugifyCardName(member.slug || member.name) || "team-member";
    let slug = base;
    let suffix = 2;
    while (cards.some((card) => card.slug === slug)) {
      slug = `${base}-${suffix}`;
      suffix += 1;
    }
    return slug;
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validateForm() || !selectedMember) return;

    setSaving(true);
    try {
      const cardRef = doc(db, "digitalBusinessCards", selectedMember.id);
      const socialLinks = Object.fromEntries(
        Object.entries(form.employeeSocialLinks)
          .map(([key, url]) => [key, url?.trim()])
          .filter(([, url]) => Boolean(url)),
      ) as EmployeeSocialLinks;
      const payload = {
        teamMemberId: selectedMember.id,
        slug: editingCard?.slug || generateSlug(selectedMember),
        isPublished: editingCard?.isPublished || false,
        updatedAt: serverTimestamp(),
        employeePhone: form.employeePhone.trim() || deleteField(),
        employeeEmail: form.employeeEmail.trim() || deleteField(),
        employeeSocialLinks: Object.keys(socialLinks).length
          ? socialLinks
          : deleteField(),
      };

      await runTransaction(db, async (transaction) => {
        const existing = await transaction.get(cardRef);
        if (existing.exists() && !editingCard) {
          throw new Error("A digital business card already exists for this team member.");
        }
        transaction.set(
          cardRef,
          {
            ...payload,
            createdAt: existing.exists()
              ? existing.data().createdAt
              : serverTimestamp(),
          },
          { merge: true },
        );
      });

      toast.success(editingCard ? "Digital business card updated" : "Digital business card created");
      setFormOpen(false);
      setEditingCard(null);
      setForm(emptyForm);
    } catch (error) {
      console.error("Error saving digital business card:", error);
      toast.error(error instanceof Error ? error.message : "Could not save digital business card");
    } finally {
      setSaving(false);
    }
  };

  const handlePublishToggle = async (card: DigitalBusinessCard) => {
    if (!teamMembers.some((member) => member.id === card.teamMemberId)) {
      toast.error("This card's team member no longer exists. Delete the card or restore the team member first.");
      return;
    }
    try {
      await updateDoc(doc(db, "digitalBusinessCards", card.id), {
        isPublished: !card.isPublished,
        updatedAt: serverTimestamp(),
      });
      toast.success(card.isPublished ? "Digital business card disabled" : "Digital business card published");
    } catch (error) {
      console.error("Error updating digital business card status:", error);
      toast.error("Could not update digital business card status");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDoc(doc(db, "digitalBusinessCards", deleteTarget.id));
      toast.success("Digital business card deleted");
      setDeleteTarget(null);
    } catch (error) {
      console.error("Error deleting digital business card:", error);
      toast.error("Could not delete digital business card");
    } finally {
      setDeleting(false);
    }
  };

  const copyUrl = async (card: DigitalBusinessCard) => {
    try {
      await navigator.clipboard.writeText(publicUrl(card));
      toast.success("Public card URL copied");
    } catch (error) {
      console.error("Could not copy digital business card URL:", error);
      toast.error("Could not copy the card URL");
    }
  };

  const openQrDialog = async (card: DigitalBusinessCard) => {
    setQrTarget(card);
    setQrDataUrl("");
    setQrLoading(true);
    try {
      const dataUrl = await QRCode.toDataURL(publicUrl(card), {
        errorCorrectionLevel: "H",
        margin: 2,
        width: 512,
      });
      setQrDataUrl(dataUrl);
    } catch (error) {
      console.error("Could not generate QR code:", error);
      toast.error("Could not generate the QR code");
    } finally {
      setQrLoading(false);
    }
  };

  const downloadQr = () => {
    if (!qrDataUrl || !qrTarget) return;
    const anchor = document.createElement("a");
    anchor.href = qrDataUrl;
    anchor.download = `${qrTarget.slug}-qr.png`;
    anchor.click();
  };

  const downloadCardVCard = async (card: DigitalBusinessCard) => {
    try {
      const memberSnapshot = await getDoc(doc(db, "teamMembers", card.teamMemberId));
      if (!memberSnapshot.exists()) {
        toast.error("The team member for this card no longer exists");
        return;
      }
      const member = {
        id: memberSnapshot.id,
        ...(memberSnapshot.data() as Omit<TeamMember, "id">),
      };
      downloadVCard(card, member, contactInfo);
      toast.success("Contact file downloaded");
    } catch (error) {
      console.error("Could not download digital business card contact:", error);
      toast.error("Could not download the contact file");
    }
  };

  const showPreview = async (card: DigitalBusinessCard) => {
    try {
      const snapshot = await getDoc(doc(db, "teamMembers", card.teamMemberId));
      if (!snapshot.exists()) {
        toast.error("The team member for this card no longer exists");
        return;
      }
      setPreview({
        card,
        member: {
          id: snapshot.id,
          ...(snapshot.data() as Omit<TeamMember, "id">),
        },
      });
    } catch (error) {
      console.error("Could not load current team member details:", error);
      toast.error("Could not load the card preview");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Digital Business Cards ({cards.length})</CardTitle>
              <p className="mt-1 text-sm text-gray-500">
                Employee profile details stay linked to Team Members; private contact details are stored on each card.
              </p>
            </div>
            <Button
              type="button"
              onClick={openCreateForm}
              className="h-10 shrink-0 bg-brand-700 text-white hover:bg-brand-800"
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Card
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-12 text-center text-gray-500">Loading digital business cards...</div>
          ) : loadError ? (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {loadError}
            </div>
          ) : cards.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center text-sm text-gray-500">
              No digital business cards yet. Create one for an existing team member.
            </div>
          ) : (
            <div className="space-y-3">
              {cards.map((card) => {
                const member = teamMembers.find((item) => item.id === card.teamMemberId);
                return (
                  <div key={card.id} className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      {member?.imageUrl ? (
                        <img src={member.imageUrl} alt="" className="h-12 w-12 rounded-full border object-cover" />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                          <UserRound className="h-6 w-6" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{member?.name || "Team member unavailable"}</p>
                        <p className="truncate text-sm text-gray-600">{member?.position || "No designation available"}</p>
                        <a
                          href={publicUrl(card)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block truncate text-xs text-brand-700 hover:underline"
                        >
                          /contact-card/{card.slug}
                        </a>
                      </div>
                    </div>
                    <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-medium ${card.isPublished ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}>
                      {card.isPublished ? "Published" : "Disabled"}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      <Button type="button" variant="ghost" size="sm" title="Preview card" onClick={() => void showPreview(card)}>
                        <Eye className="h-4 w-4 text-brand-800" />
                      </Button>
                      <Button type="button" variant="ghost" size="sm" title="Copy public URL" onClick={() => void copyUrl(card)}>
                        <Copy className="h-4 w-4" />
                      </Button>
                      {card.isPublished && (
                        <Button type="button" variant="ghost" size="sm" title="Preview or download QR code" onClick={() => void openQrDialog(card)}>
                          <QrCode className="h-4 w-4" />
                        </Button>
                      )}
                      <Button type="button" variant="ghost" size="sm" title="Download vCard" onClick={() => void downloadCardVCard(card)}>
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button type="button" variant="ghost" size="sm" title="Edit card" onClick={() => openEditForm(card)}>
                        <Edit className="h-4 w-4 text-brand-800" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void handlePublishToggle(card)}
                        className={card.isPublished ? "border-amber-300 text-amber-800 hover:bg-amber-50" : "border-green-300 text-green-800 hover:bg-green-50"}
                      >
                        {card.isPublished ? "Disable" : "Publish"}
                      </Button>
                      <Button type="button" variant="ghost" size="sm" title="Delete card" onClick={() => setDeleteTarget(card)}>
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingCard ? "Edit Digital Business Card" : "Create Digital Business Card"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="card-team-search">Team Member *</Label>
              {editingCard ? (
                <div className="rounded-md border bg-gray-50 px-3 py-2 text-sm">
                  {selectedMember ? `${selectedMember.name} — ${selectedMember.position}` : "Team member no longer exists"}
                </div>
              ) : (
                <div className="relative">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="card-team-search"
                      value={teamSearch}
                      onFocus={() => setTeamPickerOpen(true)}
                      onChange={(event) => {
                        setTeamSearch(event.target.value);
                        setForm((previous) => ({ ...previous, teamMemberId: "" }));
                        setTeamPickerOpen(true);
                      }}
                      placeholder="Search by name or designation"
                      className="pl-9"
                      autoComplete="off"
                    />
                  </div>
                  {teamPickerOpen && (
                    <div className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-md border bg-white shadow-lg">
                      {filteredMembers.length ? filteredMembers.map((member) => (
                        <button
                          key={member.id}
                          type="button"
                          className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-brand-50"
                          onClick={() => {
                            setForm((previous) => ({ ...previous, teamMemberId: member.id }));
                            setTeamSearch(`${member.name} — ${member.position}`);
                            setTeamPickerOpen(false);
                          }}
                        >
                          {member.imageUrl ? (
                            <img src={member.imageUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
                          ) : (
                            <UserRound className="h-8 w-8 rounded-full bg-gray-100 p-1.5 text-gray-500" />
                          )}
                          <span>
                            <span className="block text-sm font-medium">{member.name}</span>
                            <span className="block text-xs text-gray-500">{member.position}</span>
                          </span>
                        </button>
                      )) : (
                        <p className="px-3 py-4 text-sm text-gray-500">
                          {teamMembers.length ? "No available team members match this search." : "Add a team member before creating a card."}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
              {selectedMember && (
                <div className="flex items-center gap-3 rounded-md bg-brand-50 p-3">
                  {selectedMember.imageUrl && (
                    <img src={selectedMember.imageUrl} alt="" className="h-12 w-12 rounded-full object-cover" />
                  )}
                  <div>
                    <p className="font-medium text-brand-900">{selectedMember.name}</p>
                    <p className="text-sm text-brand-700">{selectedMember.position}</p>
                    <p className="text-xs text-gray-500">Name, designation, and photo are always read from Team Members.</p>
                  </div>
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="card-employee-phone">Employee Phone (optional)</Label>
                <Input
                  id="card-employee-phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.employeePhone}
                  onChange={(event) => setForm((previous) => ({ ...previous, employeePhone: event.target.value }))}
                  placeholder="+977 98XXXXXXXX"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="card-employee-email">Employee Email (optional)</Label>
                <Input
                  id="card-employee-email"
                  type="email"
                  autoComplete="email"
                  value={form.employeeEmail}
                  onChange={(event) => setForm((previous) => ({ ...previous, employeeEmail: event.target.value }))}
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div className="space-y-3">
              {/* <p className="text-sm font-medium">Employee Social Media (optional)</p> */}
              <div className="grid gap-3 sm:grid-cols-2">
                {EMPLOYEE_SOCIAL_KEYS.map((key) => (
                  <div key={key} className="space-y-1.5">
                    <Label htmlFor={`employee-social-${key}`}>{socialLabels[key]}</Label>
                    <Input
                      id={`employee-social-${key}`}
                      type="url"
                      value={form.employeeSocialLinks[key] || ""}
                      onChange={(event) => setForm((previous) => ({
                        ...previous,
                        employeeSocialLinks: { ...previous.employeeSocialLinks, [key]: event.target.value },
                      }))}
                      placeholder="https://linkedin.com/in/profile"
                    />
                  </div>
                ))}
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving} className="bg-brand-700 text-white hover:bg-brand-800">
                {saving ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
                {saving ? "Saving..." : editingCard ? "Save Changes" : "Create Card"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Digital Business Card?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">
            This permanently deletes the card and disables its public URL. The Team Member profile is not affected.
          </p>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={() => void handleDelete()} disabled={deleting}>
              {deleting ? "Deleting..." : "Delete Card"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(preview)} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Card Preview</DialogTitle>
          </DialogHeader>
          {preview && (
            <div className="overflow-hidden rounded-xl border bg-white">
              <div className="flex min-h-20 items-center justify-center border-b bg-gray-50 p-4">
                {contactInfo?.logoUrl ? (
                  <img src={contactInfo.logoUrl} alt={contactInfo.companyName || "Company"} className="max-h-12 max-w-48 object-contain" />
                ) : (
                  <span className="text-sm font-semibold text-brand-800">{contactInfo?.companyName}</span>
                )}
              </div>
              <div className="p-6 text-center">
                {preview.member.imageUrl && (
                  <img src={preview.member.imageUrl} alt={preview.member.name} className="mx-auto h-24 w-24 rounded-full border-4 border-white object-cover shadow" />
                )}
                <h3 className="mt-4 text-xl font-bold text-gray-900">{preview.member.name}</h3>
                <p className="text-brand-700">{preview.member.position}</p>
                <div className="mt-5 space-y-2 text-sm text-gray-600">
                  {preview.card.employeePhone && <p>{preview.card.employeePhone}</p>}
                  {preview.card.employeeEmail && <p>{preview.card.employeeEmail}</p>}
                  {contactInfo?.address && <p>{contactInfo.address}</p>}
                  {contactInfo?.email && <p>{contactInfo.email}</p>}
                  {contactInfo?.website && <p>{contactInfo.website}</p>}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(qrTarget)} onOpenChange={(open) => !open && setQrTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Public Card QR Code</DialogTitle>
          </DialogHeader>
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            {qrLoading ? (
              <LoaderCircle className="h-8 w-8 animate-spin text-brand-700" />
            ) : qrDataUrl ? (
              <>
                <img src={qrDataUrl} alt={`QR code for ${qrTarget?.slug}`} className="h-64 w-64 max-w-full" />
                <a href={qrTarget ? publicUrl(qrTarget) : undefined} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-brand-700 hover:underline">
                  Open public card <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </>
            ) : (
              <p className="text-sm text-red-600">QR code generation failed. Close this dialog and try again.</p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setQrTarget(null)}>Close</Button>
            <Button type="button" onClick={downloadQr} disabled={!qrDataUrl} className="bg-brand-700 text-white hover:bg-brand-800">
              <Download className="mr-2 h-4 w-4" />
              Download PNG
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
