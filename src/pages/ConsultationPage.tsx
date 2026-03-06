import { useState, useRef, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { useLocale } from "../i18n/LocaleProvider";
import { createGrievance } from "../services/grievancesService";
import { addGrievanceAttachment } from "../services/grievanceAttachmentsService";

interface AvailabilitySlot {
  id: string;
  date: string;
  period: string;
}

const consultationTypes = [
  "Droits du travail",
  "Convention collective",
  "Avantages sociaux",
  "Santé et sécurité",
  "Congés et absences",
  "Discipline",
  "Autre"
];

export function ConsultationPage(): JSX.Element {
  const navigate = useNavigate();
  const { t } = useLocale();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberPhone, setMemberPhone] = useState("");
  const [workplace, setWorkplace] = useState("");
  const [employerName, setEmployerName] = useState("");
  const [isUrgent, setIsUrgent] = useState(false);
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const addAvailabilitySlot = () => {
    if (availability.length >= 5) return;
    setAvailability((prev) => [
      ...prev,
      { id: crypto.randomUUID(), date: "", period: "Matin" }
    ]);
  };

  const removeAvailabilitySlot = (slotId: string) => {
    setAvailability((prev) => prev.filter((slot) => slot.id !== slotId));
  };

  const updateAvailabilitySlot = (slotId: string, patch: Partial<AvailabilitySlot>) => {
    setAvailability((prev) =>
      prev.map((slot) => (slot.id === slotId ? { ...slot, ...patch } : slot))
    );
  };

  const toggleType = (type: string) => {
    setSelectedTypes((prev) => {
      if (prev.includes(type)) {
        return prev.filter((item) => item !== type);
      }
      if (prev.length >= 2) return prev;
      return [...prev, type];
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const grievance = await createGrievance({
        title: selectedTypes[0]
          ? `${t("Consultation", "Consultation")} - ${selectedTypes[0]}`
          : `${t("Consultation", "Consultation")} - ${memberName}`,
        member_name: memberName,
        member_email: memberEmail,
        member_phone: memberPhone,
        description: [
          `Type: Consultation`,
          `Employeur: ${employerName || "Non spécifié"}`,
          `Lieu de travail: ${workplace || "Non spécifié"}`,
          `Urgence: ${isUrgent ? "Urgente" : "Non urgente"}`,
          `Disponibilités: ${availability
            .filter((slot) => slot.date)
            .map((slot) => `${slot.date} (${slot.period})`)
            .join(", ") || "Aucune"}`,
          `Sujets: ${selectedTypes.join(", ") || "Non spécifiés"}`,
          `Description: ${description}`,
          attachedFiles.length > 0
            ? `Pièces jointes: ${attachedFiles.map((f) => f.name).join(", ")}`
            : ""
        ].filter(Boolean).join("\n"),
        priority: isUrgent ? "urgent" : "medium",
        category: "other",
        employer_name: employerName,
        workplace_location: workplace
      });
      for (const file of attachedFiles) {
        try {
          await addGrievanceAttachment(grievance.id, file);
        } catch {
          // Attachment upload failed; grievance still created with file names in description
        }
      }
      setFeedback(t("Demande envoyée avec succès.", "Request sent successfully."));
      setTimeout(() => navigate(`/plaintes/${grievance.id}`), 400);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : t("Erreur inconnue.", "Unknown error."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="service-page stack">
      <div
        className="page-hero"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(8,20,28,0.35), rgba(8,20,28,0.7)), url(https://images.unsplash.com/photo-1577962917302-cd874c4e31d2?auto=format&fit=crop&w=1400&q=80)"
        }}
      >
        <Link to="/" className="page-hero-back">
          ← {t("Menu", "Menu")}
        </Link>
        <h2 className="page-hero-title">{t("Consultation", "Consultation")}</h2>
      </div>

      <form className="service-form stack" onSubmit={handleSubmit}>
        <Card className="stack">
          <h3 className="card-title-with-icon">
            <span className="card-icon" aria-hidden>👤</span>
            {t("Informations du membre", "Member Information")}
          </h3>
          <div className="service-grid-2">
            <div className="field">
              <label htmlFor="member-name">{t("Nom complet", "Full name")} *</label>
              <Input
                id="member-name"
                required
                placeholder={t("Prénom et nom", "First and last name")}
                value={memberName}
                onChange={(event) => setMemberName(event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="member-email">{t("Courriel", "Email")}</label>
              <Input
                id="member-email"
                type="email"
                placeholder="membre@email.com"
                value={memberEmail}
                onChange={(event) => setMemberEmail(event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="member-phone">{t("Téléphone", "Phone")}</label>
              <Input
                id="member-phone"
                placeholder="514-555-0000"
                value={memberPhone}
                onChange={(event) => setMemberPhone(event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="workplace">{t("Lieu de travail", "Workplace")}</label>
              <Input
                id="workplace"
                placeholder={t("Ville ou adresse", "City or address")}
                value={workplace}
                onChange={(event) => setWorkplace(event.target.value)}
              />
            </div>
          </div>
        </Card>

        <Card className="stack">
          <h3 className="card-title-with-icon">
            <span className="card-icon" aria-hidden>🏢</span>
            {t("Informations de l'employeur", "Employer Information")}
          </h3>
          <div className="field">
            <label htmlFor="employer-name">{t("Nom de l'employeur", "Employer name")}</label>
            <Input
              id="employer-name"
              placeholder={t("Nom de l'entreprise", "Company name")}
              value={employerName}
              onChange={(event) => setEmployerName(event.target.value)}
            />
          </div>
        </Card>

        <Card className="stack">
          <h3 className="card-title-with-icon">
            <span className="card-icon" aria-hidden>📋</span>
            {t("Détails de la consultation", "Consultation Details")}
          </h3>
          <div className="service-two-col">
            <div className="stack">
              <strong>{t("Urgence", "Urgency")}</strong>
              <div className="slider-toggle">
                <span className={!isUrgent ? "slider-toggle-label is-active" : "slider-toggle-label"}>
                  {t("Non urgente", "Not urgent")}
                </span>
                <button
                  className={isUrgent ? "slider-toggle-track is-on" : "slider-toggle-track"}
                  type="button"
                  role="switch"
                  aria-checked={isUrgent}
                  onClick={() => setIsUrgent(!isUrgent)}
                >
                  <span className="slider-toggle-thumb" />
                </button>
                <span className={isUrgent ? "slider-toggle-label is-active" : "slider-toggle-label"}>
                  {t("Urgente", "Urgent")}
                </span>
              </div>
            </div>

            <div className="stack">
              <strong>{t("Vos disponibilités", "Your availability")}</strong>
              <div className="availability-box">
                {availability.length === 0 ? (
                  <div
                    className="availability-empty"
                    onClick={addAvailabilitySlot}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === "Enter") addAvailabilitySlot(); }}
                  >
                    <p>{t("Cliquez pour ajouter vos disponibilités", "Click to add your availability")}</p>
                  </div>
                ) : (
                  <div className="stack">
                    {availability.map((slot) => (
                      <div className="availability-row" key={slot.id}>
                        <Input
                          type="date"
                          value={slot.date}
                          onChange={(event) =>
                            updateAvailabilitySlot(slot.id, { date: event.target.value })
                          }
                        />
                        <select
                          className="input"
                          value={slot.period}
                          onChange={(event) =>
                            updateAvailabilitySlot(slot.id, {
                              period: event.target.value
                            })
                          }
                        >
                          <option value="Matin">{t("Matin", "Morning")}</option>
                          <option value="Après-midi">{t("Après-midi", "Afternoon")}</option>
                          <option value="Soirée">{t("Soirée", "Evening")}</option>
                        </select>
                        <button
                          className="availability-remove"
                          type="button"
                          onClick={() => removeAvailabilitySlot(slot.id)}
                          aria-label={t("Retirer", "Remove")}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {availability.length < 5 && (
                <button type="button" className="add-btn" onClick={addAvailabilitySlot}>
                  + {t("Ajouter", "Add")}
                </button>
              )}
            </div>
          </div>
        </Card>

        <Card className="stack">
          <div className="field">
            <label>{t("Sujets de consultation", "Consultation topics")}</label>
            <div className="category-grid">
              {consultationTypes.map((type) => {
                const selected = selectedTypes.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    className={selected ? "category-pill is-active" : "category-pill"}
                    onClick={() => toggleType(type)}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="field">
            <label htmlFor="description">{t("Description de votre demande", "Description of your request")} *</label>
            <textarea
              id="description"
              className="input"
              required
              rows={6}
              placeholder={t("Décrivez votre situation en détail...", "Describe your situation in detail...")}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <div className="service-media-row">
            <button className="media-icon-btn" type="button" onClick={() => fileInputRef.current?.click()}>
              📎 {t("Joindre un fichier", "Attach a file")}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf,.doc,.docx"
              multiple
              hidden
              onChange={(e) => {
                const files = e.target.files ? Array.from(e.target.files) : [];
                setAttachedFiles((prev) => [...prev, ...files].slice(0, 5));
                e.target.value = "";
              }}
            />
            {attachedFiles.length > 0 && (
              <div className="attached-files" style={{ marginTop: "0.5rem", fontSize: "0.875rem" }}>
                {attachedFiles.map((f, i) => (
                  <span key={`${f.name}-${i}`} className="badge badge-outline" style={{ marginRight: "0.25rem", marginBottom: "0.25rem" }}>
                    {f.name}
                    <button
                      type="button"
                      aria-label={t("Retirer", "Remove")}
                      onClick={() => setAttachedFiles((prev) => prev.filter((_, j) => j !== i))}
                      style={{ marginLeft: "0.25rem", background: "none", border: "none", cursor: "pointer", padding: 0 }}
                    >
                      ×
                    </button>
                  </span>
                ))}
                {attachedFiles.length >= 5 && (
                  <span className="muted" style={{ display: "block", marginTop: "0.25rem" }}>
                    {t("Maximum 5 fichiers", "Maximum 5 files")}
                  </span>
                )}
              </div>
            )}
          </div>
        </Card>

        {feedback && <p className="feedback-ok">{feedback}</p>}

        <button className="create-ticket-btn" type="submit" disabled={isSubmitting}>
          <span aria-hidden>📨</span>
          {isSubmitting ? t("Envoi...", "Sending...") : t("Envoyer la demande", "Send request")}
        </button>
      </form>
    </section>
  );
}
