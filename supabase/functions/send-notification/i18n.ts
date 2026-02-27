// Edge function i18n helper
export type Language = "fr" | "en";

export function getLanguageFromHeader(req: Request): Language {
  const acceptLang = req.headers.get("accept-language") || "fr";
  return acceptLang.startsWith("en") ? "en" : "fr";
}

export function t(fr: string, en: string, lang: Language): string {
  return lang === "en" ? en : fr;
}

// Email templates
export const emailTemplates = {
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
