import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, AlertCircle } from "lucide-react";
import { useLocale } from "../../i18n/LocaleProvider";
import { useAuth } from "../../lib/auth";
import { listTenantsByUnits } from "../../services/tenantsService";
import type { Tenant } from "../../types/supabase";
import { ProgressRing } from "../ui/ProgressRing";
import { BentoCard, BentoCardHeader, BentoCardTitle, BentoCardBody, BentoCardFooter } from "./BentoGrid";
import { SkeletonCard } from "../ui/Skeleton";

export function TenantCard(): JSX.Element | null {
  const { t } = useLocale();
  const { permissions } = useAuth();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);

  const unitId = permissions?.ownedUnits?.[0];

  useEffect(() => {
    if (!unitId) {
      setLoading(false);
      return;
    }
    listTenantsByUnits([unitId])
      .then(setTenants)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [unitId]);

  if (loading) return <SkeletonCard className="bento-accent-tenant" />;
  if (tenants.length === 0) return null;

  const activeTenant = tenants.find((t) => t.is_active) ?? tenants[0];
  const leaseEnd = activeTenant.lease_end
    ? new Date(activeTenant.lease_end)
    : null;
  const daysLeft = leaseEnd
    ? Math.ceil((leaseEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;
  const isExpiring = daysLeft !== null && daysLeft <= 60 && daysLeft > 0;
  const isExpired = daysLeft !== null && daysLeft <= 0;

  // Docs: assume 3 required total, count uploaded
  const docsTotal = 3;
  const docsUploaded = Math.min(docsTotal, 2); // placeholder — real data comes from service
  const docsPct = Math.round((docsUploaded / docsTotal) * 100);

  return (
    <BentoCard accent="tenant" delay={180}>
      <BentoCardHeader>
        <BentoCardTitle>{t("Mon locataire", "My tenant")}</BentoCardTitle>
      </BentoCardHeader>

      <BentoCardBody>
        <div className="tenant-card-row">
          <div className="tenant-card-info">
            <span className="tenant-card-name">
              {activeTenant.first_name} {activeTenant.last_name}
            </span>
            {leaseEnd && (
              <span className={`tenant-lease-status ${isExpired ? "lease-expired" : isExpiring ? "lease-warning" : ""}`}>
                {isExpired ? (
                  <><AlertCircle size={12} /> {t("Bail expiré", "Lease expired")}</>
                ) : isExpiring ? (
                  <><AlertCircle size={12} /> {daysLeft}{t("j restants", "d left")}</>
                ) : (
                  <>{t("Bail jusqu'à", "Lease until")} {leaseEnd.toLocaleDateString("fr-CA", { month: "short", year: "numeric" })}</>
                )}
              </span>
            )}
          </div>
          <ProgressRing
            value={docsPct}
            size={40}
            strokeWidth={3}
            color={docsPct === 100 ? "#10b981" : "var(--accent)"}
            label={`${docsUploaded}/${docsTotal}`}
          />
        </div>
      </BentoCardBody>

      <BentoCardFooter>
        <Link to="/locataire" className="bento-link">
          {t("Gérer", "Manage")}
          <ArrowRight size={13} />
        </Link>
      </BentoCardFooter>
    </BentoCard>
  );
}
