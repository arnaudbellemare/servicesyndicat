/**
 * Board Invoices Page
 * Read-only invoice list for board members.
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../../lib/auth";
import { listBoardInvoices } from "../../services/boardInvoicesService";
import { useLocale } from "../../i18n/LocaleProvider";
import { Button } from "../../components/ui/Button";

export function BoardInvoicesPage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const { permissions } = useAuth();
  const [invoices, setInvoices] = useState<Awaited<ReturnType<typeof listBoardInvoices>>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("");

  const buildingIds = permissions?.managedBuildings?.length
    ? permissions.managedBuildings
    : ["1"];

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const data = await listBoardInvoices(buildingIds, statusFilter ? { status: statusFilter } : undefined);
        if (!cancelled) setInvoices(data);
      } catch {
        if (!cancelled) setInvoices([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [buildingIds.join(","), statusFilter]);

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat(language === "fr" ? "fr-CA" : "en-CA", { style: "currency", currency: "CAD" }).format(n);

  const statusLabels: Record<string, { fr: string; en: string }> = {
    paid: { fr: "Payée", en: "Paid" },
    pending_approval: { fr: "En attente d'approbation", en: "Pending Approval" },
    approved: { fr: "Approuvée", en: "Approved" },
    partially_paid: { fr: "Partiellement payée", en: "Partially Paid" }
  };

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
          <h1>{t("Factures", "Invoices")}</h1>
          <p className="muted">
            {t("Consultation des factures - accès conseil uniquement", "Invoice list - board access only")}
          </p>
        </div>
        <select
          className="form-select w-auto"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">{t("Tous les statuts", "All statuses")}</option>
          <option value="pending_approval">{t("En attente", "Pending Approval")}</option>
          <option value="approved">{t("Approuvées", "Approved")}</option>
          <option value="paid">{t("Payées", "Paid")}</option>
        </select>
      </div>

      {isLoading ? (
        <p>{t("Chargement...", "Loading...")}</p>
      ) : invoices.length === 0 ? (
        <div className="card p-12 text-center text-muted">
          <p>{t("Aucune facture", "No invoices")}</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="table">
            <thead>
              <tr>
                <th>{t("No", "No.")}</th>
                <th>{t("Description", "Description")}</th>
                <th>{t("Date", "Date")}</th>
                <th>{t("Échéance", "Due")}</th>
                <th>{t("Montant", "Amount")}</th>
                <th>{t("Dû", "Due")}</th>
                <th>{t("Statut", "Status")}</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => {
                const sl = statusLabels[inv.status] || { fr: inv.status, en: inv.status };
                return (
                  <tr key={inv.id}>
                    <td className="font-medium">{inv.invoice_number}</td>
                    <td>{inv.description || "—"}</td>
                    <td>{new Date(inv.invoice_date).toLocaleDateString()}</td>
                    <td>{new Date(inv.due_date).toLocaleDateString()}</td>
                    <td>{formatCurrency(inv.total_amount)}</td>
                    <td>{formatCurrency(inv.amount_due)}</td>
                    <td>
                      <span
                        className={`badge ${
                          inv.status === "paid"
                            ? "badge-success"
                            : inv.status === "pending_approval"
                            ? "badge-warning"
                            : "badge-outline"
                        }`}
                      >
                        {language === "fr" ? sl.fr : sl.en}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
