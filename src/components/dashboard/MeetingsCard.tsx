import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays } from "lucide-react";
import { useLocale } from "../../i18n/LocaleProvider";
import { BentoCard, BentoCardHeader, BentoCardTitle, BentoCardBody, BentoCardFooter } from "./BentoGrid";

export function MeetingsCard(): JSX.Element {
  const { t } = useLocale();

  // Demo: next meeting is April 15, 2026
  const nextDate = new Date("2026-04-15T19:00:00-04:00");
  const daysUntil = Math.ceil((nextDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  const formattedDate = nextDate.toLocaleDateString("fr-CA", {
    day: "numeric",
    month: "long",
  });

  const formattedTime = nextDate.toLocaleTimeString("fr-CA", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <BentoCard accent="meetings" delay={240}>
      <BentoCardHeader>
        <BentoCardTitle>{t("Prochaine réunion", "Next meeting")}</BentoCardTitle>
      </BentoCardHeader>

      <BentoCardBody>
        <div className="meeting-card-date">
          <CalendarDays size={18} className="meeting-icon" aria-hidden />
          <div>
            <span className="meeting-date-text">{formattedDate}</span>
            <span className="meeting-time-text">{formattedTime}</span>
          </div>
        </div>
        {daysUntil > 0 && (
          <span className="meeting-countdown">
            {t(`Dans ${daysUntil} jours`, `In ${daysUntil} days`)}
          </span>
        )}
      </BentoCardBody>

      <BentoCardFooter>
        <Link to="/faq" className="bento-link">
          {t("Détails", "Details")}
          <ArrowRight size={13} />
        </Link>
      </BentoCardFooter>
    </BentoCard>
  );
}
