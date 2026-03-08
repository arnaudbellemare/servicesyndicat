import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "../components/ui/Badge";
import { Heading } from "../components/ui/Heading";
import { Text } from "../components/ui/Text";
import { Field, TextField } from "../components/ui/Field";
import { Modal } from "../components/Modal";
import { PolarisSelect } from "../components/PolarisSelect";
import { User, FileText, Scale, AlertTriangle, Plus, Mail, Phone, Calendar, ChevronRight, Upload } from "lucide-react";
import { useAuth } from "../lib/auth";
import { Button } from "../components/ui/Button";
import { useLocale } from "../i18n/LocaleProvider";
import {
  listTenantsByUnits,
  updateTenant,
  createTenant,
  deleteTenant
} from "../services/tenantsService";
import {
  listTenantDocuments,
  createTenantDocument,
  getTenantDocumentTypeLabel,
  getValidationStatusLabel,
  type TenantDocumentType
} from "../services/tenantDocumentsService";
import { uploadFile } from "../services/storageService";
import { listDocumentsByCategory } from "../services/documentsService";
import { listRequests } from "../services/requestsService";
import { listDocumentRequirementsByUnits } from "../services/documentRequirementsService";
import { getUnit } from "../services/unitsService";
import { getRequestStatusLabel, getRequestCategoryLabel } from "../services/requestsService";
import type { Tenant, TenantDocument } from "../types/supabase";

type TabId = "info" | "documents" | "regulations" | "incidents";

