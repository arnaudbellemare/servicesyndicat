import { useEffect, useMemo, useState } from "react";
import { CreditCard, ArrowLeft } from "lucide-react";
import { Button } from "../components/ui/Button";
import { useNavigate } from "react-router-dom";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Modal } from "../components/Modal";
import { useLocale } from "../i18n/LocaleProvider";
import {
  calculateDuesSummary,
  formatCurrency,
  formatPeriod,
  listDues,
  subscribeToDues,
  unsubscribeFromDues,
  recordPayment
} from "../services/duesService";
import type { DuesStatus, MemberDues, MemberDuesPaymentMethod } from "../types/supabase";

const statuses: { value: DuesStatus | "all"; labelFr: string; labelEn: string }[] = [
  { value: "all", labelFr: "Tous statuts", labelEn: "All statuses" },
  { value: "paid", labelFr: "Payé", labelEn: "Paid" },
  { value: "partial", labelFr: "Partiel", labelEn: "Partial" },
  { value: "pending", labelFr: "En attente", labelEn: "Pending" },
  { value: "overdue", labelFr: "En retard", labelEn: "Overdue" },
  { value: "waived", labelFr: "Exonéré", labelEn: "Waived" }
];

const statusClasses: Record<DuesStatus, string> = {
  paid: "status-paid",
  partial: "status-partial",
  pending: "status-pending",
  overdue: "status-overdue",
  waived: "status-waived"
};

const paymentMethods: { value: MemberDuesPaymentMethod; labelFr: string; labelEn: string }[] = [
  { value: "direct_deposit", labelFr: "Dépôt direct", labelEn: "Direct deposit" },
  { value: "cheque", labelFr: "Chèque", labelEn: "Cheque" },
  { value: "cash", labelFr: "Espèces", labelEn: "Cash" }
];

