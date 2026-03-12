/**
 * Profile / Settings page
 * Avatar, connected accounts, primary CTA – frosted-ui inspired layout
 */

import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, LogOut, ArrowLeft } from "lucide-react";
import { useAuth } from "../lib/auth";
import { useLocale } from "../i18n/LocaleProvider";
import { Card } from "../components/ui/Card";
import { Heading } from "../components/ui/Heading";
import { Text } from "../components/ui/Text";
import { Button } from "../components/ui/Button";

interface ConnectedAccount {
  id: string;
  name: string;
  nameEn: string;
  icon: string;
  connected: boolean;
  provider?: string;
}

const defaultAccounts: ConnectedAccount[] = [
  { id: "email", name: "Courriel", nameEn: "Email", icon: "✉️", connected: true, provider: "email" },
  { id: "syndicat", name: "Portail syndicat", nameEn: "Syndicate portal", icon: "🏠", connected: true, provider: "syndicat" }
];

export function ProfilePage(): JSX.Element {
  const { user, signOut } = useAuth();
  const { t, language } = useLocale();
  const navigate = useNavigate();

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ??
    user?.email?.split("@")[0] ??
    t("Invité", "Guest");

  const handle = user?.email ?? `@${displayName.toLowerCase().replace(/\s/g, "")}`;

  const accounts = defaultAccounts.map((a) => ({
    ...a,
    connected: a.id === "email" ? !!user?.email : true
  }));

  return (
    <section className="profile-page stack">
      <div className="row spread align-center" style={{ marginBottom: "1rem" }}>
        <p className="section-label-yucca" style={{ margin: 0 }}>{t("Profil", "Profile")}</p>
        <Button variant="ghost" onClick={() => navigate("/")}>
          <ArrowLeft size={16} style={{ marginRight: "0.5rem" }} />
          {t("Retour", "Back")}
        </Button>
      </div>
      <div className="profile-header row spread align-center">
        <div className="profile-avatar-section row align-center gap-4">
          <div className="profile-avatar" aria-hidden>
            {displayName[0]?.toUpperCase() ?? "?"}
          </div>
          <div>
            <Heading size="6" className="profile-name" style={{ margin: 0 }}>{displayName}</Heading>
            <Text size="2" color="gray" className="profile-handle">{handle}</Text>
          </div>
        </div>
        <Button
          variant="secondary"
          onClick={() => void signOut()}
          className="profile-signout"
          icon={<LogOut size={16} />}
        >
          {t("Déconnexion", "Sign out")}
        </Button>
      </div>

      <div className="profile-connected-section">
        <Heading size="3" className="profile-section-title">
          {t("Comptes connectés", "Connected accounts")}
        </Heading>
        <Card variant="surface" className="profile-connected-card">
          {accounts.map((acc) => (
            <div
              key={acc.id}
              className="profile-connected-row row spread align-center"
            >
              <div className="row align-center gap-3">
                <span className="profile-account-icon" aria-hidden>
                  {acc.icon}
                </span>
                <span className="profile-account-name">
                  {language === "en" ? acc.nameEn : acc.name}
                </span>
              </div>
              {acc.connected ? (
                <span className="profile-connected-badge">
                  <span className="profile-connected-dot" />
                  {t("Connecté", "Connected")}
                </span>
              ) : (
                <span className="profile-disconnected">{t("Non connecté", "Not connected")}</span>
              )}
            </div>
          ))}
        </Card>
      </div>

      <Link to="/" className="profile-cta" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        <Button variant="primary" className="profile-cta-btn">
          {t("Parcourir les services", "Browse services")}
        </Button>
        <ChevronRight size={20} aria-hidden />
      </Link>
    </section>
  );
}
