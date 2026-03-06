import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Card, Heading, Inset, Text } from "frosted-ui";
import { Button } from "../components/ui/Button";
import { useLocale } from "../i18n/LocaleProvider";
import {
  getCondoFee,
  formatPeriod,
  formatCurrency,
  formatDueDate,
  getPenaltyTypeLabel,
  subscribeToCondoFees,
  unsubscribeFromCondoFees
} from "../services/condoFeesService";
import { createCondoFeePaymentLink } from "../services/paymentService";
import { isPaymentConfigured } from "../lib/paymentConfig";
import type { CondoFee } from "../types/supabase";

export function CondoFeeDetailPage(): JSX.Element {
  const { t, language } = useLocale();
  const { feeId } = useParams<{ feeId: string }>();
  const [fee, setFee] = useState<CondoFee | null>(null);
  const [showPaymentInfo, setShowPaymentInfo] = useState(false);
  const [paymentLinkLoading, setPaymentLinkLoading] = useState(false);

  const fetchFee = () => {
    if (feeId) {
      getCondoFee(feeId).then(setFee);
    }
  };

  useEffect(() => {
    fetchFee();
  }, [feeId]);

  useEffect(() => {
    const channel = subscribeToCondoFees(() => {
      void fetchFee();
    });
    return () => {
      unsubscribeFromCondoFees(channel);
    };
  }, [feeId]);

  if (!feeId) {
    return (
      <section>
        <p>{t("Identifiant manquant", "Missing identifier")}</p>
        <Link to="/fees">{t("Retour aux frais", "Back to fees")}</Link>
      </section>
    );
  }

  if (!fee) {
    return (
      <section>
        <p>{t("Chargement...", "Loading...")}</p>
      </section>
    );
  }

  const lang = language === "en" ? "en" : "fr";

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

  return (
    <section className="stack fee-detail-page">
      <Link to="/fees" className="request-title-link fee-detail-back">
        ← {t("Retour aux frais de condo", "Back to condo fees")}
      </Link>

      <Heading size="6" className="fee-detail-period">
        {formatPeriod(fee.period_month, fee.period_year, lang)}
      </Heading>

      <section className="fee-detail-section" aria-labelledby="fee-amounts-heading">
        <Heading id="fee-amounts-heading" size="3" className="fee-section-heading">
          {t("Détail des montants", "Amount breakdown")}
        </Heading>
        <div className="fee-detail-grid">
          <DetailRow label={t("Base", "Base")} value={formatCurrency(fee.base_amount)} />
          {fee.special_assessment_amount > 0 && (
            <DetailRow
              label={t("Cotisation spéciale", "Special assessment")}
              value={formatCurrency(fee.special_assessment_amount)}
            />
          )}
          {fee.penalty_amount > 0 && (
            <>
              <DetailRow
                label={t("Pénalité", "Penalty")}
                value={<span className="text-warning">{formatCurrency(fee.penalty_amount)}</span>}
                highlight
              />
              {(fee.penalty_tenant_related || fee.penalty_type || fee.penalty_reason) && (
                <div className="fee-detail-note">
                  {fee.penalty_tenant_related && (
                    <Text size="2" color="gray">
                      {t("Due à un comportement du locataire", "Due to tenant behaviour")}
                    </Text>
                  )}
                  {(fee.penalty_type ?? fee.penalty_reason) && (
                    <Text size="2" color="gray">
                      {fee.penalty_type && getPenaltyTypeLabel(fee.penalty_type, lang)}
                      {fee.penalty_type && fee.penalty_reason ? ": " : ""}
                      {fee.penalty_reason ?? ""}
                    </Text>
                  )}
                </div>
              )}
            </>
          )}
          {fee.credit_amount > 0 && (
            <DetailRow
              label={t("Crédit", "Credit")}
              value={`-${formatCurrency(fee.credit_amount)}`}
            />
          )}
        </div>
      </section>

      <section className="fee-detail-section fee-detail-summary" aria-labelledby="fee-summary-heading">
        <Heading id="fee-summary-heading" size="3" className="fee-section-heading">
          {t("Récapitulatif", "Summary")}
        </Heading>
        <div className="fee-detail-grid">
          <DetailRow label={t("Total", "Total")} value={formatCurrency(fee.total_amount)} />
          <DetailRow label={t("Payé", "Paid")} value={formatCurrency(fee.amount_paid)} />
          <DetailRow
            label={t("Solde", "Balance")}
            value={
              <span className={fee.balance > 0 ? "text-warning" : undefined}>
                {formatCurrency(fee.balance)}
              </span>
            }
            highlight={fee.balance > 0}
          />
        </div>
      </section>

      <section className="fee-detail-section" aria-labelledby="fee-info-heading">
        <Heading id="fee-info-heading" size="3" className="fee-section-heading">
          {t("Informations", "Details")}
        </Heading>
        <div className="fee-detail-grid">
          <DetailRow
            label={t("Échéance", "Due date")}
            value={formatDueDate(fee.due_date, lang)}
          />
          {fee.notes && (
            <div className="fee-detail-note fee-detail-note--full">
              <span className="fee-detail-label">{t("Notes", "Notes")}</span>
              <Text size="2" color="gray">
                {fee.notes}
              </Text>
            </div>
          )}
        </div>
      </section>

      {fee.balance > 0 && (
        <section className="fee-detail-section fee-detail-payment" aria-labelledby="fee-payment-heading">
          <Heading id="fee-payment-heading" size="3" className="fee-section-heading">
            {t("Paiement", "Payment")}
          </Heading>
          {isPaymentConfigured && (
            <Button
              variant="primary"
              disabled={paymentLinkLoading}
              onClick={async () => {
                if (!feeId || !fee) return;
                setPaymentLinkLoading(true);
                try {
                  const result = await createCondoFeePaymentLink(
                    feeId,
                    fee.balance,
                    `${formatPeriod(fee.period_month, fee.period_year, lang)} – ${formatCurrency(fee.balance)}`
                  );
                  if (result?.url) window.location.href = result.url;
                } finally {
                  setPaymentLinkLoading(false);
                }
              }}
            >
              {paymentLinkLoading ? t("Préparation...", "Preparing...") : t("Payer en ligne", "Pay online")}
            </Button>
          )}
          <Button variant={isPaymentConfigured ? "secondary" : "primary"} onClick={() => setShowPaymentInfo(!showPaymentInfo)}>
            {showPaymentInfo ? t("Masquer les options", "Hide options") : t("Payer", "Pay")}
          </Button>
          {showPaymentInfo && (
            <Card variant="surface" className="fee-payment-options">
              <Inset side="all" p="current">
                <Text size="2" weight="bold" style={{ display: "block", marginBottom: "0.5rem" }}>
                  {t("Options de paiement", "Payment options")}
                </Text>
                <ul className="fee-payment-list">
                  <li>
                    <Link to="/fees/paiement-preautorise" style={{ fontWeight: 500 }}>
                      {t("Prélèvement préautorisé (chèque annulé)", "Pre-authorized payment (void cheque)")}
                    </Link>
                    <Text size="2" color="gray" style={{ display: "block", marginTop: 0 }}>
                      {t("Débiter automatiquement à chaque échéance.", "Automatic debit on each due date.")}
                    </Text>
                  </li>
                  <li>
                    <Text size="2">
                      {t("Virement bancaire – coordonnées fournies par le gestionnaire", "Bank transfer – details provided by the manager")}
                    </Text>
                  </li>
                  <li>
                    <Text size="2">
                      {t("Chèque à l'ordre du syndicat – envoyé à l'adresse du gestionnaire", "Cheque payable to the syndicate – mailed to the manager's address")}
                    </Text>
                  </li>
                </ul>
                <Text size="2" color="gray" style={{ marginTop: "0.75rem" }}>
                  {t("Contactez le gestionnaire pour les coordonnées précises.", "Contact the manager for exact payment details.")}
                </Text>
              </Inset>
            </Card>
          )}
          <Text size="2" color="gray" className="fee-payment-hint">
            {isPaymentConfigured
              ? t("Ou utilisez virement bancaire ou chèque. Contactez le gestionnaire pour les coordonnées.", "Or use bank transfer or cheque. Contact the manager for details.")
              : t("Pour régler votre solde : virement bancaire ou chèque. Le paiement en ligne sera disponible prochainement.", "To pay your balance: bank transfer or cheque. Online payment will be available soon.")}
          </Text>
        </section>
      )}
    </section>
  );
}