export function DuesPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const dateLocale = language === "fr" ? "fr-CA" : "en-CA";
  const [dues, setDues] = useState<MemberDues[]>([]);
  const [statusFilter, setStatusFilter] = useState<DuesStatus | "all">("all");
  const [isLoading, setIsLoading] = useState(true);

  // Modal state
  const [selectedDue, setSelectedDue] = useState<MemberDues | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<MemberDuesPaymentMethod>("direct_deposit");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const fetchDues = async () => {
    const result = await listDues({
      status: statusFilter === "all" ? undefined : statusFilter
    });
    setDues(result);
  };

  useEffect(() => {
    setIsLoading(true);
    void fetchDues().finally(() => setIsLoading(false));
  }, [statusFilter]);

  useEffect(() => {
    const channel = subscribeToDues(() => {
      void fetchDues();
    });
    return () => unsubscribeFromDues(channel);
  }, [statusFilter]);

  const summary = useMemo(() => calculateDuesSummary(dues), [dues]);

  const getStatusLabel = (stat: typeof statuses[0]) =>
    language === "en" ? stat.labelEn : stat.labelFr;

  const formatStatus = (status: DuesStatus) => {
    const statusConfig = statuses.find(s => s.value === status);
    return statusConfig ? getStatusLabel(statusConfig) : status;
  };

  return (
    <section className="stack">
      <div className="row spread align-center" style={{ marginBottom: "1rem" }}>
        <p className="section-label-yucca" style={{ margin: 0 }}>{t("Cotisations", "Dues")}</p>
        <Button variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
          {t("Retour", "Back")}
        </Button>
      </div>
      <header className="page-header">
        <h1 className="page-header-title">{t("Cotisations", "Dues")}</h1>
        <p className="page-header-subtitle">{t("Gestion des cotisations syndicales", "Manage union dues")}</p>
      </header>

      <Card className="dues-summary">
        <div className="summary-grid">
          <div className="summary-item">
            <span className="summary-label">{t("Total dû", "Total due")}</span>
            <span className="summary-value">{formatCurrency(summary.totalDue)}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">{t("Total payé", "Total paid")}</span>
            <span className="summary-value">{formatCurrency(summary.totalPaid)}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">{t("Reste à payer", "Outstanding")}</span>
            <span className="summary-value">{formatCurrency(summary.totalOutstanding)}</span>
          </div>
          <div className="summary-item overdue">
            <span className="summary-label">{t("En retard", "Overdue")}</span>
            <span className="summary-value">{formatCurrency(summary.totalOverdue)}</span>
          </div>
        </div>
      </Card>

      <Card className="filters">
        <select
          className="input"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as DuesStatus | "all")}
        >
          {statuses.map((stat) => (
            <option key={stat.value} value={stat.value}>
              {getStatusLabel(stat)}
            </option>
          ))}
        </select>
      </Card>

      {isLoading ? <p>{t("Chargement...", "Loading...")}</p> : null}

      <div className="dues-list">
        {dues.map((due) => (
          <Card key={due.id} className="dues-row">
            <div>
              <h3>{formatPeriod(due.period_month, due.period_year)}</h3>
              <p>{t("Montant dû:", "Amount due:")} {formatCurrency(due.amount_due)}</p>
              {due.amount_paid > 0 && (
                <p className="muted">{t("Payé:", "Paid:")} {formatCurrency(due.amount_paid)}</p>
              )}
            </div>
            <span className={`dues-status ${statusClasses[due.status]}`}>
              {formatStatus(due.status)}
            </span>
            {due.payment_date && (
              <span className="payment-date">
                {new Date(due.payment_date).toLocaleDateString(dateLocale)}
              </span>
            )}
            {(due.status === "pending" || due.status === "partial" || due.status === "overdue") && (
              <Button 
                variant="primary"
                onClick={() => {
                  setSelectedDue(due);
                  setPaymentAmount(String(due.amount_due - due.amount_paid));
                  setPaymentMethod("direct_deposit");
                  setPaymentSuccess(false);
                  setPaymentError(null);
                }}
                icon={<CreditCard size={16} />}
              >
                {t("Payer", "Pay")}
              </Button>
            )}
          </Card>
        ))}
      </div>

      {!isLoading && dues.length === 0 && (
        <Card className="empty-state">
          <p>{t("Aucune cotisation trouvée.", "No dues found.")}</p>
        </Card>
      )}

      {/* Payment Modal */}
      <Modal
        isOpen={!!selectedDue}
        onClose={() => {
          setSelectedDue(null);
          setPaymentSuccess(false);
          setPaymentError(null);
        }}
        title={t("Effectuer un paiement", "Make a payment")}
        size="md"
      >
        {selectedDue && (
          <div className="stack">
            <div className="payment-summary">
              <h4>{formatPeriod(selectedDue.period_month, selectedDue.period_year)}</h4>
              <div className="payment-amounts">
                <div className="payment-row">
                  <span>{t("Montant dû:", "Amount due:")}</span>
                  <strong>{formatCurrency(selectedDue.amount_due)}</strong>
                </div>
                <div className="payment-row">
                  <span>{t("Déjà payé:", "Already paid:")}</span>
                  <strong>{formatCurrency(selectedDue.amount_paid)}</strong>
                </div>
                <div className="payment-row total">
                  <span>{t("Reste à payer:", "Remaining:")}</span>
                  <strong>{formatCurrency(selectedDue.amount_due - selectedDue.amount_paid)}</strong>
                </div>
              </div>
            </div>

            {!paymentSuccess ? (
              <form 
                className="payment-form stack"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setIsSubmitting(true);
                  setPaymentError(null);
                  
                  try {
                    const amount = parseFloat(paymentAmount);
                    if (isNaN(amount) || amount <= 0) {
                      throw new Error(t("Montant invalide", "Invalid amount"));
                    }
                    if (amount > selectedDue.amount_due - selectedDue.amount_paid) {
                      throw new Error(t("Le montant dépasse le solde restant", "Amount exceeds remaining balance"));
                    }
                    
                    await recordPayment(selectedDue.id, amount, paymentMethod);
                    
                    // Update local state
                    setDues(prev => prev.map(d => 
                      d.id === selectedDue.id 
                        ? { 
                            ...d, 
                            amount_paid: d.amount_paid + amount,
                            status: d.amount_paid + amount >= d.amount_due ? "paid" : "partial",
                            payment_date: new Date().toISOString().split("T")[0],
                            payment_method: paymentMethod
                          }
                        : d
                    ));
                    
                    setPaymentSuccess(true);
                  } catch (err) {
                    setPaymentError(err instanceof Error ? err.message : t("Erreur lors du paiement", "Payment error"));
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
              >
                <div className="field">
                  <label htmlFor="payment-amount">{t("Montant à payer", "Amount to pay")} *</label>
                  <Input
                    id="payment-amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    max={selectedDue.amount_due - selectedDue.amount_paid}
                    required
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    placeholder="0.00"
                  />
                </div>

                <div className="field">
                  <label htmlFor="payment-method">{t("Mode de paiement", "Payment method")} *</label>
                  <select
                    id="payment-method"
                    className="input"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as MemberDuesPaymentMethod)}
                    required
                  >
                    {paymentMethods.map((method) => (
                      <option key={method.value} value={method.value}>
                        {language === "en" ? method.labelEn : method.labelFr}
                      </option>
                    ))}
                  </select>
                </div>

                {paymentError && (
                  <p className="feedback-error">{paymentError}</p>
                )}

                <div className="modal-footer">
                  <Button 
                    type="button" 
                    variant="secondary" 
                    onClick={() => setSelectedDue(null)}
                    disabled={isSubmitting}
                  >
                    {t("Annuler", "Cancel")}
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? t("Traitement...", "Processing...") : t("Confirmer le paiement", "Confirm payment")}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="payment-success">
                <p className="feedback-ok">
                  {t("Paiement enregistré avec succès! Un reçu vous sera envoyé par courriel.",
                     "Payment recorded successfully! A receipt will be sent to you by email.")}
                </p>
                <div className="modal-footer">
                  <Button onClick={() => setSelectedDue(null)}>
                    {t("Fermer", "Close")}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </section>
  );
}
