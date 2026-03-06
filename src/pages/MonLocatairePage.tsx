import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Tabs, TextField, Field, Card, Inset, Heading, Text, Badge } from "frosted-ui";
import { Modal } from "../components/Modal";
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

  if (!permissions?.ownedUnits?.length && !permissions?.roles?.includes("co_owner")) {
    return (
      <section className="stack">
        <Heading size="6">{t("Mon locataire", "My tenant")}</Heading>
        <Card variant="surface">
          <Inset side="all" p="current">
            <Text size="2" color="gray">
              {t(
                "Cette section est réservée aux copropriétaires qui ont des unités louées.",
                "This section is for co-owners who have rental units."
              )}
            </Text>
          </Inset>
        </Card>
      </section>
    );
  }

  return (
    <section className="stack">
      <Heading size="6">{t("Mon locataire", "My tenant")}</Heading>
      <Text size="2" color="gray">
        {t(
          "Gérez les informations de votre locataire, les documents requis et consultez les incidents liés à votre unité.",
          "Manage your tenant information, required documents and view issues related to your unit."
        )}
      </Text>

      <Tabs.Root value={activeTab} onValueChange={(v) => setActiveTab(v as TabId)}>
        <Tabs.List size="2" color="green" highContrast style={{ marginBottom: "1rem" }}>
          {tabs.map((tab) => (
            <Tabs.Trigger key={tab.id} value={tab.id}>
              {t(tab.labelFr, tab.labelEn)}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="info">
        <Card variant="surface" size="2">
          <Inset side="all" p="current">
          {tenants.length === 0 && !isAddTenantOpen ? (
            <div className="stack-sm">
              <Text size="2" color="gray">
                {t("Aucun locataire enregistré pour vos unités.", "No tenant registered for your units.")}
              </Text>
              <Button variant="primary" onClick={() => setIsAddTenantOpen(true)}>
                {t("Ajouter un locataire", "Add tenant")}
              </Button>
            </div>
          ) : isAddTenantOpen ? (
            <div className="stack-sm">
              <Heading size="4">{t("Ajouter un locataire", "Add tenant")}</Heading>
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
              <div className="row gap">
                <Button
                  variant="primary"
                  onClick={handleAddTenant}
                  disabled={
                    savingTenant ||
                    !addTenantForm.first_name?.trim() ||
                    !addTenantForm.last_name?.trim() ||
                    !addTenantForm.lease_start ||
                    !addTenantForm.lease_end
                  }
                >
                  {savingTenant ? t("Enregistrement...", "Saving...") : t("Enregistrer", "Save")}
                </Button>
                <Button variant="secondary" onClick={() => setIsAddTenantOpen(false)}>
                  {t("Annuler", "Cancel")}
                </Button>
              </div>
            </div>
          ) : (
            <>
              {tenants.length > 1 && (
                <Field.Root>
                  <Field.Label>{t("Unité / Locataire", "Unit / Tenant")}</Field.Label>
                  <select
                    className="input"
                    value={selectedTenant?.id ?? ""}
                    onChange={(e) => {
                      const t = tenants.find((x) => x.id === e.target.value);
                      if (t) setSelectedTenant(t);
                    }}
                  >
                    {tenants.map((tenant) => (
                      <option key={tenant.id} value={tenant.id}>
                        {tenant.first_name} {tenant.last_name} (unit {tenant.unit_id})
                      </option>
                    ))}
                  </select>
                </Field.Root>
              )}
              {selectedTenant && (
                <div className="stack-sm">
                  {!isEditing ? (
                    <>
                      <div className="row spread" style={{ flexWrap: "wrap", gap: "0.75rem" }}>
                        <Heading size="4">{selectedTenant.first_name} {selectedTenant.last_name}</Heading>
                        <div className="row gap">
                          <Button
                            variant="secondary"
                            onClick={() => {
                              setIsEditing(true);
                              setEditForm({
                                first_name: selectedTenant.first_name,
                                last_name: selectedTenant.last_name,
                                email: selectedTenant.email ?? "",
                                phone: selectedTenant.phone ?? ""
                              });
                            }}
                          >
                            {t("Modifier", "Edit")}
                          </Button>
                          <Button variant="secondary" onClick={() => setIsAddTenantOpen(true)}>
                            {t("Ajouter un locataire", "Add tenant")}
                          </Button>
                          <Button
                            variant="soft"
                            color="red"
                            onClick={() => setTenantToDelete(selectedTenant)}
                          >
                            {t("Supprimer le locataire", "Delete tenant")}
                          </Button>
                        </div>
                      </div>
                      <div>
                        <Text size="2" color="gray">{t("Courriel:", "Email:")}</Text>{" "}
                        <Text size="2">{selectedTenant.email ?? "—"}</Text>
                      </div>
                      <div>
                        <Text size="2" color="gray">{t("Téléphone:", "Phone:")}</Text>{" "}
                        <Text size="2">{selectedTenant.phone ?? "—"}</Text>
                      </div>
                      <div>
                        <Text size="2" color="gray">{t("Bail du", "Lease from")}</Text>{" "}
                        <Text size="2">{new Date(selectedTenant.lease_start).toLocaleDateString(lang === "en" ? "en-CA" : "fr-CA")} {t("au", "to")} {new Date(selectedTenant.lease_end).toLocaleDateString(lang === "en" ? "en-CA" : "fr-CA")}</Text>
                      </div>
                      <div>
                        <Badge color={selectedTenant.is_active ? "green" : "red"} variant="soft" size="2">
                          {selectedTenant.is_active ? t("Actif", "Active") : t("Inactif", "Inactive")}
                        </Badge>
                      </div>
                    </>
                  ) : (
                    <div className="stack-sm">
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
                      <div className="row gap">
                        <Button variant="primary" onClick={handleSaveTenant}>
                          {t("Enregistrer", "Save")}
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => {
                            setIsEditing(false);
                            setEditForm({});
                          }}
                        >
                          {t("Annuler", "Cancel")}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
          </Inset>
        </Card>
        </Tabs.Content>

        <Tabs.Content value="documents">
        <Card variant="surface" size="2">
          <Inset side="all" p="current">
          <Heading size="4">{t("Documents du locataire", "Tenant documents")}</Heading>
          {requirements.length > 0 && (
            <div className="stack-sm" style={{ marginBottom: "1.25rem" }}>
              <Text size="2" color="gray" weight="medium">{t("Documents requis:", "Required documents:")}</Text>
              <ul style={{ margin: 0, paddingLeft: "1.25rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {requirements.map((r) => (
                  <li key={r.id}>
                    <Text size="2">
                      {getTenantDocumentTypeLabel(r.document_type, lang)} — {t("requis avant le", "required by")}{" "}
                      {new Date(r.required_at).toLocaleDateString(lang === "en" ? "en-CA" : "fr-CA")}
                    </Text>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Field.Root>
            <Field.Label>{t("Téléverser un document", "Upload document")}</Field.Label>
            <div className="row gap" style={{ flexWrap: "wrap" }}>
              {(["lease", "insurance_proof", "rules_ack"] as TenantDocumentType[]).map((docType) => (
                <Button
                  key={docType}
                  variant="secondary"
                  disabled={!selectedTenant || uploading === docType}
                  onClick={() => triggerFileUpload(docType)}
                >
                  {uploading === docType
                    ? t("Téléversement...", "Uploading...")
                    : getTenantDocumentTypeLabel(docType, lang)}
                </Button>
              ))}
            </div>
          </Field.Root>
          {documents.length > 0 ? (
            <div className="stack-sm" style={{ marginTop: "1.25rem" }}>
              <Text size="2" color="gray" weight="medium">{t("Documents fournis:", "Documents provided:")}</Text>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "0.5rem" }}>
                {documents.map((d) => (
                  <div key={d.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", padding: "0.75rem 1rem", background: "var(--accent-muted, rgba(45, 106, 79, 0.06))", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                      <Text size="2" weight="medium">{getTenantDocumentTypeLabel(d.document_type, lang)}</Text>
                      <Badge color={d.validation_status === "approved" ? "green" : d.validation_status === "rejected" ? "red" : "amber"} variant="soft" size="2">
                        {getValidationStatusLabel(d.validation_status, lang)}
                      </Badge>
                    </div>
                    {d.file_url && (
                      <a href={d.file_url} target="_blank" rel="noopener noreferrer" className="request-view-link">
                        {t("Voir", "View")}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <Text size="2" color="gray">{t("Aucun document téléversé.", "No documents uploaded.")}</Text>
          )}
          </Inset>
        </Card>
        </Tabs.Content>

        <Tabs.Content value="regulations">
        <Card variant="surface" size="2">
          <Inset side="all" p="current">
          <Heading size="4">{t("Règlement de l'immeuble", "Building regulations")}</Heading>
          {regulations.length > 0 ? (
            <ul className="document-list">
              {regulations.map((doc) => (
                <li key={doc.id}>
                  <Link to={`/documents/${doc.id}?from=locataire`} className="request-title-link">
                    {doc.title}
                  </Link>
                  {doc.description && (
                    <Text size="2" color="gray" style={{ display: "block", marginTop: "0.25rem" }}>
                      {doc.description}
                    </Text>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <Text size="2" color="gray">
              {t("Aucun règlement disponible pour l'instant.", "No regulations available at this time.")}
            </Text>
          )}
          </Inset>
        </Card>
        </Tabs.Content>

        <Tabs.Content value="incidents">
        <Card variant="surface" size="2">
          <Inset side="all" p="current">
          <Heading size="4">{t("Incidents liés à votre unité", "Issues related to your unit")}</Heading>
          <Text size="2" color="gray" style={{ marginTop: "0.25rem", marginBottom: "1rem" }}>
            {t(
              "Les incidents et plaintes enregistrés par le gestionnaire apparaissent ici.",
              "Incidents and complaints recorded by the manager appear here."
            )}
          </Text>
          {unitRequests.length > 0 ? (
            <div className="incident-cards">
              {unitRequests.map((req) => (
                <Link
                  key={req.id}
                  to={`/requests/${req.id}?from=incidents`}
                  className="incident-card"
                >
                  <div className="incident-card-header">
                    <span className="incident-card-title">{req.subject}</span>
                    <Badge color={req.status === "resolved" || req.status === "closed" ? "green" : req.status === "cancelled" ? "red" : "amber"} variant="soft" size="2">
                      {getRequestStatusLabel(req.status, lang)}
                    </Badge>
                  </div>
                  <Text size="2" color="gray" className="incident-card-meta">
                    {getRequestCategoryLabel(req.category, lang)}
                  </Text>
                  <p className="incident-card-preview">
                    <Text size="2" color="gray">
                      {req.description.length > 120 ? `${req.description.slice(0, 120)}…` : req.description}
                    </Text>
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <Text size="2" color="gray">
              {t("Aucun incident enregistré pour vos unités.", "No incidents recorded for your units.")}
            </Text>
          )}
          </Inset>
        </Card>
        </Tabs.Content>
      </Tabs.Root>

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
            <div className="row gap" style={{ marginTop: "1.25rem" }}>
              <Button variant="secondary" onClick={() => setTenantToDelete(null)}>
                {t("Annuler", "Cancel")}
              </Button>
              <Button variant="primary" color="red" onClick={handleDeleteTenant} disabled={savingTenant}>
                {savingTenant ? t("Suppression...", "Deleting...") : t("Supprimer", "Delete")}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </section>
  );
}
