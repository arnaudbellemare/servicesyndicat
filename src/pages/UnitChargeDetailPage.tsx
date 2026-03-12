/**
 * Unit Charge Detail Page
 * Supplier invoice charged to co-owner (e.g. plumber, repairs).
 * Manager assigns in ManagerSyndicat; co-owner pays here.
 * If PPA is set up, payment can be taken directly from their account.
 */

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Heading } from "../components/ui/Heading";
import { Text } from "../components/ui/Text";
import { Button } from "../components/ui/Button";
import { FileText, ExternalLink } from "lucide-react";
import { useLocale } from "../i18n/LocaleProvider";
import {
  getUnitCharge,
  subscribeToUnitCharges,
  unsubscribeFromUnitCharges
} from "../services/unitChargesService";
import { createUnitChargePaymentLink } from "../services/paymentService";
import { payUnitChargeViaPpa } from "../services/padCollectionService";
import { getPPAForUnit } from "../services/preAuthorizedPaymentService";
import { isPaymentConfigured } from "../lib/paymentConfig";
import { isCollectionApiConfigured } from "../services/padCollectionService";
import type { UnitCharge } from "../types/supabase";

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD" }).format(n);

const DetailRow = ({
  label,
  value,
  highlight = false
}: {
  label: string;
  value: ReactNode;
  highlight?: boolean;
}) => (
  <div className="fee-detail-row">
    <span className="fee-detail-label">{label}</span>
    <span className={highlight ? "fee-detail-value fee-detail-value--highlight" : "fee-detail-value"}>
      {value}
    </span>
  </div>
);

