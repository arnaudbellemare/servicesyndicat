import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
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
    <section className="fee-detail-page">
      <Link to="/fees" className="detail-back fee-detail-back">
        ← {t("Retour aux frais de condo", "Back to condo fees")}
      </Link>

      <header className="detail-page-header">
        <p className="section-label-yucca">{t("Cotisation", "Fee")}</p>
        <h1 className="detail-title fee-detail-period">
          {formatPeriod(fee.period_month, fee.period_year, lang)}
        </h1>
      </header>

      <div className="fee-detail-cards">
        <div className="detail-card" aria-labelledby="fee-amounts-heading">
          <h2 id="fee-amounts-heading" className="detail-card-label">
          {t("Détail des montants", "Amount breakdown")}
          </h2>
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
                  <p className="fee-detail-note-text">
                    {fee.penalty_tenant_related && (
                      <>{t("Due à un comportement du locataire.", "Due to tenant behaviour.")} </>
                    )}
                    {(fee.penalty_type ?? fee.penalty_reason) && (
                      <>
                        {fee.penalty_type && getPenaltyTypeLabel(fee.penalty_type, lang)}
                        {fee.penalty_type && fee.penalty_reason ? ": " : ""}
                        {fee.penalty_reason ?? ""}
                      </>
                    )}
                  </p>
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
        </div>

        <div className="detail-card fee-detail-summary" aria-labelledby="fee-summary-heading">
          <h2 id="fee-summary-heading" className="detail-card-label">
            {t("Récapitulatif", "Summary")}
          </h2>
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
        </div>

        <div className="detail-card" aria-labelledby="fee-info-heading">
          <h2 id="fee-info-heading" className="detail-card-label">
            {t("Informations", "Details")}
          </h2>
        <div className="fee-detail-grid">
          <DetailRow
            label={t("Échéance", "Due date")}
            value={formatDueDate(fee.due_date, lang)}
          />
          {fee.notes && (
            <div className="fee-detail-note fee-detail-note--full">
              <span className="fee-detail-label">{t("Notes", "Notes")}</span>
              <p className="fee-detail-note-text">{fee.notes}</p>
            </div>
          )}
        </div>
        </div>

      {fee.balance > 0 && (
        <div className="detail-card fee-detail-payment" aria-labelledby="fee-payment-heading">
          <h2 id="fee-payment-heading" className="detail-card-label">
            {t("Paiement", "Payment")}
          </h2>
          <div className="fee-detail-payment-actions">
          {isPaymentConfigured && (
            <button
              type="button"
              className="detail-cta-btn"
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
            </button>
          )}
          <button
            type="button"
            className={isPaymentConfigured ? "locataire-upload-btn" : "detail-cta-btn"}
            onClick={() => setShowPaymentInfo(!showPaymentInfo)}
          >
            {showPaymentInfo ? t("Masquer les options", "Hide options") : t("Payer", "Pay")}
          </button>
          {showPaymentInfo && (
            <div className="fee-payment-options">
              <p className="fee-payment-options-title">
                {t("Options de paiement", "Payment options")}
              </p>
              <ul className="fee-payment-list">
                <li>
                  <Link to="/fees/paiement-preautorise" className="fee-payment-link">
                    {t("Prélèvement préautorisé (chèque annulé)", "Pre-authorized payment (void cheque)")}
                  </Link>
                  <span className="fee-payment-desc">
                    {t("Débiter automatiquement à chaque échéance.", "Automatic debit on each due date.")}
                  </span>
                </li>
                <li>
                  {t("Virement bancaire – coordonnées fournies par le gestionnaire", "Bank transfer – details provided by the manager")}
                </li>
                <li>
                  {t("Chèque à l'ordre du syndicat – envoyé à l'adresse du gestionnaire", "Cheque payable to the syndicate – mailed to the manager's address")}
                </li>
              </ul>
              <p className="fee-payment-desc">
                {t("Contactez le gestionnaire pour les coordonnées précises.", "Contact the manager for exact payment details.")}
              </p>
            </div>
          )}
          <p className="fee-payment-hint">
            {isPaymentConfigured
              ? t("Ou utilisez virement bancaire ou chèque. Contactez le gestionnaire pour les coordonnées.", "Or use bank transfer or cheque. Contact the manager for details.")
              : t("Pour régler votre solde : virement bancaire ou chèque. Le paiement en ligne sera disponible prochainement.", "To pay your balance: bank transfer or cheque. Online payment will be available soon.")}
          </p>
          </div>
        </div>
      )}
      </div>
    </section>
  );
}
