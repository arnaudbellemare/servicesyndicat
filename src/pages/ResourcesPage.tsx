import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { ArrowLeft } from "lucide-react";
import { Modal } from "../components/Modal";
import { useLocale } from "../i18n/LocaleProvider";

interface Resource {
  id: string;
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  type: "document" | "tool" | "link";
  icon: string;
  contentFr?: string;
  contentEn?: string;
  actionUrl?: string;
}

const resources: Resource[] = [
  {
    id: "1",
    titleFr: "Convention collective",
    titleEn: "Collective agreement",
    descriptionFr: "Accès à la convention collective en vigueur",
    descriptionEn: "Access to the current collective agreement",
    type: "document",
    icon: "📄",
    contentFr: "La convention collective couvre l'ensemble des conditions de travail, salaires, avantages sociaux et procédures de grief. Document à jour avec les dernières négociations.",
    contentEn: "The collective agreement covers all working conditions, wages, benefits and grievance procedures. Document up to date with the latest negotiations."
  },
  {
    id: "2",
    titleFr: "Guide du membre",
    titleEn: "Member guide",
    descriptionFr: "Tout ce que vous devez savoir sur vos droits",
    descriptionEn: "Everything you need to know about your rights",
    type: "document",
    icon: "📖",
    contentFr: "Ce guide complet explique vos droits en tant que membre syndiqué : comment déposer un grief, qui contacter en cas de problème, vos avantages et protections.",
    contentEn: "This comprehensive guide explains your rights as a union member: how to file a grievance, who to contact in case of problems, your benefits and protections."
  },
  {
    id: "3",
    titleFr: "Formulaire de plainte",
    titleEn: "Grievance form",
    descriptionFr: "Formulaire pour déposer une plainte officielle",
    descriptionEn: "Form to file an official grievance",
    type: "tool",
    icon: "📝",
    contentFr: "Utilisez ce formulaire pour déposer une plainte officielle. Vous pouvez aussi utiliser la page Plaintes pour soumettre directement en ligne.",
    contentEn: "Use this form to file an official grievance. You can also use the Grievances page to submit directly online.",
    actionUrl: "/plaintes"
  },
  {
    id: "4",
    titleFr: "Calculateur de cotisations",
    titleEn: "Dues calculator",
    descriptionFr: "Calculez vos cotisations syndicales",
    descriptionEn: "Calculate your union dues",
    type: "tool",
    icon: "🧮",
    contentFr: "Cet outil vous permet d'estimer vos cotisations syndicales annuelles basées sur votre salaire et votre catégorie d'emploi.",
    contentEn: "This tool allows you to estimate your annual union dues based on your salary and job category."
  },
  {
    id: "5",
    titleFr: "Contactez un délégué",
    titleEn: "Contact a delegate",
    descriptionFr: "Trouvez le délégué de votre secteur",
    descriptionEn: "Find your sector delegate",
    type: "link",
    icon: "👥",
    contentFr: "Contactez un délégué syndical pour votre secteur. Les délégués sont disponibles pour répondre à vos questions et vous accompagner.",
    contentEn: "Contact a union delegate for your sector. Delegates are available to answer your questions and support you.",
    actionUrl: "/consultation"
  }
];

export function ResourcesPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);

  const handleAccessResource = (resource: Resource) => {
    if (resource.actionUrl) {
      window.location.href = resource.actionUrl;
    } else {
      setSelectedResource(resource);
    }
  };

  return (
    <section className="stack">
      <div className="row spread align-center">
        <div>
          <h2>{t("Ressources", "Resources")}</h2>
          <p>{t("Documents et outils syndicaux", "Union documents and tools")}</p>
        </div>
        <Button variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
          {t("Retour", "Back")}
        </Button>
      </div>

      <div className="resources-grid">
        {resources.map((resource) => (
          <Card key={resource.id} className="resource-card">
            <span className="resource-icon">{resource.icon}</span>
            <h3>{language === "en" ? resource.titleEn : resource.titleFr}</h3>
            <p>{language === "en" ? resource.descriptionEn : resource.descriptionFr}</p>
            <button 
              className="resource-link"
              onClick={() => handleAccessResource(resource)}
            >
              {t("Accéder", "Access")} →
            </button>
          </Card>
        ))}
      </div>

      {/* Resource Detail Modal */}
      <Modal
        isOpen={!!selectedResource}
        onClose={() => setSelectedResource(null)}
        title={selectedResource ? (language === "en" ? selectedResource.titleEn : selectedResource.titleFr) : ""}
        size="md"
      >
        {selectedResource && (
          <div className="stack">
            <div className="resource-modal-header">
              <span className="resource-modal-icon">{selectedResource.icon}</span>
              <span className={`resource-type-badge type-${selectedResource.type}`}>
                {selectedResource.type === "document" && t("Document", "Document")}
                {selectedResource.type === "tool" && t("Outil", "Tool")}
                {selectedResource.type === "link" && t("Lien", "Link")}
              </span>
            </div>
            
            <p className="resource-modal-description">
              {language === "en" ? selectedResource.descriptionEn : selectedResource.descriptionFr}
            </p>
            
            <div className="resource-modal-content">
              <p>{language === "en" ? selectedResource.contentEn : selectedResource.contentFr}</p>
            </div>

            <div className="modal-footer">
              {selectedResource.actionUrl ? (
                <>
                  <Button variant="secondary" onClick={() => setSelectedResource(null)}>
                    {t("Fermer", "Close")}
                  </Button>
                  <Button
                    onClick={() => {
                      if (selectedResource.actionUrl?.startsWith("/")) {
                        navigate(selectedResource.actionUrl);
                      } else if (selectedResource.actionUrl) {
                        window.open(selectedResource.actionUrl, "_blank");
                      }
                      setSelectedResource(null);
                    }}
                  >
                    {selectedResource.type === "link" ? t("Visiter", "Visit") : t("Ouvrir", "Open")}
                  </Button>
                </>
              ) : (
                <Button onClick={() => setSelectedResource(null)}>
                  {t("Fermer", "Close")}
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