export function UnitChargeDetailPage(): JSX.Element {
  const { t } = useLocale();
  const navigate = useNavigate();
  const { chargeId } = useParams<{ chargeId: string }>();
  const [charge, setCharge] = useState<UnitCharge | null>(null);
  const [hasPpa, setHasPpa] = useState(false);
  const [paymentLinkLoading, setPaymentLinkLoading] = useState(false);
  const [ppaLoading, setPpaLoading] = useState(false);

  const fetchCharge = () => {
    if (chargeId) getUnitCharge(chargeId).then(setCharge);
  };

  useEffect(() => {
    fetchCharge();
  }, [chargeId]);

  useEffect(() => {
    const channel = subscribeToUnitCharges(() => {
      void fetchCharge();
    });
    return () => {
      unsubscribeFromUnitCharges(channel);
    };
  }, [chargeId]);

  useEffect(() => {
    if (charge?.unit_id) {
      getPPAForUnit(charge.unit_id).then((ppa) =>
        setHasPpa(Boolean(ppa && ppa.status === "active"))
      );
    }
  }, [charge?.unit_id]);

  if (!chargeId) {
    return (
      <section>
        <p>{t("Identifiant manquant", "Missing identifier")}</p>
        <Link to="/fees">{t("Retour aux frais", "Back to fees")}</Link>
      </section>
    );
  }

  if (!charge) {
    return (
      <section>
        <p>{t("Chargement...", "Loading...")}</p>
      </section>
    );
  }

  const isPending = charge.status === "pending";

  return (
    <section className="stack fee-detail-page">
      <div className="row spread align-center">
        <Heading size="6" className="fee-detail-period" style={{ margin: 0 }}>
          {charge.vendor_name}
        </Heading>
        <Button variant="ghost" onClick={() => navigate("/fees")}>
          {t("Retour", "Back")}
        </Button>
      </div>

      <section className="fee-detail-section" aria-labelledby="charge-summary-heading">
        <Heading id="charge-summary-heading" size="3" className="fee-section-heading">
          {t("Facture fournisseur imputée à votre unité", "Supplier invoice charged to your unit")}
        </Heading>
        <div className="fee-detail-grid">
          <DetailRow label={t("Fournisseur", "Vendor")} value={charge.vendor_name} />
          <DetailRow
            label={t("Montant", "Amount")}
            value={
              <span className={isPending ? "text-warning" : undefined}>
                {formatCurrency(charge.amount)}
              </span>
            }
            highlight={isPending}
          />
          <DetailRow
            label={t("Statut", "Status")}
            value={
              charge.status === "paid"
                ? t("Payé", "Paid")
                : charge.status === "cancelled"
                ? t("Annulé", "Cancelled")
                : t("En attente", "Pending")
            }
          />
        </div>
      </section>

      {charge.description && (
        <section className="fee-detail-section">
          <Heading size="3" className="fee-section-heading">
            {t("Description", "Description")}
          </Heading>
          <Text size="2" color="gray">
            {charge.description}
          </Text>
        </section>
      )}

      {charge.report_notes && (
        <section className="fee-detail-section">
          <Heading size="3" className="fee-section-heading">
            {t("Rapport du gestionnaire", "Manager report")}
          </Heading>
          <Text size="2" color="gray">
            {charge.report_notes}
          </Text>
        </section>
      )}

      {charge.invoice_document_url && (
        <section className="fee-detail-section">
          <Heading size="3" className="fee-section-heading">
            {t("Facture", "Invoice")}
          </Heading>
          <a
            href={charge.invoice_document_url}
            target="_blank"
            rel="noopener noreferrer"
            className="fee-invoice-link"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}
          >
            <FileText size={18} aria-hidden />
            {t("Voir la facture PDF", "View invoice PDF")}
            <ExternalLink size={14} aria-hidden />
          </a>
        </section>
      )}

      {isPending && (
        <section className="fee-detail-section fee-detail-payment" aria-labelledby="charge-payment-heading">
          <Heading id="charge-payment-heading" size="3" className="fee-section-heading">
            {t("Paiement", "Payment")}
          </Heading>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "0.75rem" }}>
            {isPaymentConfigured && (
              <Button
                variant="primary"
                disabled={paymentLinkLoading}
                onClick={async () => {
                  if (!charge) return;
                  setPaymentLinkLoading(true);
                  try {
                    const result = await createUnitChargePaymentLink(
                      charge.id,
                      charge.amount,
                      `${charge.vendor_name} – ${formatCurrency(charge.amount)}`
                    );
                    if (result?.url) window.location.href = result.url;
                  } finally {
                    setPaymentLinkLoading(false);
                  }
                }}
              >
                {paymentLinkLoading
                  ? t("Préparation...", "Preparing...")
                  : t("Payer en ligne", "Pay online")}
              </Button>
            )}
            {hasPpa && isCollectionApiConfigured && (
              <Button
                variant="primary"
                disabled={ppaLoading}
                onClick={async () => {
                  if (!charge) return;
                  setPpaLoading(true);
                  try {
                    await payUnitChargeViaPpa(
                      charge.id,
                      charge.unit_id,
                      charge.building_id,
                      charge.amount
                    );
                    setCharge({ ...charge, status: "paid" });
                  } catch (err) {
                    alert(err instanceof Error ? err.message : t("Erreur", "Error"));
                  } finally {
                    setPpaLoading(false);
                  }
                }}
              >
                {ppaLoading
                  ? t("Débit en cours...", "Debiting...")
                  : t("Débiter via PPA", "Pay via PPA (pre-authorized debit)")}
              </Button>
            )}
          </div>
          <Text size="2" color="gray" className="fee-payment-hint">
            {hasPpa && isCollectionApiConfigured
              ? t(
                  "Vous avez un prélèvement préautorisé configuré. Vous pouvez débiter directement ou payer en ligne.",
                  "You have PPA set up. You can debit directly or pay online."
                )
              : !hasPpa
              ? t(
                  "Configurez un prélèvement préautorisé pour être débité automatiquement, ou payez en ligne.",
                  "Set up pre-authorized payment to be debited automatically, or pay online."
                )
              : t(
                  "Contactez le gestionnaire pour les options de paiement.",
                  "Contact the manager for payment options."
                )}
          </Text>
          {!hasPpa && (
            <Link to="/fees/paiement-preautorise" style={{ display: "inline-block", marginTop: "0.5rem" }}>
              <Button variant="secondary" size="sm">
                {t("Configurer le prélèvement préautorisé", "Set up pre-authorized payment")}
              </Button>
            </Link>
          )}
        </section>
      )}
    </section>
  );
}
