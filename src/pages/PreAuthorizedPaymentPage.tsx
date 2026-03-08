import { useEffect, useState, ChangeEvent } from "react";
import { Link } from "react-router-dom";
import { Card, Inset } from "../components/ui/Card";
import { Field } from "../components/ui/Field";
import { Text } from "../components/ui/Text";
import { CreditCard, CheckCircle } from "lucide-react";
import { useAuth } from "../lib/auth";
import { useLocale } from "../i18n/LocaleProvider";
import { BackToHome } from "../components/BackToHome";
import { Button } from "../components/ui/Button";
import {
  getPPAForUnit,
  setupPPA,
  cancelPPA,
  isPadConfigured,
  type PreAuthorizedPaymentMethod
} from "../services/preAuthorizedPaymentService";

export function PreAuthorizedPaymentPage(): JSX.Element {
  const { t, language } = useLocale();
  const { permissions } = useAuth();
  const [ppa, setPpa] = useState<PreAuthorizedPaymentMethod | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const unitIds = [
    ...(permissions?.ownedUnits ?? []),
    ...(permissions?.rentedUnits ?? [])
  ];
  const primaryUnitId = unitIds[0];

  const [institutionNumber, setInstitutionNumber] = useState("");
  const [transitNumber, setTransitNumber] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [voidChequeFile, setVoidChequeFile] = useState<File | null>(null);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const lang = language === "en" ? "en" : "fr";

  useEffect(() => {
    if (!primaryUnitId) {
      setLoading(false);
      return;
    }
    getPPAForUnit(primaryUnitId)
      .then(setPpa)
      .catch(() => setPpa(null))
      .finally(() => setLoading(false));
  }, [primaryUnitId]);

  const handleSetup = async () => {
    if (!primaryUnitId || !institutionNumber || !transitNumber || !accountNumber || !agreeTerms) {
      setError(t("Remplissez tous les champs et acceptez l'entente.", "Fill all fields and accept the agreement."));
      return;
    }
    if (institutionNumber.length !== 3 || transitNumber.length !== 5) {
      setError(
        lang === "fr"
          ? "Numéro d'institution: 3 chiffres. Numéro de transit: 5 chiffres."
          : "Institution: 3 digits. Transit: 5 digits."
      );
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const result = await setupPPA({
        unitId: primaryUnitId,
        institutionNumber,
        transitNumber,
        accountNumber,
        voidChequeFile: voidChequeFile ?? undefined
      });
      setPpa(result);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Erreur", "Error"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    if (!primaryUnitId || !ppa) return;
    if (!confirm(t("Annuler le prélèvement préautorisé?", "Cancel pre-authorized payment?"))) return;
    setSubmitting(true);
    setError(null);
    try {
      await cancelPPA(primaryUnitId);
      setPpa(null);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Erreur", "Error"));
    } finally {
      setSubmitting(false);
    }
  };

  if (!primaryUnitId) {
    return (
      <section className="stack">
        <BackToHome to="/fees" labelFr="Retour aux frais" labelEn="Back to fees" />
        <Text size="2" color="gray">{t("Aucune unité associée.", "No unit associated.")}</Text>
      </section>
    );
  }

  if (!isPadConfigured) {
    return (
      <section className="stack">
        <BackToHome to="/fees" labelFr="Retour aux frais" labelEn="Back to fees" />
        <h1 className="page-header-title">{t("Prélèvement préautorisé", "Pre-authorized payment")}</h1>
        <Card variant="surface">
          <Inset side="all" p="current">
            <Text size="2" color="gray">
              {lang === "fr"
                ? "Le prélèvement préautorisé sera disponible prochainement. Configurez VITE_PAD_API_URL pour activer."
                : "Pre-authorized payment will be available soon. Configure VITE_PAD_API_URL to enable."}
            </Text>
            <Link to="/fees" style={{ display: "inline-block", marginTop: "1rem" }}>
              {t("Retour aux frais de condo", "Back to condo fees")}
            </Link>
          </Inset>
        </Card>
      </section>
    );
  }

  return (
    <section className="stack">
      <BackToHome to="/fees" labelFr="Retour aux frais" labelEn="Back to fees" />
      <header className="page-header">
        <h1 className="page-header-title">{t("Prélèvement préautorisé", "Pre-authorized payment")}</h1>
        <p className="page-header-subtitle">
        {lang === "fr"
          ? "Autorisez le débiteur automatique de vos frais de condo depuis votre compte bancaire. Fournissez les informations de votre chèque annulé."
          : "Authorize automatic debit of your condo fees from your bank account. Provide your void cheque information."}
        </p>
      </header>

      {error && (
        <div className="stack-sm" style={{ marginBottom: "1rem" }}>
          <Text size="2" className="text-warning">{error}</Text>
        </div>
      )}

      {loading ? (
        <Text size="2" color="gray">{t("Chargement...", "Loading...")}</Text>
      ) : ppa && ppa.status === "active" ? (
        <Card variant="surface">
          <Inset side="all" p="current">
            <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem", marginBottom: "1rem" }}>
              <CheckCircle size={24} color="var(--accent)" aria-hidden />
              <div>
                <Text size="2" weight="bold">
                  {t("Prélèvement préautorisé actif", "Pre-authorized payment active")}
                </Text>
                {ppa.last_four && (
                  <Text size="2" color="gray">
                    {t("Compte se terminant par", "Account ending in")} •••• {ppa.last_four}
                  </Text>
                )}
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={handleCancel} disabled={submitting}>
              {t("Annuler le prélèvement", "Cancel pre-authorized payment")}
            </Button>
          </Inset>
        </Card>
      ) : (
        <Card variant="surface">
          <Inset side="all" p="current">
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
              <CreditCard size={20} aria-hidden />
              <Text size="2" weight="bold">
                {t("Informations bancaires (chèque annulé)", "Bank information (void cheque)")}
              </Text>
            </div>

            <div className="stack-sm" style={{ marginBottom: "1rem" }}>
              <Field.Root>
                <Field.Label>
                  {t("Numéro d'institution", "Institution number")} (3 chiffres)
                </Field.Label>
                <input
                  className="input"
                  type="text"
                  inputMode="numeric"
                  maxLength={3}
                  value={institutionNumber}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setInstitutionNumber(e.target.value.replace(/\D/g, "").slice(0, 3))
                  }
                  placeholder="001"
                />
              </Field.Root>
              <Field.Root>
                <Field.Label>
                  {t("Numéro de transit", "Transit number")} (5 chiffres)
                </Field.Label>
                <input
                  className="input"
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  value={transitNumber}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setTransitNumber(e.target.value.replace(/\D/g, "").slice(0, 5))
                  }
                  placeholder="12345"
                />
              </Field.Root>
              <Field.Root>
                <Field.Label>
                  {t("Numéro de compte", "Account number")} (7–12 chiffres)
                </Field.Label>
                <input
                  className="input"
                  type="text"
                  inputMode="numeric"
                  maxLength={12}
                  value={accountNumber}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 12))
                  }
                  placeholder="1234567"
                />
              </Field.Root>
              <Field.Root>
                <Field.Label>
                  {t("Chèque annulé (optionnel)", "Void cheque (optional)")}
                </Field.Label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setVoidChequeFile(e.target.files?.[0] ?? null)
                  }
                />
              </Field.Root>
              <label style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem", marginTop: "0.5rem" }}>
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                />
                <Text size="2">
                  {lang === "fr"
                    ? "J'autorise le syndicat à prélever mes frais de condo sur mon compte bancaire aux dates d'échéance."
                    : "I authorize the syndicate to debit my condo fees from my bank account on due dates."}
                </Text>
              </label>
            </div>

            <Button
              variant="primary"
              onClick={handleSetup}
              disabled={submitting || !agreeTerms}
            >
              {submitting
                ? t("Configuration...", "Setting up...")
                : t("Activer le prélèvement préautorisé", "Activate pre-authorized payment")}
            </Button>
          </Inset>
        </Card>
      )}

      {success && !ppa && (
        <Card variant="surface">
          <Inset side="all" p="current">
            <Text size="2" color="gray">{t("Prélèvement annulé.", "Pre-authorized payment cancelled.")}</Text>
          </Inset>
        </Card>
      )}
    </section>
  );
}
