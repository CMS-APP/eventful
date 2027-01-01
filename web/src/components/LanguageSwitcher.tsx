"use client";

import { faCheck, faGlobe } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";

import { useEffect, useRef, useState } from "react";

import { useT } from "@/lib/i18n/I18nProvider";
import {
  LANGUAGE_COOKIE,
  LANGUAGE_QUERY_PARAM,
  type Language,
  SUPPORTED_LANGUAGES
} from "@/lib/i18n/config";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

const LANGUAGE_NAMES: Record<Language, string> = {
  en: "English",
  fr: "Français",
  de: "Deutsch"
};

export function LanguageSwitcher() {
  const router = useRouter();
  const { language, t } = useT();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  function choose(next: Language) {
    setOpen(false);
    if (next === language) return;

    document.cookie = `${LANGUAGE_COOKIE}=${next}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;

    const url = new URL(window.location.href);
    if (url.searchParams.has(LANGUAGE_QUERY_PARAM)) {
      url.searchParams.delete(LANGUAGE_QUERY_PARAM);
      router.replace(`${url.pathname}${url.search}${url.hash}`);
    }
    router.refresh();
  }

  return (
    <div className="app-header-language" ref={menuRef}>
      <button
        type="button"
        className="app-header-language-button"
        onClick={() => setOpen((current) => !current)}
        title={t("header.language")}
      >
        <FontAwesomeIcon icon={faGlobe} />
        <span>{language.toUpperCase()}</span>
      </button>

      {open && (
        <div className="app-header-dropdown">
          {SUPPORTED_LANGUAGES.map((code) => (
            <button
              key={code}
              type="button"
              lang={code}
              className={`app-header-dropdown-item${code === language ? " is-active" : ""}`}
              onClick={() => choose(code)}
            >
              <span className="app-header-language-name">
                {LANGUAGE_NAMES[code]}
              </span>
              {code === language && <FontAwesomeIcon icon={faCheck} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
