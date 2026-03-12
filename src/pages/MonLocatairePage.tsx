import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, FileText, Scale, AlertTriangle, ChevronRight, ArrowLeft } from "lucide-react";
import { Button } from "../components/ui/Button";
import { useAuth } from "../lib/auth";
import { useLocale } from "../i18n/LocaleProvider";
import { Badge } from "../components/ui/Badge";

import { TenantOverview } from "../components/tenant/TenantOverview";
import { TenantDocumentChecklist } from "../components/tenant/TenantDocumentChecklist";
import {
  listTenantsByUnits,
  updateTenant,
  createTenant,
  deleteTenant,
} from "../services/tenantsService";
import {
  listTenantDocuments,
  createTenantDocument,
  type TenantDocumentType,
} from "../services/tenantDocumentsService";
import { uploadFile } from "../services/storageService";
import { listDocumentsByCategory } from "../services/documentsService";
import { listRequests } from "../services/requestsService";
import { listDocumentRequirementsByUnits } from "../services/documentRequirementsService";
import { getUnit } from "../services/unitsService";
import { getRequestStatusLabel, getRequestCategoryLabel } from "../services/requestsService";
import type { Tenant, TenantDocument } from "../types/supabase";

export function MonLocatairePage(): JSX.Element {
  const { t, language } = useLocale();
  const navigate = useNavigate();
  const { permissions } = useAuth();
  const lang = language === "en" ? "en" : "fr";
  const ownedUnitIds = permissions?.ownedUnits ?? [];
  const primaryUnitId = ownedUnitIds[0] ?? "unit-001";
  const unitIds = ownedUnitIds.length ? ownedUnitIds : ["unit-001"];

  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [documents, setDocuments] = useState<TenantDocument[]>([]);
  const [regulations, setRegulations] = useState<Awaited<ReturnType<typeof listDocumentsByCategory>>>([]);
  const [unitRequests, setUnitRequests] = useState<Awaited<ReturnType<typeof listRequests>>>([]);
  const [requirements, setRequirements] = useState<Awaited<ReturnType<typeof listDocumentRequirementsByUnits>>>([]);
  const [buildingId, setBuildingId] = useState<string | null>(null);

  // ── Data loading ─────────────────────────────────────────────────────────
  useEffect(() => {
    listTenantsByUnits(unitIds).then((list) => {
      setTenants(list);
      if (list.length > 0 && !selectedTenant) setSelectedTenant(list[0]);
    });
  }, [unitIds.join(",")]);

  useEffect(() => {
    if (!primaryUnitId) return;
    getUnit(primaryUnitId).then((u) => {
      if (u) setBuildingId(u.building_id);
    });
  }, [primaryUnitId]);

  useEffect(() => {
    if (selectedTenant) {
      listTenantDocuments(selectedTenant.id).then(setDocuments);
    } else {
      setDocuments([]);
    }
  }, [selectedTenant?.id]);

  useEffect(() => {
    if (buildingId) {
      listDocumentsByCategory(buildingId, "regulations").then(setRegulations);
    }
  }, [buildingId]);

  useEffect(() => {
    Promise.all([
      listRequests({}).then((all) => {
        const forUnits = all.filter((r) => r.unit_id && unitIds.includes(r.unit_id));
        return forUnits.filter(
          (r) =>
            r.category === "rule_violation" ||
            (r.category === "complaint" &&
              !r.submitted_by_co_owner_id &&
              !r.submitted_by_tenant_id)
        );
      }),
      listDocumentRequirementsByUnits(unitIds),
    ]).then(([reqs, reqmts]) => {
      setUnitRequests(reqs);
      setRequirements(reqmts);
    });
  }, [unitIds.join(",")]);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleUpdateTenant = async (id: string, patch: Partial<Tenant>) => {
    const updated = await updateTenant(id, patch);
    setSelectedTenant(updated);
    setTenants((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const handleCreateTenant = async (payload: {
    unit_id: string;
    first_name: string;
    last_name: string;
    email: string | null;
    phone: string | null;
    lease_start: string;
    lease_end: string;
    is_active: boolean;
  }) => {
    const created = await createTenant(payload);
    setTenants((prev) => [...prev, created]);
    setSelectedTenant(created);
  };

  const handleDeleteTenant = async (id: string) => {
    await deleteTenant(id);
    setTenants((prev) => prev.filter((t) => t.id !== id));
    setSelectedTenant((prev) =>
      prev?.id === id
        ? tenants.find((t) => t.id !== id) ?? null
        : prev
    );
    if (selectedTenant?.id === id) setDocuments([]);
  };

  const handleUploadDocument = async (
    docType: TenantDocumentType,
    file?: File
  ) => {
    if (!selectedTenant) return;
    let fileUrl: string;
    let fileName: string;
    let fileSize: number;
    if (file) {
      const path = `${selectedTenant.id}/${docType}-${Date.now()}-${file.name}`;
      const result = await uploadFile("tenant-documents", path, file);
      fileUrl = result.url;
      fileName = file.name;
      fileSize = file.size;
    } else {
      fileUrl = `/uploads/demo-${docType}-${Date.now()}.pdf`;
      fileName = `document-${docType}.pdf`;
      fileSize = 102400;
    }
    const doc = await createTenantDocument({
      tenant_id: selectedTenant.id,
      document_type: docType,
      file_url: fileUrl,
      file_name: fileName,
      file_size: fileSize,
      validation_status: "pending",
    });
    setDocuments((prev) => [doc, ...prev]);
  };

  // ── Not a co-owner? ─────────────────────────────────────────────────────
  if (
    !permissions?.ownedUnits?.length &&
    !permissions?.roles?.includes("co_owner")
  ) {
    return (
      <section className="tenant-page">
        <header className="tenant-page-header">
          <h1 className="tenant-page-title">
            {t("Mon locataire", "My tenant")}
          </h1>
        </header>
        <div className="tenant-overview-empty" style={{ padding: "3rem 1rem" }}>
          <User size={48} style={{ opacity: 0.3 }} aria-hidden />
          <p className="tenant-overview-empty-text">
            {t(
              "Cette section est réservée aux copropriétaires qui ont des unités louées.",
              "This section is for co-owners who have rental units."
            )}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="tenant-page">
      <div className="row spread align-center" style={{ marginBottom: "1rem", padding: "0 1rem" }}>
        <p className="section-label-yucca" style={{ margin: 0 }}>{t("Location", "Rental")}</p>
        <Button variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
          {t("Retour", "Back")}
        </Button>
      </div>
      <header className="tenant-page-header">
        <h1 className="tenant-page-title">
          {t("Mon locataire", "My tenant")}
        </h1>
        <p className="tenant-page-sub">
          {t(
            "Gérez les informations de votre locataire, documents et incidents.",
            "Manage tenant info, documents and unit issues."
          )}
        </p>
      </header>

      <div className="tenant-page-grid">
        {/* ─── Tenant Overview ──────────────────────────────────────────── */}
        <TenantOverview
          tenants={tenants}
          selectedTenant={selectedTenant}
          onSelectTenant={setSelectedTenant}
          onUpdateTenant={handleUpdateTenant}
          onCreateTenant={handleCreateTenant}
          onDeleteTenant={handleDeleteTenant}
          unitId={primaryUnitId}
        />

        {/* ─── Document Checklist ───────────────────────────────────────── */}
        <TenantDocumentChecklist
          tenantId={selectedTenant?.id ?? null}
          documents={documents}
          requirements={requirements}
          onUpload={handleUploadDocument}
        />

        {/* ─── Building Regulations ─────────────────────────────────────── */}
        <div className="tenant-section-card">
          <h3 className="tenant-card-section-title">
            <Scale size={18} aria-hidden />
            {t("Règlement de l'immeuble", "Building regulations")}
          </h3>
          {regulations.length > 0 ? (
            <ul className="tenant-reg-list">
              {regulations.map((doc) => (
                <li key={doc.id}>
                  <Link
                    to={`/documents/${doc.id}?from=locataire`}
                    className="tenant-reg-item"
                  >
                    <FileText size={16} className="tenant-reg-icon" aria-hidden />
                    <div className="tenant-reg-info">
                      <span className="tenant-reg-title">{doc.title}</span>
                      {doc.description && (
                        <span className="tenant-reg-desc">
                          {doc.description}
                        </span>
                      )}
                    </div>
                    <ChevronRight size={16} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="tenant-section-empty">
              {t(
                "Aucun règlement disponible pour l'instant.",
                "No regulations available at this time."
              )}
            </p>
          )}
        </div>

        {/* ─── Unit Incidents ───────────────────────────────────────────── */}
        <div className="tenant-section-card">
          <h3 className="tenant-card-section-title">
            <AlertTriangle size={18} aria-hidden />
            {t("Incidents", "Unit issues")}
          </h3>
          {unitRequests.length > 0 ? (
            <ul className="tenant-incident-list">
              {unitRequests.map((req) => (
                <li key={req.id}>
                  <Link
                    to={`/requests/${req.id}?from=incidents`}
                    className="tenant-incident-item"
                  >
                    <div className="tenant-incident-top">
                      <span className="tenant-incident-title">
                        {req.subject}
                      </span>
                      <Badge
                        color={
                          req.status === "resolved" || req.status === "closed"
                            ? "green"
                            : req.status === "cancelled"
                              ? "red"
                              : "amber"
                        }
                        variant="soft"
                        size="2"
                      >
                        {getRequestStatusLabel(req.status, lang)}
                      </Badge>
                    </div>
                    <span className="tenant-incident-cat">
                      {getRequestCategoryLabel(req.category, lang)}
                    </span>
                    <p className="tenant-incident-preview">
                      {req.description.length > 120
                        ? `${req.description.slice(0, 120)}…`
                        : req.description}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="tenant-section-empty-block">
              <AlertTriangle
                size={32}
                style={{ opacity: 0.3 }}
                aria-hidden
              />
              <p className="tenant-section-empty">
                {t(
                  "Aucun incident enregistré pour vos unités.",
                  "No incidents recorded for your units."
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
