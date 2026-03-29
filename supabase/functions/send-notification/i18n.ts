// Edge function i18n helper
export type Language = "fr" | "en";

export function getLanguageFromHeader(req: Request): Language {
  const acceptLang = req.headers.get("accept-language") || "fr";
  return acceptLang.startsWith("en") ? "en" : "fr";
}

export function t(fr: string, en: string, lang: Language): string {
  return lang === "en" ? en : fr;
}

const grievanceCategoriesEn: Record<string, string> = {
  working_conditions: "Working conditions",
  discrimination: "Discrimination",
  harassment: "Harassment",
  wages: "Wages",
  benefits: "Benefits",
  termination: "Termination",
  other: "Other",
};

const grievanceCategoriesFr: Record<string, string> = {
  working_conditions: "Conditions de travail",
  discrimination: "Discrimination",
  harassment: "Harcèlement",
  wages: "Salaires",
  benefits: "Avantages sociaux",
  termination: "Congédiement",
  other: "Autre",
};

export function grievanceCategoryLabel(category: string, lang: Language): string {
  if (lang === "en") {
    return grievanceCategoriesEn[category] ?? category;
  }
  return grievanceCategoriesFr[category] ?? category;
}

// Email templates
export const emailTemplates = {
  requestAssigned: {
    subject: (requestId: string, lang: Language) =>
      t(
        `Votre demande a été assignée - ${requestId}`,
        `Your request has been assigned - ${requestId}`,
        lang
      ),
    body: (
      ownerName: string,
      requestCategory: string,
      assignedTo: string,
      scheduledAt: string,
      lang: Language
    ) => {
      const dateLabel = t("Date prévue d'intervention", "Scheduled date", lang);
      const regards = t("Cordialement", "Best regards", lang);
      const team = t("L'équipe de gestion", "The management team", lang);
      return lang === "en"
        ? `Hello ${ownerName},\n\nYour request (${requestCategory}) has been assigned to ${assignedTo}.\n\n${dateLabel}: ${scheduledAt}\n\n${regards},\n${team}`
        : `Bonjour ${ownerName},\n\nVotre demande (${requestCategory}) a été assignée à ${assignedTo}.\n\n${dateLabel}: ${scheduledAt}\n\n${regards},\n${team}`;
    },
  },
  grievanceAssigned: {
    subject: (grievanceId: string, lang: Language) =>
      t(
        `Votre plainte syndicale a été assignée - ${grievanceId}`,
        `Your union grievance has been assigned - ${grievanceId}`,
        lang
      ),
    body: (
      memberName: string,
      grievanceType: string,
      stewardName: string,
      scheduledAt: string,
      lang: Language
    ) => {
      const dateLabel = t("Date de rencontre prévue", "Scheduled meeting date", lang);
      const regards = t("Cordialement", "Best regards", lang);
      const team = t("L'équipe du syndicat", "The union team", lang);

      return lang === "en"
        ? `Hello ${memberName},\n\nYour grievance (${grievanceType}) has been assigned to ${stewardName}.\n\n${dateLabel}: ${scheduledAt}\n\n${regards},\n${team}`
        : `Bonjour ${memberName},\n\nVotre plainte (${grievanceType}) a été assignée à ${stewardName}.\n\n${dateLabel}: ${scheduledAt}\n\n${regards},\n${team}`;
    },
  },
};
