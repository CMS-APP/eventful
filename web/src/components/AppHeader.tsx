"use client";

import {
  faBars,
  faChevronDown,
  faRightFromBracket,
  faShieldHalved,
  faUser
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { useEffect, useRef, useState } from "react";

import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useUser } from "@/contexts/UserContext";
import { useT } from "@/lib/i18n/I18nProvider";
import { getUserInitials } from "@/lib/initials";
import { signOutUser } from "@/services/firebase/user";

import "./AppHeader.css";

type AppHeaderProps = {
  authenticated?: boolean;
};

export function AppHeader({ authenticated = false }: AppHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, userData, isAdmin } = useUser();
  const { t } = useT();
  const [menuOpen, setMenuOpen] = useState(false);
  const [navMenuOpen, setNavMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navMenuRef = useRef<HTMLDivElement>(null);

  const accountHref = authenticated ? "/account" : "/";
  const accountActive =
    authenticated &&
    (pathname === "/account" || pathname.startsWith("/account/"));
  const adminActive = pathname.startsWith("/admin");
  const initials = getUserInitials(userData?.name, user?.email ?? undefined);
  const label = userData?.name || userData?.username || t("header.account");

  useEffect(() => {
    if (!menuOpen && !navMenuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (menuRef.current && !menuRef.current.contains(target)) {
        setMenuOpen(false);
      }
      if (navMenuRef.current && !navMenuRef.current.contains(target)) {
        setNavMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setNavMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen, navMenuOpen]);

  useEffect(() => {
    setMenuOpen(false);
    setNavMenuOpen(false);
  }, [pathname]);

  async function logout() {
    await signOutUser();
    router.push("/");
  }

  return (
    <header className="app-header">
      <div className="app-header-left">
        <Link
          href={accountHref}
          className="app-header-brand"
          aria-label={t("common.home")}
        >
          <Image
            src="/logo-white.png"
            alt=""
            width={28}
            height={28}
            className="app-header-logo-img"
            priority
          />
          <span className="app-header-wordmark">Eventful</span>
        </Link>

        {authenticated && (
          <nav className="app-header-nav">
            <Link
              href={accountHref}
              className={`app-header-nav-link${accountActive ? " is-active" : ""}`}
            >
              <FontAwesomeIcon icon={faUser} />
              <span>{t("header.account")}</span>
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                className={`app-header-nav-link${adminActive ? " is-active" : ""}`}
              >
                <FontAwesomeIcon icon={faShieldHalved} />
                <span>{t("header.admin")}</span>
              </Link>
            )}
          </nav>
        )}
      </div>

      <div className="app-header-right">
        <LanguageSwitcher />

        {authenticated && (
          <>
            <div className="app-header-nav-menu" ref={navMenuRef}>
              <button
                type="button"
                className="app-header-hamburger"
                onClick={() => setNavMenuOpen((open) => !open)}
                aria-expanded={navMenuOpen}
                aria-haspopup="menu"
                aria-label={t("header.menu")}
              >
                <FontAwesomeIcon icon={faBars} />
              </button>

              {navMenuOpen && (
                <div className="app-header-dropdown" role="menu">
                  <Link
                    href={accountHref}
                    className={`app-header-dropdown-item${accountActive ? " is-active" : ""}`}
                    role="menuitem"
                  >
                    <FontAwesomeIcon icon={faUser} />
                    <span>{t("header.account")}</span>
                  </Link>

                  {isAdmin && (
                    <Link
                      href="/admin"
                      className={`app-header-dropdown-item${adminActive ? " is-active" : ""}`}
                      role="menuitem"
                    >
                      <FontAwesomeIcon icon={faShieldHalved} />
                      <span>{t("header.admin")}</span>
                    </Link>
                  )}

                  <div className="app-header-dropdown-divider" />

                  <button
                    type="button"
                    className="app-header-dropdown-item app-header-logout"
                    onClick={logout}
                    role="menuitem"
                  >
                    <FontAwesomeIcon icon={faRightFromBracket} />
                    <span>{t("header.logOut")}</span>
                  </button>
                </div>
              )}
            </div>

            <Link
              href={accountHref}
              className="app-header-avatar-link"
              aria-label={t("header.account")}
            >
              <span className="app-header-avatar" aria-hidden="true">
                {initials}
              </span>
            </Link>

            <div className="app-header-menu" ref={menuRef}>
              <button
                type="button"
                className="app-header-avatar-button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <span className="app-header-avatar" aria-hidden="true">
                  {initials}
                </span>
                <span className="app-header-avatar-label">{label}</span>
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className={`app-header-chevron${menuOpen ? " is-open" : ""}`}
                />
              </button>

              {menuOpen && (
                <div className="app-header-dropdown" role="menu">
                  <button
                    type="button"
                    className="app-header-dropdown-item app-header-logout"
                    onClick={logout}
                    role="menuitem"
                  >
                    <FontAwesomeIcon icon={faRightFromBracket} />
                    <span>{t("header.logOut")}</span>
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </header>
  );
}
