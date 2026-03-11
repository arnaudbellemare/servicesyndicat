import { useState } from "react";
import {
  Upload, CheckCircle2, Clock, XCircle, FileText, ExternalLink,
} from "lucide-react";
import { useLocale } from "../../i18n/LocaleProvider";
import { Button } from "../ui/Button";
import {
  getTenantDocumentTypeLabel,
  getValidationStatusLabel,
  type TenantDocumentType,
} from "../../services/tenantDocumentsService";
import type { TenantDocument } from "../../types/supabase";

interface DocChecklistProps {
  tenantId: string | null;
  documents: TenantDocument[];
  requirements: { id: string; document_type: string; required_at: string }[];
  onUpload: (docType: TenantDocumentType, file?: File) => Promise<void>;
}

const DOC_TYPES: TenantDocumentType[] = [
  "lease",
  "insurance_proof",
  "rules_ack",
];

function statusIcon(status: string): JSX.Element {
  switch (status) {
    case "approved":
      return <CheckCircle2 size={16} className="doc-status-approved" />;
    case "rejected":
      return <XCircle size={16} className="doc-status-rejected" />;
    default:
      return <Clock size={16} className="doc-status-pending" />;
  }
}

export function TenantDocumentChecklist({
  tenantId,
  documents,
  requirements,
  onUpload,
}: DocChecklistProps): JSX.Element {
  const { t, language } = useLocale();
  const lang = language === "en" ? "en" : "fr";
  const [uploading, setUploading] = useState<string | null>(null);

  const total = DOC_TYPES.length;
  const uploaded = DOC_TYPES.filter((dt) =>
    documents.some((d) => d.document_type === dt && d.file_url)
  ).length;
  const approved = DOC_TYPES.filter((dt) =>
    documents.some(
      (d) => d.document_type === dt && d.validation_status === "approved"
    )
  ).length;
  const pct = total > 0 ? Math.round((uploaded / total) * 100) : 0;

  const triggerUpload = (docType: TenantDocumentType) => {
    if (!tenantId) return;
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".pdf,.doc,.docx,image/*";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      setUploading(docType);
      try {
        await onUpload(docType, file ?? undefined);
      } finally {
        setUploading(null);
      }
    };
    input.click();
  };

  if (!tenantId) {
    return (
      <div className="doc-checklist-card">
        <h3 className="tenant-card-section-title">
          <FileText size={18} aria-hidden />
          {t("Documents", "Documents")}
        </h3>
        <p className="doc-checklist-empty">
          {t(
            "Sélectionnez un locataire pour voir les documents.",
            "Select a tenant to see documents."
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="doc-checklist-card">
      <div className="doc-checklist-header">
        <h3 className="tenant-card-section-title">
          <FileText size={18} aria-hidden />
          {t("Documents", "Documents")}
        </h3>
        <span className="doc-checklist-progress">
          {uploaded}/{total}
          <span className="doc-checklist-progress-label">
            {t("téléversés", "uploaded")}
          </span>
        </span>
      </div>

      {/* Progress bar */}
      <div className="doc-checklist-bar-wrap">
        <div
          className="doc-checklist-bar"
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={uploaded}
          aria-valuemin={0}
          aria-valuemax={total}
        />
      </div>

      {/* Checklist items */}
      <ul className="doc-checklist-list">
        {DOC_TYPES.map((docType) => {
          const doc = documents.find(
            (d) => d.document_type === docType && d.file_url
          );
          const req = requirements.find((r) => r.document_type === docType);
          const isUploaded = !!doc;

          return (
            <li key={docType} className="doc-checklist-item">
              <div className="doc-checklist-item-left">
                {isUploaded ? (
                  statusIcon(doc.validation_status)
                ) : (
                  <div className="doc-checklist-empty-circle" />
                )}
                <div className="doc-checklist-item-info">
                  <span className="doc-checklist-item-name">
                    {getTenantDocumentTypeLabel(docType, lang)}
                  </span>
                  {isUploaded && (
                    <span className="doc-checklist-item-status">
                      {getValidationStatusLabel(doc.validation_status, lang)}
                    </span>
                  )}
                  {!isUploaded && req && (
                    <span className="doc-checklist-item-deadline">
                      {t("requis avant le", "required by")}{" "}
                      {new Date(req.required_at).toLocaleDateString(
                        lang === "en" ? "en-CA" : "fr-CA"
                      )}
                    </span>
                  )}
                </div>
              </div>

              <div className="doc-checklist-item-actions">
                {isUploaded && doc.file_url && (
                  <a
                    href={doc.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="doc-checklist-view-link"
                    title={t("Voir le document", "View document")}
                  >
                    <ExternalLink size={14} />
                  </a>
                )}
                <button
                  type="button"
                  className="doc-checklist-upload-btn"
                  disabled={uploading === docType}
                  onClick={() => triggerUpload(docType)}
                >
                  <Upload size={14} />
                  <span>
                    {uploading === docType
                      ? t("...", "...")
                      : isUploaded
                        ? t("Remplacer", "Replace")
                        : t("Téléverser", "Upload")}
                  </span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
