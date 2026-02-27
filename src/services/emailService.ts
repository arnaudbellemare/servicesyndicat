// Note: This service runs in browser context where hooks can't be used directly
// For React components, use the useLocale() hook

const EMAIL_API_URL = import.meta.env.VITE_EMAIL_API_URL;

export interface SendResult {
  success: boolean;
  method: "api" | "mailto";
}

export interface GrievanceAssignedEmailParams {
  memberEmail: string;
  memberName: string;
  grievanceId: string;
  grievanceType: string;
  stewardName: string;
  scheduledAt: string;
}

export interface DuesReminderEmailParams {
  memberEmail: string;
  memberName: string;
  amountDue: number;
  periodMonth: number;
  periodYear: number;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Bilingual templates
const templates = {
  grievanceAssigned: {
    subject: (grievanceId: string, isEn: boolean) =>
      isEn
        ? `Your union grievance has been assigned - ${grievanceId}`
        : `Votre plainte syndicale a été assignée - ${grievanceId}`,
    body: (
      memberName: string,
      grievanceType: string,
      stewardName: string,
      scheduledAt: string,
      isEn: boolean
    ) => {
      if (isEn) {
        return `Hello ${memberName},\n\nYour grievance (${grievanceType}) has been assigned to ${stewardName}.\n\nScheduled meeting date: ${formatDateTime(scheduledAt, isEn)}\n\nBest regards,\nThe union team`;
      }
      return `Bonjour ${memberName},\n\nVotre plainte (${grievanceType}) a été assignée à ${stewardName}.\n\nDate de rencontre prévue: ${formatDateTime(scheduledAt, isEn)}\n\nCordialement,\nL'équipe du syndicat`;
    },
  },
  duesReminder: {
    subject: (monthName: string, year: number, isEn: boolean) =>
      isEn
        ? `Union dues reminder - ${monthName} ${year}`
        : `Rappel de cotisation syndicale - ${monthName} ${year}`,
    body: (
      memberName: string,
      monthName: string,
      year: number,
      amountDue: number,
      isEn: boolean
    ) => {
      if (isEn) {
        return `Hello ${memberName},\n\nWe remind you that your union dues for ${monthName} ${year} are pending.\n\nAmount due: ${amountDue.toFixed(2)} $\n\nPlease regularize your situation.\n\nBest regards,\nThe union team`;
      }
      return `Bonjour ${memberName},\n\nNous vous rappelons que votre cotisation syndicale pour ${monthName} ${year} est en attente.\n\nMontant dû: ${amountDue.toFixed(2)} $\n\nMerci de régulariser votre situation.\n\nCordialement,\nL'équipe du syndicat`;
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

export async function sendGrievanceAssignedEmail(
  params: GrievanceAssignedEmailParams
): Promise<SendResult> {
  const isEn = typeof window !== "undefined" 
    ? localStorage.getItem("syndicat-language") === "en"
    : false;
    
  const subject = templates.grievanceAssigned.subject(params.grievanceId, isEn);
  const body = templates.grievanceAssigned.body(
    params.memberName,
    params.grievanceType,
    params.stewardName,
    params.scheduledAt,
    isEn
  );

  if (EMAIL_API_URL) {
    try {
      const response = await fetch(EMAIL_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: params.memberEmail,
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
  const mailtoLink = `mailto:${encodeURIComponent(params.memberEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.open(mailtoLink, "_blank");
  return { success: true, method: "mailto" };
}

export async function sendDuesReminderEmail(
  params: DuesReminderEmailParams
): Promise<SendResult> {
  const isEn = typeof window !== "undefined" 
    ? localStorage.getItem("syndicat-language") === "en"
    : false;
    
  const monthName = getMonthName(params.periodMonth, isEn);
  
  const subject = templates.duesReminder.subject(monthName, params.periodYear, isEn);
  const body = templates.duesReminder.body(
    params.memberName,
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
          to: params.memberEmail,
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
  const mailtoLink = `mailto:${encodeURIComponent(params.memberEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.open(mailtoLink, "_blank");
  return { success: true, method: "mailto" };
}
