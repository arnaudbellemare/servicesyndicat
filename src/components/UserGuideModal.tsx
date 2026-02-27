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
    titleFr: "Bienvenue sur Gestion Syndicat",
    titleEn: "Welcome to Gestion Syndicat",
    contentFr:
      "Cette plateforme vous permet de gérer toutes les activités syndicales: plaintes, négociations, assemblées et cotisations.",
    contentEn:
      "This platform allows you to manage all union activities: grievances, negotiations, assemblies, and dues."
  },
  {
    key: "grievances",
    titleFr: "Soumettre une plainte",
    titleEn: "Submit a grievance",
    contentFr:
      "Utilisez la section Plaintes pour déposer une nouvelle plainte syndicale. Décrivez la situation et un délégué vous contactera rapidement.",
    contentEn:
      "Use the Grievances section to file a new union grievance. Describe the situation and a delegate will contact you soon."
  },
  {
    key: "consultation",
    titleFr: "Demander une consultation",
    titleEn: "Request a consultation",
    contentFr:
      "La section Consultation vous permet de demander de l'aide pour toute question concernant vos droits ou votre contrat de travail.",
    contentEn:
      "The Consultation section allows you to request help for any questions about your rights or employment contract."
  },
  {
    key: "negotiations",
    titleFr: "Suivre les négociations",
    titleEn: "Track negotiations",
    contentFr:
      "Consultez l'état des négociations collectives en cours et les propositions discutées avec l'employeur.",
    contentEn:
      "Check the status of ongoing collective bargaining and proposals being discussed with the employer."
  },
  {
    key: "assemblies",
    titleFr: "Participer aux assemblées",
    titleEn: "Participate in assemblies",
    contentFr:
      "Les assemblées générales et spéciales sont annoncées ici. Vous pouvez confirmer votre présence et consulter l'ordre du jour.",
    contentEn:
      "General and special assemblies are announced here. You can confirm your attendance and view the agenda."
  },
  {
    key: "dues",
    titleFr: "Gérer vos cotisations",
    titleEn: "Manage your dues",
    contentFr:
      "La section Cotisations vous permet de consulter l'historique de vos paiements et votre statut de membre à jour.",
    contentEn:
      "The Dues section allows you to view your payment history and current member status."
  },
  {
    key: "tracking",
    titleFr: "Suivre vos demandes",
    titleEn: "Track your requests",
    contentFr:
      "Utilisez le Suivi pour voir l'état de toutes vos demandes en cours: plaintes, consultations, et plus.",
    contentEn:
      "Use Tracking to see the status of all your ongoing requests: grievances, consultations, and more."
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
