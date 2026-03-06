/**
 * Paid services config – Notary documents, Attestation, FOB access.
 * Amounts and procedures; SquareUp invoice sent by email; manager notified.
 */

export type PaidServiceType = "notary_documents" | "attestation" | "fob_access";

export interface PaidServiceDefinition {
  type: PaidServiceType;
  amount: number;
  labelFr: string;
  labelEn: string;
  procedureFr: string;
  procedureEn: string;
  descriptionFr: string;
  descriptionEn: string;
}

export const PAID_SERVICES: PaidServiceDefinition[] = [
  {
    type: "notary_documents",
    amount: 150,
    labelFr: "Documents notariés (vente)",
    labelEn: "Notary documents (sale)",
    descriptionFr: "Demande de documents pour la vente de votre unité",
    descriptionEn: "Request documents for selling your unit",
    procedureFr:
      "1. Soumettez votre demande ci-dessous.\n2. Vous recevrez une facture Square par courriel.\n3. Effectuez le paiement en ligne.\n4. Le gestionnaire sera notifié et transmettra les documents à votre notaire.",
    procedureEn:
      "1. Submit your request below.\n2. You will receive a Square invoice by email.\n3. Complete the payment online.\n4. The manager will be notified and will send the documents to your notary."
  },
  {
    type: "attestation",
    amount: 75,
    labelFr: "Attestation",
    labelEn: "Attestation",
    descriptionFr: "Demande d'attestation (conformité, cotisations, etc.)",
    descriptionEn: "Request for attestation (compliance, fees, etc.)",
    procedureFr:
      "1. Soumettez votre demande avec les détails requis.\n2. Vous recevrez une facture Square par courriel.\n3. Effectuez le paiement en ligne.\n4. Le gestionnaire préparera et vous enverra l'attestation.",
    procedureEn:
      "1. Submit your request with the required details.\n2. You will receive a Square invoice by email.\n3. Complete the payment online.\n4. The manager will prepare and send you the attestation."
  },
  {
    type: "fob_access",
    amount: 50,
    labelFr: "Clé FOB additionnelle",
    labelEn: "Additional FOB access",
    descriptionFr: "Demande d'accès FOB supplémentaire pour votre unité",
    descriptionEn: "Request for additional FOB access for your unit",
    procedureFr:
      "1. Sélectionnez le nombre de FOB souhaités.\n2. Soumettez votre demande.\n3. Vous recevrez une facture Square par courriel.\n4. Effectuez le paiement en ligne.\n5. Le gestionnaire placera vos FOB dans l'Expedibox du hall. Vous recevrez un code pour les retirer.",
    procedureEn:
      "1. Select the number of FOBs needed.\n2. Submit your request.\n3. You will receive a Square invoice by email.\n4. Complete the payment online.\n5. The manager will place your FOBs in the lobby Expedibox. You will receive a code to pick them up."
  }
];

export function getPaidService(type: PaidServiceType): PaidServiceDefinition | undefined {
  return PAID_SERVICES.find((s) => s.type === type);
}

export function formatAmount(amount: number, lang: "fr" | "en"): string {
  return new Intl.NumberFormat(lang === "fr" ? "fr-CA" : "en-CA", {
    style: "currency",
    currency: "CAD"
  }).format(amount);
}
