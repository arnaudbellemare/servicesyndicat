/**
 * Board Damage Approvals Page
 * Quotations pending board approval for water damage repairs.
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../../lib/auth";
import { useLocale } from "../../i18n/LocaleProvider";
import { Modal } from "../../components/Modal";
import { Button } from "../../components/ui/Button";
import {
  listPendingQuotations,
  approveQuotation,
  rejectQuotation,
  type PendingQuotation
} from "../../services/boardDamageApprovalsService";

export function BoardDamageApprovalsPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const { permissions, user } = useAuth();
  const [items, setItems] = useState<PendingQuotation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [rejectReason, setRejectReason] = useState("");
  const [modalQuotation, setModalQuotation] = useState<PendingQuotation | null>(null);

  const buildingIds = permissions?.managedBuildings?.length
    ? permissions.managedBuildings
    : ["1", "building-001"];

  const fetchList = async () => {
    setIsLoading(true);
    try {
      const data = await listPendingQuotations(buildingIds);
      setItems(data);
    } catch {
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, [buildingIds.join(",")]);

  const handleApprove = async (q: PendingQuotation) => {
    try {
      await approveQuotation(q.id, user?.id ?? null);
      await fetchList();
    } catch {
      // error handling
    }
  };

  const handleRejectOpen = (q: PendingQuotation) => {
    setModalQuotation(q);
    setRejectReason("");
  };

  const handleRejectSubmit = async () => {
    if (!modalQuotation) return;
    try {
      await rejectQuotation(modalQuotation.id, rejectReason || null);
      setModalQuotation(null);
      setRejectReason("");
      await fetchList();
    } catch {
      // error handling
    }
  };

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat(language === "fr" ? "fr-CA" : "en-CA", {
      style: "currency",
      currency: "CAD"
    }).format(n);

  return (
    <section className="page-section">
      <div className="row spread align-center" style={{ marginBottom: "1rem" }}>
        <p className="section-label-yucca" style={{ margin: 0 }}>{t("Conseil", "Board")}</p>
        <Button variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
          {t("Retour", "Back")}
        </Button>
      </div>
      <div className="page-header">
        <div>
          <h1>{t("Approbations sinistres", "Damage Approvals")}</h1>
          <p className="muted">
            {t("Devis en attente d'approbation du conseil", "Quotations pending board approval")}
          </p>
        </div>
      </div>

      {isLoading ? (
        <p>{t("Chargement...", "Loading...")}</p>
      ) : items.length === 0 ? (
        <div className="card p-12 text-center text-muted">
          <p>{t("Aucun devis en attente", "No quotations pending approval")}</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((q) => (
            <div key={q.id} className="card p-5">
              <div className="text-sm text-muted mb-1">
                {q.damage_claim_number || q.damage_file_id}
              </div>
              <h3 className="font-semibold mb-2">{q.vendor_name || t("Fournisseur", "Vendor")}</h3>
              <p className="text-sm mb-2">{q.description || "—"}</p>
              <p className="text-lg font-semibold mb-4">{formatCurrency(q.amount)}</p>
              <p className="text-xs text-muted mb-4">
                {new Date(q.submitted_at).toLocaleDateString()}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleApprove(q)}
                >
                  {t("Approuver", "Approve")}
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => handleRejectOpen(q)}
                >
                  {t("Refuser", "Reject")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={!!modalQuotation}
        onClose={() => setModalQuotation(null)}
        title={t("Refuser le devis", "Reject quotation")}
      >
        {modalQuotation && (
          <>
            <p className="text-sm text-muted mb-4">
              {modalQuotation.vendor_name} – {formatCurrency(modalQuotation.amount)}
            </p>
            <label className="block mb-2 text-sm font-medium">
              {t("Raison (optionnel)", "Reason (optional)")}
            </label>
            <textarea
              className="form-input w-full mb-4"
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder={t("Ex: Prix trop élevé, délai trop long...", "e.g. Price too high, delay too long...")}
            />
            <div className="modal-footer flex gap-2 justify-end">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setModalQuotation(null)}
              >
                {t("Annuler", "Cancel")}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleRejectSubmit}
              >
                {t("Refuser", "Reject")}
              </button>
            </div>
          </>
        )}
      </Modal>
    </section>
  );
}
