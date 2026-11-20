import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { useLocale } from "../i18n/LocaleProvider";

interface UserGuideModalProps {
  open: boolean;
  onClose: () => void;
}

interface GuideStep {
  key: string;
  titleFr: string;
  titleEn: string;
  contentFr: string;
  contentEn: string;
}

const guideSteps: GuideStep[] = [
  {
    key: "intro",
    titleFr: "Bienvenue sur Gestion Copropriété",
    titleEn: "Welcome to Gestion Copropriété",
    contentFr:
      "Ce portail vous permet de gérer toutes les activités de votre copropriété: demandes d'entretien, charges, assemblées, annonces et documents.",
    contentEn:
      "This portal lets you manage all your condo activities: maintenance requests, fees, meetings, announcements, and documents."
  },
  {
    key: "building",
    titleFr: "Mon immeuble",
    titleEn: "My building",
    contentFr:
      "Consultez les informations sur votre immeuble, les dernières annonces et les liens rapides vers les documents et assemblées.",
    contentEn:
      "View your building information, latest announcements, and quick links to documents and meetings."
  },
  {
    key: "unit",
    titleFr: "Mon unité",
    titleEn: "My unit",
    contentFr:
      "Retrouvez les détails de votre unité (superficie, stationnement, quote-part), vos charges en cours et vos demandes actives.",
    contentEn:
      "See your unit details (area, parking, share percentage), current fees, and active requests at a glance."
  },
  {
    key: "requests",
    titleFr: "Demandes de maintenance",
    titleEn: "Maintenance requests",
    contentFr:
      "Soumettez et suivez vos demandes d'entretien ou de réparation. Choisissez la catégorie et la priorité, puis suivez l'avancement en temps réel.",
    contentEn:
      "Submit and track maintenance or repair requests. Choose the category and priority, then follow progress in real time."
  },
  {
    key: "fees",
    titleFr: "Charges de copropriété",
    titleEn: "Condo fees",
    contentFr:
      "Consultez l'historique de vos charges mensuelles, les montants payés et le solde dû pour chaque période.",
    contentEn:
      "View your monthly condo fee history, amounts paid, and balance due for each period."
  },
  {
    key: "meetings",
    titleFr: "Assemblées",
    titleEn: "Meetings",
    contentFr:
      "Restez informé des assemblées générales et spéciales à venir. Accédez aux procès-verbaux des réunions passées.",
    contentEn:
      "Stay informed about upcoming general and special meetings. Access minutes from past meetings."
  },
  {
    key: "documents",
    titleFr: "Documents",
    titleEn: "Documents",
    contentFr:
      "Accédez à tous les documents officiels de votre copropriété: déclaration, règlements, assurances, rapports d'inspection et plus.",
    contentEn:
      "Access all official condo documents: declaration, by-laws, insurance, inspection reports, and more."
  }
];

export function UserGuideModal({ open, onClose }: UserGuideModalProps): JSX.Element {
  const { t, language } = useLocale();
  const [step, setStep] = useState(0);

  const currentStep = guideSteps[step];
  const isLastStep = step === guideSteps.length - 1;
  const isFirstStep = step === 0;

  const title = language === "en" ? currentStep.titleEn : currentStep.titleFr;
  const content = language === "en" ? currentStep.contentEn : currentStep.contentFr;

  const handleNext = () => {
    if (isLastStep) {
      setStep(0);
      onClose();
    } else {
      setStep((s) => s + 1);
    }
  };

  const handlePrev = () => {
    setStep((s) => Math.max(0, s - 1));
  };

  const handleClose = () => {
    setStep(0);
    onClose();
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleClose}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content guide-modal">
          <Dialog.Title className="dialog-title">{title}</Dialog.Title>
          <div className="guide-content">
            <p>{content}</p>
          </div>

          <div className="guide-progress">
            {guideSteps.map((_, index) => (
              <button
                key={guideSteps[index].key}
                type="button"
                className={`guide-dot ${index === step ? "active" : ""}`}
                onClick={() => setStep(index)}
                aria-label={`${t("Étape", "Step")} ${index + 1}`}
              />
            ))}
          </div>

          <div className="guide-actions">
            <button
              type="button"
              className="guide-nav-btn"
              onClick={handlePrev}
              disabled={isFirstStep}
            >
              {t("Précédent", "Previous")}
            </button>
            <button
              type="button"
              className="guide-nav-btn primary"
              onClick={handleNext}
            >
              {isLastStep ? t("Terminer", "Finish") : t("Suivant", "Next")}
            </button>
          </div>

          <Dialog.Close asChild>
            <button className="dialog-close" aria-label={t("Fermer", "Close")}>
              ×
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
