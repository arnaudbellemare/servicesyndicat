import { jsPDF } from "jspdf";
import type { CondoFee } from "../types/supabase";
import type { CondoFeeSummary } from "../services/condoFeesService";
import { formatPeriod, formatCurrency, formatDueDate, getFeeStatusLabel } from "../services/condoFeesService";

export interface AccountStatementData {
  unitId: string;
  fees: CondoFee[];
  summary: CondoFeeSummary;
  language?: "fr" | "en";
}

function t(fr: string, en: string, lang: "fr" | "en"): string {
  return lang === "en" ? en : fr;
}

export function generateAccountStatementPDF(data: AccountStatementData): jsPDF {
  const doc = new jsPDF();
  const { unitId, fees, summary, language } = data;
  const lang = language ?? "fr";

  let y = 20;

  // Title
  doc.setFontSize(18);
  doc.text(t("Relevé de compte", "Account Statement", lang), 20, y);
  y += 12;

  // Date and unit
  doc.setFontSize(10);
  doc.text(
    `${t("Date", "Date", lang)}: ${new Date().toLocaleDateString(lang === "en" ? "en-CA" : "fr-CA", {
      day: "numeric",
      month: "long",
      year: "numeric"
    })}`,
    20,
    y
  );
  y += 6;
  doc.text(`${t("Unité", "Unit", lang)}: ${unitId}`, 20, y);
  y += 12;

  // Summary section
  doc.setFontSize(12);
  doc.text(t("Résumé", "Summary", lang), 20, y);
  y += 8;
  doc.setFontSize(10);
  doc.text(
    `${t("Total facturé", "Total billed", lang)}: ${formatCurrency(summary.totalBilled)}`,
    20,
    y
  );
  y += 6;
  doc.text(
    `${t("Total payé", "Total paid", lang)}: ${formatCurrency(summary.totalPaid)}`,
    20,
    y
  );
  y += 6;
  doc.text(
    `${t("Solde à payer", "Balance due", lang)}: ${formatCurrency(summary.totalBalance)}`,
    20,
    y
  );
  y += 6;
  doc.text(
    `${t("Pénalités", "Penalties", lang)}: ${formatCurrency(summary.totalPenalties)}`,
    20,
    y
  );
  y += 14;

  // Fees table header
  doc.setFontSize(12);
  doc.text(t("Détail des échéances", "Fee Details", lang), 20, y);
  y += 8;

  if (fees.length === 0) {
    doc.setFontSize(10);
    doc.text(t("Aucune échéance.", "No fees.", lang), 20, y);
    return doc;
  }

  doc.setFontSize(9);
  const colPeriod = 20;
  const colDue = 65;
  const colStatus = 95;
  const colAmount = 125;
  const colBalance = 160;

  // Table headers
  doc.setFont("helvetica", "bold");
  doc.text(t("Période", "Period", lang), colPeriod, y);
  doc.text(t("Échéance", "Due", lang), colDue, y);
  doc.text(t("Statut", "Status", lang), colStatus, y);
  doc.text(t("Montant", "Amount", lang), colAmount, y);
  doc.text(t("Solde", "Balance", lang), colBalance, y);
  y += 6;
  doc.setFont("helvetica", "normal");

  for (const fee of fees) {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    doc.text(formatPeriod(fee.period_month, fee.period_year, lang), colPeriod, y);
    doc.text(formatDueDate(fee.due_date, lang), colDue, y);
    doc.text(getFeeStatusLabel(fee.status, lang), colStatus, y);
    doc.text(formatCurrency(fee.total_amount), colAmount, y);
    doc.text(formatCurrency(fee.balance), colBalance, y);
    y += 6;
  }

  return doc;
}

export function downloadAccountStatementPDF(data: AccountStatementData): void {
  const doc = generateAccountStatementPDF(data);
  const lang = data.language ?? "fr";
  const filename =
    lang === "en"
      ? `account-statement-${data.unitId}-${new Date().toISOString().slice(0, 10)}.pdf`
      : `releve-compte-${data.unitId}-${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(filename);
}
