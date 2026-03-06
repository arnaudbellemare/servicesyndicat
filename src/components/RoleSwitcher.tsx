import { useAuth, type UserRole } from "../lib/auth";
import { useLocale } from "../i18n/LocaleProvider";
import { User, Building2, Home, Wrench, Shield } from "lucide-react";

// Get portal URLs from environment variables with fallbacks (production defaults for nestreva.com)
const USER_PORTAL_URL =
  import.meta.env.VITE_SERVICE_PORTAL_URL ||
  import.meta.env.VITE_USER_PORTAL_URL ||
  (import.meta.env.PROD ? "https://client.nestreva.com" : "http://localhost:5173");
const MANAGER_PORTAL_URL =
  import.meta.env.VITE_MANAGER_PORTAL_URL ||
  (import.meta.env.PROD ? "https://admin.nestreva.com" : "http://localhost:5175");

const roleConfig: Record<UserRole, { icon: typeof User; labelFr: string; labelEn: string; portal: "manager" | "user" | "both" }> = {
  admin: { icon: Shield, labelFr: "Administrateur", labelEn: "Administrator", portal: "both" },
  manager: { icon: Building2, labelFr: "Gestionnaire", labelEn: "Manager", portal: "manager" },
  accountant: { icon: Building2, labelFr: "Comptable", labelEn: "Accountant", portal: "manager" },
  maintenance: { icon: Wrench, labelFr: "Maintenance", labelEn: "Maintenance", portal: "manager" },
  board_member: { icon: Building2, labelFr: "Membre du conseil", labelEn: "Board Member", portal: "both" },
  co_owner: { icon: Home, labelFr: "Copropriétaire", labelEn: "Co-Owner", portal: "user" },
  tenant: { icon: Home, labelFr: "Locataire", labelEn: "Tenant", portal: "user" },
};

interface RoleSwitcherProps {
  currentPortal: "manager" | "user";
}

export function RoleSwitcher({ currentPortal }: RoleSwitcherProps): JSX.Element | null {
  const { permissions } = useAuth();
  const { language, t } = useLocale();

  if (!permissions || permissions.roles.length <= 1) {
    return null;
  }

  const availableRoles = permissions.roles.filter(role => {
    const config = roleConfig[role];
    // Show roles that can access the other portal or both
    if (currentPortal === "manager") {
      return config.portal === "user" || config.portal === "both";
    } else {
      return config.portal === "manager" || config.portal === "both";
    }
  });

  if (availableRoles.length === 0) {
    return null;
  }

  const handleSwitch = (role: UserRole) => {
    const config = roleConfig[role];
    if (config.portal === "manager" || (config.portal === "both" && currentPortal === "user")) {
      // Switch to manager portal
      window.location.href = MANAGER_PORTAL_URL;
    } else {
      // Switch to user portal
      window.location.href = USER_PORTAL_URL;
    }
  };

  return (
    <div className="role-switcher">
      <div className="role-switcher-label">
        {t("Basculer vers", "Switch to")}:
      </div>
      <div className="role-switcher-options">
        {availableRoles.map(role => {
          const config = roleConfig[role];
          const Icon = config.icon;
          return (
            <button
              key={role}
              className="role-option"
              onClick={() => handleSwitch(role)}
            >
              <Icon size={16} />
              <span>{language === "fr" ? config.labelFr : config.labelEn}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Compact version for header
export function RoleSwitcherCompact({ currentPortal }: RoleSwitcherProps): JSX.Element | null {
  const { permissions, hasAnyRole } = useAuth();
  const { t } = useLocale();
  
  if (!permissions) return null;

  const canAccessManager = hasAnyRole(["admin", "manager", "accountant", "maintenance", "board_member"]);
  const canAccessUser = hasAnyRole(["admin", "board_member", "co_owner", "tenant"]);

  if (currentPortal === "manager" && !canAccessUser) return null;
  if (currentPortal === "user" && !canAccessManager) return null;

  return (
    <button
      className="portal-switch-btn"
      onClick={() => {
        if (currentPortal === "manager") {
          window.location.href = USER_PORTAL_URL;
        } else {
          window.location.href = MANAGER_PORTAL_URL;
        }
      }}
    >
      {currentPortal === "manager" 
        ? t("Portail utilisateur", "User Portal") 
        : t("Portail gestion", "Manager Portal")
      }
    </button>
  );
}
