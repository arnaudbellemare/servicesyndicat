// Note: This service runs in browser context where hooks can't be used directly
// For React components, use the useLocale() hook

const EMAIL_API_URL = import.meta.env.VITE_EMAIL_API_URL;

export interface SendResult {
  success: boolean;
  method: "api" | "mailto";
}

export interface RequestAssignedEmailParams {
  ownerEmail: string;
  ownerName: string;
  requestId: string;
  requestCategory: string;
  assignedTo: string;
  scheduledAt: string;
}

export interface FeeReminderEmailParams {
  ownerEmail: string;
  ownerName: string;
  amountDue: number;
  periodMonth: number;
  periodYear: number;
}

export interface TenantChargebackEmailParams {
  tenantEmail: string;
  tenantName: string;
  incidentSubject: string;
  incidentDescription: string;
  penaltyAmount: number;
  periodLabel: string;
  lang?: "fr" | "en";
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Bilingual templates
const templates = {
  requestAssigned: {
    subject: (requestId: string, isEn: boolean) =>
      isEn
        ? `Your maintenance request has been assigned - ${requestId}`
        : `Votre demande de maintenance a été assignée - ${requestId}`,
    body: (
      ownerName: string,
      requestCategory: string,
      assignedTo: string,
      scheduledAt: string,
      isEn: boolean
    ) => {
      if (isEn) {
        return `Hello ${ownerName},\n\nYour request (${requestCategory}) has been assigned to ${assignedTo}.\n\nScheduled date: ${formatDateTime(scheduledAt, isEn)}\n\nBest regards,\nBuilding Management`;
      }
      return `Bonjour ${ownerName},\n\nVotre demande (${requestCategory}) a été assignée à ${assignedTo}.\n\nDate prévue: ${formatDateTime(scheduledAt, isEn)}\n\nCordialement,\nLa gestion de l'immeuble`;
    },
  },
  tenantChargeback: {
    subject: (incidentSubject: string, isEn: boolean) =>
      isEn
        ? `Charge-back request – ${incidentSubject}`
        : `Demande de remboursement – ${incidentSubject}`,
    body: (
      tenantName: string,
      incidentSubject: string,
      incidentDescription: string,
      penaltyAmount: number,
      periodLabel: string,
      isEn: boolean
    ) => {
      if (isEn) {
        return `Hello ${tenantName},\n\nFollowing an incident related to your unit, a penalty has been applied to the condo fees.\n\nIncident: ${incidentSubject}\n\nDetails: ${incidentDescription}\n\nPenalty amount: ${penaltyAmount.toFixed(2)} $ (${periodLabel})\n\nAs per your lease, this amount is your responsibility. Please reimburse this amount to the co-owner at your earliest convenience.\n\nThank you,\nCo-owner`;
      }
      return `Bonjour ${tenantName},\n\nSuite à un incident lié à votre unité, une pénalité a été appliquée aux frais de condo.\n\nIncident : ${incidentSubject}\n\nDétails : ${incidentDescription}\n\nMontant de la pénalité : ${penaltyAmount.toFixed(2)} $ (${periodLabel})\n\nConformément à votre bail, ce montant est à votre charge. Merci de rembourser ce montant au copropriétaire dans les plus brefs délais.\n\nCordialement,\nLe copropriétaire`;
    },
  },
  feeReminder: {
    subject: (monthName: string, year: number, isEn: boolean) =>
      isEn
        ? `Condo fee reminder - ${monthName} ${year}`
        : `Rappel de frais de condo - ${monthName} ${year}`,
    body: (
      ownerName: string,
      monthName: string,
      year: number,
      amountDue: number,
      isEn: boolean
    ) => {
      if (isEn) {
        return `Hello ${ownerName},\n\nWe remind you that your condo fees for ${monthName} ${year} are pending.\n\nAmount due: ${amountDue.toFixed(2)} $\n\nPlease regularize your situation.\n\nBest regards,\nBuilding Management`;
      }
      return `Bonjour ${ownerName},\n\nNous vous rappelons que vos frais de condo pour ${monthName} ${year} sont en attente.\n\nMontant dû: ${amountDue.toFixed(2)} $\n\nMerci de régulariser votre situation.\n\nCordialement,\nLa gestion de l'immeuble`;
    },
  },
};



function formatDateTime(dateString: string, isEn: boolean): string {
  const date = new Date(dateString);
  return date.toLocaleString(isEn ? "en-CA" : "fr-CA", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function getMonthName(month: number, isEn: boolean): string {
  const monthNamesFr = [
    "janvier", "février", "mars", "avril", "mai", "juin",
    "juillet", "août", "septembre", "octobre", "novembre", "décembre"
  ];
  const monthNamesEn = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  return isEn ? monthNamesEn[month - 1] : monthNamesFr[month - 1];
}

export async function sendRequestAssignedEmail(
  params: RequestAssignedEmailParams
): Promise<SendResult> {
  const isEn = typeof window !== "undefined"
    ? localStorage.getItem("syndicat-language") === "en"
    : false;

  const subject = templates.requestAssigned.subject(params.requestId, isEn);
  const body = templates.requestAssigned.body(
    params.ownerName,
    params.requestCategory,
    params.assignedTo,
    params.scheduledAt,
    isEn
  );

  if (EMAIL_API_URL) {
    try {
      const response = await fetch(EMAIL_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: params.ownerEmail,
          subject,
          text: body
        })
      });
      if (response.ok) {
        return { success: true, method: "api" };
      }
    } catch {
      // Fall through to mailto
    }
  }

  // Fallback to mailto
  const mailtoLink = `mailto:${encodeURIComponent(params.ownerEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.open(mailtoLink, "_blank");
  return { success: true, method: "mailto" };
}

export async function sendFeeReminderEmail(
  params: FeeReminderEmailParams
): Promise<SendResult> {
  const isEn = typeof window !== "undefined"
    ? localStorage.getItem("syndicat-language") === "en"
    : false;

  const monthName = getMonthName(params.periodMonth, isEn);

  const subject = templates.feeReminder.subject(monthName, params.periodYear, isEn);
  const body = templates.feeReminder.body(
    params.ownerName,
    monthName,
    params.periodYear,
    params.amountDue,
    isEn
  );

  if (EMAIL_API_URL) {
    try {
      const response = await fetch(EMAIL_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: params.ownerEmail,
          subject,
          text: body
        })
      });
      if (response.ok) {
        return { success: true, method: "api" };
      }
    } catch {
      // Fall through to mailto
    }
  }

  const mailtoLink = `mailto:${encodeURIComponent(params.ownerEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.open(mailtoLink, "_blank");
  return { success: true, method: "mailto" };
}

export async function sendTenantChargebackEmail(
  params: TenantChargebackEmailParams
): Promise<SendResult> {
  const isEn =
    params.lang === "en" ||
    (typeof window !== "undefined" && localStorage.getItem("syndicat-language") === "en");

  const subject = templates.tenantChargeback.subject(params.incidentSubject, isEn);
  const body = templates.tenantChargeback.body(
    params.tenantName,
    params.incidentSubject,
    params.incidentDescription,
    params.penaltyAmount,
    params.periodLabel,
    isEn
  );

  if (EMAIL_API_URL) {
    try {
      const response = await fetch(EMAIL_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: params.tenantEmail,
          subject,
          text: body
        })
      });
      if (response.ok) {
        return { success: true, method: "api" };
      }
    } catch {
      // Fall through to mailto
    }
  }

  const mailtoLink = `mailto:${encodeURIComponent(params.tenantEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.open(mailtoLink, "_blank");
  return { success: true, method: "mailto" };
}
