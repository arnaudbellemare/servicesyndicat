import * as Dialog from "@radix-ui/react-dialog";
import * as Label from "@radix-ui/react-label";
import { useState, type FormEvent } from "react";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { useLocale } from "../i18n/LocaleProvider";
import type { CreateGrievancePayload } from "../services/grievancesService";
import type { GrievanceCategory, GrievancePriority } from "../types/supabase";

interface CreateGrievanceDialogProps {
  onCreate: (payload: CreateGrievancePayload) => Promise<void>;
}

const categories: { value: GrievanceCategory; labelFr: string; labelEn: string }[] = [
  { value: "working_conditions", labelFr: "Conditions de travail", labelEn: "Working conditions" },
  { value: "discrimination", labelFr: "Discrimination", labelEn: "Discrimination" },
  { value: "harassment", labelFr: "Harcèlement", labelEn: "Harassment" },
  { value: "wages", labelFr: "Salaires", labelEn: "Wages" },
  { value: "benefits", labelFr: "Avantages sociaux", labelEn: "Benefits" },
  { value: "termination", labelFr: "Congédiement", labelEn: "Termination" },
  { value: "other", labelFr: "Autre", labelEn: "Other" }
];

const priorities: { value: GrievancePriority; labelFr: string; labelEn: string }[] = [
  { value: "low", labelFr: "Basse", labelEn: "Low" },
  { value: "medium", labelFr: "Moyenne", labelEn: "Medium" },
  { value: "high", labelFr: "Haute", labelEn: "High" },
  { value: "urgent", labelFr: "Urgente", labelEn: "Urgent" }
];

export function CreateGrievanceDialog({
  onCreate
}: CreateGrievanceDialogProps): JSX.Element {
  const { t, language } = useLocale();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<CreateGrievancePayload>({
    title: "",
    member_name: "",
    member_email: "",
    member_phone: "",
    description: "",
    priority: "medium",
    category: "other",
    employer_name: "",
    workplace_location: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setField = (key: keyof CreateGrievancePayload, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await onCreate({
        ...form,
        description: form.description || null,
        member_email: form.member_email || null,
        member_phone: form.member_phone || null,
        employer_name: form.employer_name || null,
        workplace_location: form.workplace_location || null
      });
      setForm({
        title: "",
        member_name: "",
        member_email: "",
        member_phone: "",
        description: "",
        priority: "medium",
        category: "other",
        employer_name: "",
        workplace_location: ""
      });
      setOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCategoryLabel = (cat: typeof categories[0]) =>
    language === "en" ? cat.labelEn : cat.labelFr;

  const getPriorityLabel = (pri: typeof priorities[0]) =>
    language === "en" ? pri.labelEn : pri.labelFr;

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button>{t("Nouvelle plainte", "New grievance")}</Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content">
          <Dialog.Title className="dialog-title">
            {t("Nouvelle plainte syndicale", "New union grievance")}
          </Dialog.Title>
          <form onSubmit={handleSubmit} className="grievance-form">
            <div className="field">
              <Label.Root htmlFor="title">
                {t("Titre", "Title")} *
              </Label.Root>
              <Input
                id="title"
                required
                value={form.title}
                onChange={(e) => setField("title", e.target.value)}
                placeholder={t("Brève description de la plainte", "Brief description of grievance")}
              />
            </div>

            <div className="field">
              <Label.Root htmlFor="category">
                {t("Catégorie", "Category")}
              </Label.Root>
              <select
                id="category"
                className="input"
                value={form.category}
                onChange={(e) => setField("category", e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {getCategoryLabel(cat)}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <Label.Root htmlFor="priority">
                {t("Priorité", "Priority")}
              </Label.Root>
              <select
                id="priority"
                className="input"
                value={form.priority}
                onChange={(e) => setField("priority", e.target.value as GrievancePriority)}
              >
                {priorities.map((pri) => (
                  <option key={pri.value} value={pri.value}>
                    {getPriorityLabel(pri)}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <Label.Root htmlFor="member_name">
                {t("Nom du membre", "Member name")} *
              </Label.Root>
              <Input
                id="member_name"
                required
                value={form.member_name}
                onChange={(e) => setField("member_name", e.target.value)}
                placeholder={t("Prénom et nom", "First and last name")}
              />
            </div>

            <div className="field">
              <Label.Root htmlFor="member_email">
                {t("Courriel", "Email")}
              </Label.Root>
              <Input
                id="member_email"
                type="email"
                value={form.member_email || ""}
                onChange={(e) => setField("member_email", e.target.value)}
                placeholder="membre@email.com"
              />
            </div>

            <div className="field">
              <Label.Root htmlFor="member_phone">
                {t("Téléphone", "Phone")}
              </Label.Root>
              <Input
                id="member_phone"
                value={form.member_phone || ""}
                onChange={(e) => setField("member_phone", e.target.value)}
                placeholder="514-555-0000"
              />
            </div>

            <div className="field">
              <Label.Root htmlFor="employer_name">
                {t("Employeur", "Employer")}
              </Label.Root>
              <Input
                id="employer_name"
                value={form.employer_name || ""}
                onChange={(e) => setField("employer_name", e.target.value)}
                placeholder={t("Nom de l'employeur", "Employer name")}
              />
            </div>

            <div className="field">
              <Label.Root htmlFor="workplace_location">
                {t("Lieu de travail", "Workplace location")}
              </Label.Root>
              <Input
                id="workplace_location"
                value={form.workplace_location || ""}
                onChange={(e) => setField("workplace_location", e.target.value)}
                placeholder={t("Ville ou adresse", "City or address")}
              />
            </div>

            <div className="field">
              <Label.Root htmlFor="description">
                {t("Description", "Description")}
              </Label.Root>
              <textarea
                id="description"
                className="input"
                rows={4}
                value={form.description || ""}
                onChange={(e) => setField("description", e.target.value)}
                placeholder={t("Détails de la plainte...", "Grievance details...")}
              />
            </div>

            <div className="dialog-actions">
              <Dialog.Close asChild>
                <Button type="button" variant="ghost">
                  {t("Annuler", "Cancel")}
                </Button>
              </Dialog.Close>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? t("Création...", "Creating...")
                  : t("Créer la plainte", "Create grievance")}
              </Button>
            </div>
          </form>
          <Dialog.Close asChild>
            <button className="dialog-close" aria-label="Close">
              ×
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
