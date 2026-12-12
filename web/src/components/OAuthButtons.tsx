import { faApple, faGoogle } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { Button } from "@/components/Button";
import { useT } from "@/lib/i18n/I18nProvider";

import "./OAuthButtons.css";

export function OAuthButtons({
  onApple,
  onGoogle,
  appleLoading,
  googleLoading
}: {
  onApple: () => void;
  onGoogle: () => void;
  appleLoading: boolean;
  googleLoading: boolean;
}) {
  const { t } = useT();

  return (
    <>
      <div className="auth-divider">
        <span>{t("signIn.orContinueWith")}</span>
      </div>

      <div className="oauth-buttons">
        <Button variant="outline" onClick={onApple} loading={appleLoading}>
          <span className="oauth-button-content">
            <FontAwesomeIcon icon={faApple} className="oauth-icon" />
            Apple
          </span>
        </Button>

        <Button variant="outline" onClick={onGoogle} loading={googleLoading}>
          <span className="oauth-button-content">
            <FontAwesomeIcon icon={faGoogle} className="oauth-icon" />
            Google
          </span>
        </Button>
      </div>
    </>
  );
}