export function MonLocatairePage(): JSX.Element {
  const { t, language } = useLocale();
  const { permissions } = useAuth();
  const ownedUnitIds = permissions?.ownedUnits ?? [];
  const primaryUnitId = ownedUnitIds[0] ?? "unit-001";

  const [activeTab, setActiveTab] = useState<TabId>("info");
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [documents, setDocuments] = useState<TenantDocument[]>([]);
  const [regulations, setRegulations] = useState<Awaited<ReturnType<typeof listDocumentsByCategory>>>([]);
  const [unitRequests, setUnitRequests] = useState<Awaited<ReturnType<typeof listRequests>>>([]);
  const [requirements, setRequirements] = useState<Awaited<ReturnType<typeof listDocumentRequirementsByUnits>>>([]);
  const [buildingId, setBuildingId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Tenant>>({});
  const [uploading, setUploading] = useState<string | null>(null);
  const [isAddTenantOpen, setIsAddTenantOpen] = useState(false);
  const [tenantToDelete, setTenantToDelete] = useState<Tenant | null>(null);
  const [addTenantForm, setAddTenantForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    lease_start: "",
    lease_end: ""
  });
  const [savingTenant, setSavingTenant] = useState(false);

  const lang = language === "en" ? "en" : "fr";

  const unitIds = ownedUnitIds.length ? ownedUnitIds : ["unit-001"];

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
        // Incidents = rule violations or complaints ABOUT the unit (manager/neighbour reported, not co-owner/tenant)
        const forUnits = all.filter((r) => r.unit_id && unitIds.includes(r.unit_id));
        return forUnits.filter(
          (r) =>
            r.category === "rule_violation" ||
            (r.category === "complaint" && !r.submitted_by_co_owner_id && !r.submitted_by_tenant_id)
        );
      }),
      listDocumentRequirementsByUnits(unitIds)
    ]).then(([reqs, reqmts]) => {
      setUnitRequests(reqs);
      setRequirements(reqmts);
    });
  }, [unitIds.join(",")]);

  const handleSaveTenant = async () => {
    if (!selectedTenant || !editForm) return;
    try {
      const updated = await updateTenant(selectedTenant.id, editForm);
      setSelectedTenant(updated);
      setTenants((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setIsEditing(false);
      setEditForm({});
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTenant = async () => {
    if (!primaryUnitId || !addTenantForm.first_name?.trim() || !addTenantForm.last_name?.trim() || !addTenantForm.lease_start || !addTenantForm.lease_end) return;
    setSavingTenant(true);
    try {
      const created = await createTenant({
        unit_id: primaryUnitId,
        first_name: addTenantForm.first_name.trim(),
        last_name: addTenantForm.last_name.trim(),
        email: addTenantForm.email?.trim() || null,
        phone: addTenantForm.phone?.trim() || null,
        lease_start: addTenantForm.lease_start,
        lease_end: addTenantForm.lease_end,
        is_active: true
      });
      setTenants((prev) => [...prev, created]);
      setSelectedTenant(created);
      setIsAddTenantOpen(false);
      setAddTenantForm({ first_name: "", last_name: "", email: "", phone: "", lease_start: "", lease_end: "" });
    } catch (err) {
      console.error(err);
    } finally {
      setSavingTenant(false);
    }
  };

  const handleDeleteTenant = async () => {
    if (!tenantToDelete) return;
    setSavingTenant(true);
    try {
      await deleteTenant(tenantToDelete.id);
      setTenants((prev) => prev.filter((t) => t.id !== tenantToDelete.id));
      setSelectedTenant((prev) => (prev?.id === tenantToDelete.id ? (tenants.find((t) => t.id !== tenantToDelete.id) ?? null) : prev));
      setDocuments((prev) => (selectedTenant?.id === tenantToDelete.id ? [] : prev));
      setTenantToDelete(null);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingTenant(false);
    }
  };

  const handleUploadDocument = async (docType: TenantDocumentType, file?: File) => {
    if (!selectedTenant) return;
    setUploading(docType);
    try {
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
        validation_status: "pending"
      });
      setDocuments((prev) => [doc, ...prev]);
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(null);
    }
  };

  const triggerFileUpload = (docType: TenantDocumentType) => {
    if (!selectedTenant) return;
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".pdf,.doc,.docx,image/*";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) void handleUploadDocument(docType, file);
    };
    input.click();
  };

  const tabs: { id: TabId; labelFr: string; labelEn: string }[] = [
    { id: "info", labelFr: "Info locataire", labelEn: "Tenant info" },
    { id: "documents", labelFr: "Documents", labelEn: "Documents" },
    { id: "regulations", labelFr: "Règlement", labelEn: "Regulations" },
    { id: "incidents", labelFr: "Incidents", labelEn: "Unit issues" }
  ];

  const navItems = tabs.map((tab) => ({ ...tab, icon: tab.id === "info" ? User : tab.id === "documents" ? FileText : tab.id === "regulations" ? Scale : AlertTriangle }));

  if (!permissions?.ownedUnits?.length && !permissions?.roles?.includes("co_owner")) {
    return (
      <section className="locataire-page">
        <header className="locataire-header">
          <Heading size="6">{t("Mon locataire", "My tenant")}</Heading>
        </header>
        <div className="locataire-empty-block">
          <User size={48} className="locataire-empty-icon" aria-hidden />
          <Text size="2" color="gray">
            {t("Cette section est réservée aux copropriétaires qui ont des unités louées.", "This section is for co-owners who have rental units.")}
          </Text>
        </div>
      </section>
    );
  }

  return (
    <section className="locataire-page">
      <header className="locataire-header">
        <Heading size="6">{t("Mon locataire", "My tenant")}</Heading>
        <Text size="2" color="gray">{t("Gérez les informations de votre locataire, documents et incidents.", "Manage tenant info, documents and unit issues.")}</Text>
      </header>

      <div className="locataire-layout">
        <nav className="locataire-nav" aria-label={t("Navigation Mon locataire", "My tenant navigation")}>
          {navItems.map(({ id, icon: Icon, labelFr, labelEn }) => (
            <button
              key={id}
              type="button"
              className={`locataire-nav-item ${activeTab === id ? "active" : ""}`}
              onClick={() => setActiveTab(id as TabId)}
            >
              <Icon size={20} aria-hidden />
              <span>{t(labelFr, labelEn)}</span>
            </button>
          ))}
        </nav>

        <main className="locataire-main">
          {activeTab === "info" && (
            <div className="locataire-content">
          {tenants.length === 0 && !isAddTenantOpen ? (
            <div className="locataire-empty-block">
              <User size={48} className="locataire-empty-icon" aria-hidden />
              <Text size="2" color="gray">{t("Aucun locataire enregistré pour vos unités.", "No tenant registered for your units.")}</Text>
              <Button variant="primary" onClick={() => setIsAddTenantOpen(true)} style={{ marginTop: "1rem" }} icon={<Plus size={18} />}>
                {t("Ajouter un locataire", "Add tenant")}
              </Button>
            </div>
          ) : isAddTenantOpen ? (
            <div className="locataire-content-form">
              <h2 className="locataire-content-title">{t("Ajouter un locataire", "Add tenant")}</h2>
              <Field.Root>
                <Field.Label>{t("Prénom", "First name")} *</Field.Label>
                <TextField.Root>
                  <TextField.Input
                    value={addTenantForm.first_name}
                    onChange={(e) => setAddTenantForm((f) => ({ ...f, first_name: e.target.value }))}
                  />
                </TextField.Root>
              </Field.Root>
              <Field.Root>
                <Field.Label>{t("Nom", "Last name")} *</Field.Label>
                <TextField.Root>
                  <TextField.Input
                    value={addTenantForm.last_name}
                    onChange={(e) => setAddTenantForm((f) => ({ ...f, last_name: e.target.value }))}
                  />
                </TextField.Root>
              </Field.Root>
              <Field.Root>
                <Field.Label>{t("Courriel", "Email")}</Field.Label>
                <TextField.Root>
                  <TextField.Input
                    type="email"
                    value={addTenantForm.email}
                    onChange={(e) => setAddTenantForm((f) => ({ ...f, email: e.target.value }))}
                  />
                </TextField.Root>
              </Field.Root>
              <Field.Root>
                <Field.Label>{t("Téléphone", "Phone")}</Field.Label>
                <TextField.Root>
                  <TextField.Input
                    value={addTenantForm.phone}
                    onChange={(e) => setAddTenantForm((f) => ({ ...f, phone: e.target.value }))}
                  />
                </TextField.Root>
              </Field.Root>
              <Field.Root>
                <Field.Label>{t("Début du bail", "Lease start")} *</Field.Label>
                <TextField.Root>
                  <TextField.Input
                    type="date"
                    value={addTenantForm.lease_start}
                    onChange={(e) => setAddTenantForm((f) => ({ ...f, lease_start: e.target.value }))}
                  />
                </TextField.Root>
              </Field.Root>
              <Field.Root>
                <Field.Label>{t("Fin du bail", "Lease end")} *</Field.Label>
                <TextField.Root>
                  <TextField.Input
                    type="date"
                    value={addTenantForm.lease_end}
                    onChange={(e) => setAddTenantForm((f) => ({ ...f, lease_end: e.target.value }))}
                  />
                </TextField.Root>
              </Field.Root>
              <div className="locataire-form-actions">
                <Button variant="primary" onClick={handleAddTenant} disabled={savingTenant || !addTenantForm.first_name?.trim() || !addTenantForm.last_name?.trim() || !addTenantForm.lease_start || !addTenantForm.lease_end}>
                  {savingTenant ? t("Enregistrement...", "Saving...") : t("Enregistrer", "Save")}
                </Button>
                <Button variant="secondary" onClick={() => setIsAddTenantOpen(false)}>{t("Annuler", "Cancel")}</Button>
              </div>
            </div>
          ) : (
            <>
              {tenants.length > 1 && (
                <PolarisSelect
                  label={t("Unité / Locataire", "Unit / Tenant")}
                  value={selectedTenant?.id ?? ""}
                  onChange={(v) => { const t = tenants.find((x) => x.id === v); if (t) setSelectedTenant(t); }}
                  options={tenants.map((t) => ({ value: t.id, label: `${t.first_name} ${t.last_name} (${t.unit_id})` }))}
                />
              )}
              {selectedTenant && (
                <div className="locataire-tenant-block">
                  {!isEditing ? (
                    <>
                      <div className="locataire-tenant-header">
                        <h2 className="locataire-tenant-name">{selectedTenant.first_name} {selectedTenant.last_name}</h2>
                        <span className={`locataire-tenant-status locataire-tenant-status--${selectedTenant.is_active ? "active" : "inactive"}`}>
                          {selectedTenant.is_active ? t("Actif", "Active") : t("Inactif", "Inactive")}
                        </span>
                      </div>
                      <div className="locataire-tenant-meta">
                        <div className="locataire-tenant-meta-row">
                          <Mail size={16} aria-hidden />
                          <span>{selectedTenant.email ?? "—"}</span>
                        </div>
                        <div className="locataire-tenant-meta-row">
                          <Phone size={16} aria-hidden />
                          <span>{selectedTenant.phone ?? "—"}</span>
                        </div>
                        <div className="locataire-tenant-meta-row">
                          <Calendar size={16} aria-hidden />
                          <span>{new Date(selectedTenant.lease_start).toLocaleDateString(lang === "en" ? "en-CA" : "fr-CA")} → {new Date(selectedTenant.lease_end).toLocaleDateString(lang === "en" ? "en-CA" : "fr-CA")}</span>
                        </div>
                      </div>
                      <div className="locataire-form-actions">
                        <Button variant="secondary" onClick={() => { setIsEditing(true); setEditForm({ first_name: selectedTenant.first_name, last_name: selectedTenant.last_name, email: selectedTenant.email ?? "", phone: selectedTenant.phone ?? "" }); }}>
                          {t("Modifier", "Edit")}
                        </Button>
                        <Button variant="secondary" onClick={() => setIsAddTenantOpen(true)}>{t("Ajouter un locataire", "Add tenant")}</Button>
                        <Button variant="secondary" className="locataire-delete-btn" onClick={() => setTenantToDelete(selectedTenant)}>{t("Supprimer le locataire", "Delete tenant")}</Button>
                      </div>
                    </>
                  ) : (
                    <div className="locataire-content-form">
                      <Field.Root>
                        <Field.Label>{t("Prénom", "First name")}</Field.Label>
                        <TextField.Root>
                          <TextField.Input
                            value={editForm.first_name ?? ""}
                            onChange={(e) => setEditForm((f) => ({ ...f, first_name: e.target.value }))}
                          />
                        </TextField.Root>
                      </Field.Root>
                      <Field.Root>
                        <Field.Label>{t("Nom", "Last name")}</Field.Label>
                        <TextField.Root>
                          <TextField.Input
                            value={editForm.last_name ?? ""}
                            onChange={(e) => setEditForm((f) => ({ ...f, last_name: e.target.value }))}
                          />
                        </TextField.Root>
                      </Field.Root>
                      <Field.Root>
                        <Field.Label>{t("Courriel", "Email")}</Field.Label>
                        <TextField.Root>
                          <TextField.Input
                            type="email"
                            value={editForm.email ?? ""}
                            onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                          />
                        </TextField.Root>
                      </Field.Root>
                      <Field.Root>
                        <Field.Label>{t("Téléphone", "Phone")}</Field.Label>
                        <TextField.Root>
                          <TextField.Input
                            value={editForm.phone ?? ""}
                            onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                          />
                        </TextField.Root>
                      </Field.Root>
                      <div className="locataire-form-actions">
                        <Button variant="primary" onClick={handleSaveTenant}>{t("Enregistrer", "Save")}</Button>
                        <Button variant="secondary" onClick={() => { setIsEditing(false); setEditForm({}); }}>{t("Annuler", "Cancel")}</Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
            </div>
          )}

          {activeTab === "documents" && (
            <div className="locataire-content">
              <header className="page-header" style={{ marginBottom: "1.5rem" }}>
                <h2 className="page-header-title">{t("Documents du locataire", "Tenant documents")}</h2>
                <p className="page-header-subtitle">
                  {t("Téléversez le bail, la preuve d'assurance et l'accusé de réception.", "Upload lease, insurance proof and rules acknowledgment.")}
                </p>
              </header>
              {!selectedTenant ? (
                <div className="detail-card">
                  <div className="empty-state-card">
                    <Text size="2" color="gray">{t("Sélectionnez d'abord un locataire dans l'onglet Info.", "Select a tenant first in the Info tab.")}</Text>
                  </div>
                </div>
              ) : (
                <div className="locataire-docs-grid">
                  {requirements.length > 0 && (
                    <div className="detail-card locataire-doc-card">
                      <h3 className="detail-card-label">{t("Documents requis", "Required documents")}</h3>
                      <ul className="locataire-requirements-list">
                        {requirements.map((r) => (
                          <li key={r.id} className="locataire-requirement-row">
                            <span className="locataire-req-type">{getTenantDocumentTypeLabel(r.document_type, lang)}</span>
                            <span className="locataire-req-deadline">
                              {t("requis avant le", "required by")} {new Date(r.required_at).toLocaleDateString(lang === "en" ? "en-CA" : "fr-CA")}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="detail-card locataire-doc-card">
                    <h3 className="detail-card-label">{t("Téléverser un document", "Upload document")}</h3>
                    <div className="locataire-upload-buttons">
                      {(["lease", "insurance_proof", "rules_ack"] as TenantDocumentType[]).map((docType) => (
                        <button
                          key={docType}
                          type="button"
                          className="locataire-upload-btn"
                          disabled={uploading === docType}
                          onClick={() => triggerFileUpload(docType)}
                        >
                          <Upload size={18} aria-hidden />
                          {uploading === docType ? t("Téléversement...", "Uploading...") : getTenantDocumentTypeLabel(docType, lang)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="detail-card locataire-doc-card locataire-doc-provided">
                    <h3 className="detail-card-label">{t("Documents fournis", "Documents provided")}</h3>
                    {documents.length > 0 ? (
                      <div className="locataire-doc-list">
                        {documents.map((d) => (
                          <div key={d.id} className="locataire-doc-item">
                            <div className="locataire-doc-item-info">
                              <span className="locataire-doc-item-type">{getTenantDocumentTypeLabel(d.document_type, lang)}</span>
                              <Badge color={d.validation_status === "approved" ? "green" : d.validation_status === "rejected" ? "red" : "amber"} variant="soft" size="2">
                                {getValidationStatusLabel(d.validation_status, lang)}
                              </Badge>
                            </div>
                            {d.file_url && (
                              <a href={d.file_url} target="_blank" rel="noopener noreferrer" className="request-view-link locataire-doc-view">
                                {t("Voir", "View")}
                                <ChevronRight size={16} aria-hidden />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="empty-state-card">
                        <Text size="2" color="gray">{t("Aucun document téléversé.", "No documents uploaded.")}</Text>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "regulations" && (
            <div className="locataire-content">
              <header className="page-header" style={{ marginBottom: "1.5rem" }}>
                <h2 className="page-header-title">{t("Règlement de l'immeuble", "Building regulations")}</h2>
                <p className="page-header-subtitle">
                  {t("Consultez le règlement et les documents de gestion.", "View by-laws and management documents.")}
                </p>
              </header>
              {regulations.length > 0 ? (
                <div className="detail-card">
                  <div className="locataire-reg-list">
                    {regulations.map((doc) => (
                      <Link key={doc.id} to={`/documents/${doc.id}?from=locataire`} className="locataire-reg-item">
                        <FileText size={20} className="locataire-reg-icon" aria-hidden />
                        <div>
                          <span className="locataire-reg-title">{doc.title}</span>
                          {doc.description && <span className="locataire-reg-desc">{doc.description}</span>}
                        </div>
                        <ChevronRight size={20} className="locataire-reg-arrow" aria-hidden />
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="detail-card">
                  <div className="empty-state-card">
                    <Text size="2" color="gray">{t("Aucun règlement disponible pour l'instant.", "No regulations available at this time.")}</Text>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "incidents" && (
            <div className="locataire-content">
              <header className="page-header" style={{ marginBottom: "1.5rem" }}>
                <h2 className="page-header-title">{t("Incidents liés à votre unité", "Issues related to your unit")}</h2>
                <p className="page-header-subtitle">
                  {t("Les incidents et plaintes enregistrés par le gestionnaire apparaissent ici.", "Incidents and complaints recorded by the manager appear here.")}
                </p>
              </header>
              {unitRequests.length > 0 ? (
                <div className="locataire-incident-grid">
                  {unitRequests.map((req) => (
                    <Link key={req.id} to={`/requests/${req.id}?from=incidents`} className="locataire-incident-card">
                      <div className="locataire-incident-header">
                        <span className="locataire-incident-title">{req.subject}</span>
                        <Badge color={req.status === "resolved" || req.status === "closed" ? "green" : req.status === "cancelled" ? "red" : "amber"} variant="soft" size="2">
                          {getRequestStatusLabel(req.status, lang)}
                        </Badge>
                      </div>
                      <span className="locataire-incident-category">{getRequestCategoryLabel(req.category, lang)}</span>
                      <p className="locataire-incident-preview">{req.description.length > 120 ? `${req.description.slice(0, 120)}…` : req.description}</p>
                      <span className="locataire-incident-link">
                        {t("Voir les détails", "View details")}
                        <ChevronRight size={16} />
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="locataire-empty-block">
                  <AlertTriangle size={48} className="locataire-empty-icon" aria-hidden />
                  <Text size="2" color="gray">{t("Aucun incident enregistré pour vos unités.", "No incidents recorded for your units.")}</Text>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Delete tenant confirmation */}
      <Modal
        isOpen={!!tenantToDelete}
        onClose={() => setTenantToDelete(null)}
        title={t("Supprimer le locataire ?", "Delete tenant?")}
      >
        {tenantToDelete && (
          <>
            <Text size="2" color="gray">
              {t("Êtes-vous sûr de vouloir supprimer", "Are you sure you want to delete")}{" "}
              <strong>{tenantToDelete.first_name} {tenantToDelete.last_name}</strong>{" "}
              {t("de cette unité ?", "from this unit?")}
            </Text>
            <div className="locataire-form-actions" style={{ marginTop: "1.25rem" }}>
              <Button variant="secondary" onClick={() => setTenantToDelete(null)}>
                {t("Annuler", "Cancel")}
              </Button>
              <Button variant="secondary" className="locataire-delete-btn" onClick={handleDeleteTenant} disabled={savingTenant}>
                {savingTenant ? t("Suppression...", "Deleting...") : t("Supprimer", "Delete")}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </section>
  );
}
