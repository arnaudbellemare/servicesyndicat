import { useState } from "react";
import {
  Mail, Phone, Calendar, Edit3, Trash2, Plus, Check, X, AlertCircle,
} from "lucide-react";
import { useLocale } from "../../i18n/LocaleProvider";
import { Field, TextField } from "../ui/Field";
import { Button } from "../ui/Button";
import { PolarisSelect } from "../PolarisSelect";
import { Modal } from "../Modal";
import type { Tenant } from "../../types/supabase";
import type { Updates } from "../../types/supabase";

interface TenantOverviewProps {
  tenants: Tenant[];
  selectedTenant: Tenant | null;
  onSelectTenant: (t: Tenant) => void;
  onUpdateTenant: (id: string, patch: Partial<Tenant>) => Promise<void>;
  onCreateTenant: (payload: {
    unit_id: string;
    first_name: string;
    last_name: string;
    email: string | null;
    phone: string | null;
    lease_start: string;
    lease_end: string;
    is_active: boolean;
  }) => Promise<void>;
  onDeleteTenant: (id: string) => Promise<void>;
  unitId: string;
}

export function TenantOverview({
  tenants,
  selectedTenant,
  onSelectTenant,
  onUpdateTenant,
  onCreateTenant,
  onDeleteTenant,
  unitId,
}: TenantOverviewProps): JSX.Element {
  const { t, language } = useLocale();
  const lang = language === "en" ? "en" : "fr";

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Tenant>>({});
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Tenant | null>(null);
  const [saving, setSaving] = useState(false);
  const [addForm, setAddForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    lease_start: "",
    lease_end: "",
  });

  const leaseEnd = selectedTenant?.lease_end
    ? new Date(selectedTenant.lease_end)
    : null;
  const daysLeft = leaseEnd
    ? Math.ceil((leaseEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;
  const isExpiring = daysLeft !== null && daysLeft <= 60 && daysLeft > 0;
  const isExpired = daysLeft !== null && daysLeft <= 0;

  const handleSave = async () => {
    if (!selectedTenant) return;
    setSaving(true);
    try {
      await onUpdateTenant(selectedTenant.id, editForm);
      setIsEditing(false);
      setEditForm({});
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async () => {
    if (
      !addForm.first_name.trim() ||
      !addForm.last_name.trim() ||
      !addForm.lease_start ||
      !addForm.lease_end
    )
      return;
    setSaving(true);
    try {
      await onCreateTenant({
        unit_id: unitId,
        first_name: addForm.first_name.trim(),
        last_name: addForm.last_name.trim(),
        email: addForm.email?.trim() || null,
        phone: addForm.phone?.trim() || null,
        lease_start: addForm.lease_start,
        lease_end: addForm.lease_end,
        is_active: true,
      });
      setIsAddOpen(false);
      setAddForm({ first_name: "", last_name: "", email: "", phone: "", lease_start: "", lease_end: "" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await onDeleteTenant(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  };

  // ── Empty state ──────────────────────────────────────────────────────────
  if (tenants.length === 0 && !isAddOpen) {
    return (
      <div className="tenant-overview-card">
        <div className="tenant-overview-empty">
          <div className="tenant-overview-empty-icon" aria-hidden>
            <Plus size={24} />
          </div>
          <p className="tenant-overview-empty-text">
            {t(
              "Aucun locataire enregistré pour cette unité.",
              "No tenant registered for this unit."
            )}
          </p>
          <Button
            variant="primary"
            onClick={() => setIsAddOpen(true)}
            icon={<Plus size={16} />}
          >
            {t("Ajouter un locataire", "Add tenant")}
          </Button>
        </div>
      </div>
    );
  }

  // ── Add tenant form ──────────────────────────────────────────────────────
  if (isAddOpen) {
    return (
      <div className="tenant-overview-card">
        <h3 className="tenant-card-section-title">
          {t("Nouveau locataire", "New tenant")}
        </h3>
        <div className="tenant-form-grid">
          <Field.Root>
            <Field.Label>{t("Prénom", "First name")} *</Field.Label>
            <TextField.Root>
              <TextField.Input
                value={addForm.first_name}
                onChange={(e) =>
                  setAddForm((f) => ({ ...f, first_name: e.target.value }))
                }
              />
            </TextField.Root>
          </Field.Root>
          <Field.Root>
            <Field.Label>{t("Nom", "Last name")} *</Field.Label>
            <TextField.Root>
              <TextField.Input
                value={addForm.last_name}
                onChange={(e) =>
                  setAddForm((f) => ({ ...f, last_name: e.target.value }))
                }
              />
            </TextField.Root>
          </Field.Root>
          <Field.Root>
            <Field.Label>{t("Courriel", "Email")}</Field.Label>
            <TextField.Root>
              <TextField.Input
                type="email"
                value={addForm.email}
                onChange={(e) =>
                  setAddForm((f) => ({ ...f, email: e.target.value }))
                }
              />
            </TextField.Root>
          </Field.Root>
          <Field.Root>
            <Field.Label>{t("Téléphone", "Phone")}</Field.Label>
            <TextField.Root>
              <TextField.Input
                value={addForm.phone}
                onChange={(e) =>
                  setAddForm((f) => ({ ...f, phone: e.target.value }))
                }
              />
            </TextField.Root>
          </Field.Root>
          <Field.Root>
            <Field.Label>{t("Début du bail", "Lease start")} *</Field.Label>
            <TextField.Root>
              <TextField.Input
                type="date"
                value={addForm.lease_start}
                onChange={(e) =>
                  setAddForm((f) => ({ ...f, lease_start: e.target.value }))
                }
              />
            </TextField.Root>
          </Field.Root>
          <Field.Root>
            <Field.Label>{t("Fin du bail", "Lease end")} *</Field.Label>
            <TextField.Root>
              <TextField.Input
                type="date"
                value={addForm.lease_end}
                onChange={(e) =>
                  setAddForm((f) => ({ ...f, lease_end: e.target.value }))
                }
              />
            </TextField.Root>
          </Field.Root>
        </div>
        <div className="tenant-form-actions">
          <Button
            variant="primary"
            onClick={handleAdd}
            disabled={
              saving ||
              !addForm.first_name.trim() ||
              !addForm.last_name.trim() ||
              !addForm.lease_start ||
              !addForm.lease_end
            }
          >
            {saving
              ? t("Enregistrement...", "Saving...")
              : t("Enregistrer", "Save")}
          </Button>
          <Button variant="secondary" onClick={() => setIsAddOpen(false)}>
            {t("Annuler", "Cancel")}
          </Button>
        </div>
      </div>
    );
  }

  // ── Main overview ────────────────────────────────────────────────────────
  return (
    <div className="tenant-overview-card">
      {/* Tenant selector (when multiple) */}
      {tenants.length > 1 && (
        <div style={{ marginBottom: "1rem" }}>
          <PolarisSelect
            label={t("Locataire", "Tenant")}
            value={selectedTenant?.id ?? ""}
            onChange={(v) => {
              const found = tenants.find((x) => x.id === v);
              if (found) onSelectTenant(found);
            }}
            options={tenants.map((t) => ({
              value: t.id,
              label: `${t.first_name} ${t.last_name}`,
            }))}
          />
        </div>
      )}

      {selectedTenant && !isEditing && (
        <>
          {/* Header with name and status */}
          <div className="tenant-ov-header">
            <div>
              <h3 className="tenant-ov-name">
                {selectedTenant.first_name} {selectedTenant.last_name}
              </h3>
              <span
                className={`tenant-ov-badge ${
                  selectedTenant.is_active ? "badge-active" : "badge-inactive"
                }`}
              >
                {selectedTenant.is_active
                  ? t("Actif", "Active")
                  : t("Inactif", "Inactive")}
              </span>
            </div>
          </div>

          {/* Lease alert */}
          {(isExpiring || isExpired) && (
            <div
              className={`tenant-ov-alert ${
                isExpired ? "alert-danger" : "alert-warning"
              }`}
            >
              <AlertCircle size={16} />
              <span>
                {isExpired
                  ? t("Le bail est expiré", "Lease has expired")
                  : t(
                      `Le bail expire dans ${daysLeft} jours`,
                      `Lease expires in ${daysLeft} days`
                    )}
              </span>
            </div>
          )}

          {/* Contact details */}
          <div className="tenant-ov-details">
            <div className="tenant-ov-detail-row">
              <Mail size={15} aria-hidden />
              <span>{selectedTenant.email ?? "—"}</span>
            </div>
            <div className="tenant-ov-detail-row">
              <Phone size={15} aria-hidden />
              <span>{selectedTenant.phone ?? "—"}</span>
            </div>
            <div className="tenant-ov-detail-row">
              <Calendar size={15} aria-hidden />
              <span>
                {new Date(selectedTenant.lease_start).toLocaleDateString(
                  lang === "en" ? "en-CA" : "fr-CA"
                )}{" "}
                —{" "}
                {new Date(selectedTenant.lease_end).toLocaleDateString(
                  lang === "en" ? "en-CA" : "fr-CA"
                )}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="tenant-form-actions">
            <Button
              variant="secondary"
              icon={<Edit3 size={14} />}
              onClick={() => {
                setIsEditing(true);
                setEditForm({
                  first_name: selectedTenant.first_name,
                  last_name: selectedTenant.last_name,
                  email: selectedTenant.email ?? "",
                  phone: selectedTenant.phone ?? "",
                });
              }}
            >
              {t("Modifier", "Edit")}
            </Button>
            <Button
              variant="secondary"
              icon={<Plus size={14} />}
              onClick={() => setIsAddOpen(true)}
            >
              {t("Ajouter", "Add")}
            </Button>
            <Button
              variant="secondary"
              className="tenant-delete-btn"
              icon={<Trash2 size={14} />}
              onClick={() => setDeleteTarget(selectedTenant)}
            >
              {t("Supprimer", "Delete")}
            </Button>
          </div>
        </>
      )}

      {/* Edit form inline */}
      {selectedTenant && isEditing && (
        <>
          <h3 className="tenant-card-section-title">
            {t("Modifier le locataire", "Edit tenant")}
          </h3>
          <div className="tenant-form-grid">
            <Field.Root>
              <Field.Label>{t("Prénom", "First name")}</Field.Label>
              <TextField.Root>
                <TextField.Input
                  value={editForm.first_name ?? ""}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, first_name: e.target.value }))
                  }
                />
              </TextField.Root>
            </Field.Root>
            <Field.Root>
              <Field.Label>{t("Nom", "Last name")}</Field.Label>
              <TextField.Root>
                <TextField.Input
                  value={editForm.last_name ?? ""}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, last_name: e.target.value }))
                  }
                />
              </TextField.Root>
            </Field.Root>
            <Field.Root>
              <Field.Label>{t("Courriel", "Email")}</Field.Label>
              <TextField.Root>
                <TextField.Input
                  type="email"
                  value={editForm.email ?? ""}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, email: e.target.value }))
                  }
                />
              </TextField.Root>
            </Field.Root>
            <Field.Root>
              <Field.Label>{t("Téléphone", "Phone")}</Field.Label>
              <TextField.Root>
                <TextField.Input
                  value={editForm.phone ?? ""}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, phone: e.target.value }))
                  }
                />
              </TextField.Root>
            </Field.Root>
          </div>
          <div className="tenant-form-actions">
            <Button variant="primary" onClick={handleSave} disabled={saving}>
              {saving
                ? t("Enregistrement...", "Saving...")
                : t("Enregistrer", "Save")}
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
        </>
      )}

      {/* Delete confirmation modal */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title={t("Supprimer le locataire ?", "Delete tenant?")}
      >
        {deleteTarget && (
          <>
            <p className="tenant-delete-msg">
              {t("Êtes-vous sûr de vouloir supprimer", "Are you sure you want to delete")}{" "}
              <strong>
                {deleteTarget.first_name} {deleteTarget.last_name}
              </strong>
              ?
            </p>
            <div className="tenant-form-actions" style={{ marginTop: "1rem" }}>
              <Button
                variant="secondary"
                onClick={() => setDeleteTarget(null)}
              >
                {t("Annuler", "Cancel")}
              </Button>
              <Button
                variant="secondary"
                className="tenant-delete-btn"
                onClick={handleDelete}
                disabled={saving}
              >
                {saving
                  ? t("Suppression...", "Deleting...")
                  : t("Supprimer", "Delete")}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
