import { jsPDF } from "jspdf";
import type { Grievance, GrievanceComment } from "../types/supabase";

interface ReportData {
  grievance: Grievance;
  comments: GrievanceComment[];
  language?: "fr" | "en";
}

// Translation helper
function t(fr: string, en: string, lang: "fr" | "en"): string {
  return lang === "en" ? en : fr;
}

// Get category label
function getCategoryLabel(category: string, lang: "fr" | "en"): string {
  const categories: Record<string, { fr: string; en: string }> = {
    termination: { fr: "Résiliation", en: "Termination" },
    discrimination: { fr: "Discrimination", en: "Discrimination" },
    harassment: { fr: "Harcèlement", en: "Harassment" },
    safety: { fr: "Sécurité", en: "Safety" },
    scheduling: { fr: "Horaire", en: "Scheduling" },
    pay: { fr: "Salaire", en: "Pay" },
    benefits: { fr: "Avantages sociaux", en: "Benefits" },
    other: { fr: "Autre", en: "Other" },
  };
  return categories[category]?.[lang] || category;
}

// Get priority label
function getPriorityLabel(priority: string, lang: "fr" | "en"): string {
  const priorities: Record<string, { fr: string; en: string }> = {
    urgent: { fr: "Urgente", en: "Urgent" },
    high: { fr: "Haute", en: "High" },
    medium: { fr: "Moyenne", en: "Medium" },
    low: { fr: "Basse", en: "Low" },
  };
  return priorities[priority]?.[lang] || priority;
}

// Get status label
function getStatusLabel(status: string, lang: "fr" | "en"): string {
  const statuses: Record<string, { fr: string; en: string }> = {
    submitted: { fr: "Soumise", en: "Submitted" },
    under_review: { fr: "En révision", en: "Under Review" },
    in_negotiation: { fr: "En négociation", en: "In Negotiation" },
    resolved: { fr: "Résolue", en: "Resolved" },
    closed: { fr: "Fermée", en: "Closed" },
  };
  return statuses[status]?.[lang] || status;
}

export function generateGrievanceReport(data: ReportData): jsPDF {
  const doc = new jsPDF();
  const { grievance, comments, language } = data;
  const lang = language || (localStorage.getItem("syndicat-language") as "fr" | "en") || "fr";

  // Title
  doc.setFontSize(20);
  doc.text(t("Rapport de Plainte Syndicale", "Union Grievance Report", lang), 20, 20);

  // Grievance ID
  doc.setFontSize(12);
  doc.text(`${t("Référence", "Reference", lang)}: ${grievance.id}`, 20, 35);
  doc.text(
    `${t("Date", "Date", lang)}: ${new Date(grievance.created_at).toLocaleDateString(lang === "en" ? "en-CA" : "fr-CA")}`,
    20,
    42
  );

  // Member Information
  doc.setFontSize(14);
  doc.text(t("Informations du membre", "Member Information", lang), 20, 55);
  doc.setFontSize(12);
  doc.text(`${t("Nom", "Name", lang)}: ${grievance.member_name}`, 20, 65);
  if (grievance.member_email) {
    doc.text(`${t("Courriel", "Email", lang)}: ${grievance.member_email}`, 20, 72);
  }
  if (grievance.member_phone) {
    doc.text(`${t("Téléphone", "Phone", lang)}: ${grievance.member_phone}`, 20, 79);
  }

  // Grievance Details
  doc.setFontSize(14);
  doc.text(t("Détails de la plainte", "Grievance Details", lang), 20, 95);
  doc.setFontSize(12);
  doc.text(`${t("Titre", "Title", lang)}: ${grievance.title}`, 20, 105);
  doc.text(
    `${t("Catégorie", "Category", lang)}: ${getCategoryLabel(grievance.category, lang)}`,
    20,
    112
  );
  doc.text(
    `${t("Priorité", "Priority", lang)}: ${getPriorityLabel(grievance.priority, lang)}`,
    20,
    119
  );
  doc.text(
    `${t("Statut", "Status", lang)}: ${getStatusLabel(grievance.status, lang)}`,
    20,
    126
  );

  // Description
  doc.setFontSize(14);
  doc.text(t("Description", "Description", lang), 20, 140);
  doc.setFontSize(10);
  const description = grievance.description || t("Aucune description", "No description", lang);
  const splitDescription = doc.splitTextToSize(description, 170);
  doc.text(splitDescription, 20, 150);

  // Comments section
  if (comments.length > 0) {
    let yPosition = 180;
    doc.setFontSize(14);
    doc.text(t("Commentaires", "Comments", lang), 20, yPosition);
    yPosition += 10;

    comments.forEach((comment, index) => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      doc.setFontSize(10);
      const date = new Date(comment.created_at).toLocaleString(lang === "en" ? "en-CA" : "fr-CA");
      doc.text(`${index + 1}. [${date}]`, 20, yPosition);
      yPosition += 5;
      const splitComment = doc.splitTextToSize(comment.body, 170);
      doc.text(splitComment, 20, yPosition);
      yPosition += splitComment.length * 5 + 5;
    });
  }

  return doc;
}

export function downloadGrievanceReport(data: ReportData): void {
  const doc = generateGrievanceReport(data);
  const lang = data.language || (localStorage.getItem("syndicat-language") as "fr" | "en") || "fr";
  const filename = lang === "en" 
    ? `grievance-${data.grievance.id}.pdf`
    : `plainte-${data.grievance.id}.pdf`;
  doc.save(filename);
}
