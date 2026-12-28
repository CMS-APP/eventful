"use client";

import { faLock } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { Button } from "@/components/Button";
import "@/components/EmptyState.css";

export function UnauthorizedAccess() {
  return (
    <main className="empty-state">
      <p className="empty-state-eyebrow">Restricted</p>
      <FontAwesomeIcon icon={faLock} className="empty-state-icon" />
      <h1 className="empty-state-title">Admin Access Required</h1>
      <p className="empty-state-text">
        This page is restricted to administrators only. Please contact an
        administrator if you believe you should have access.
      </p>
      <div className="empty-state-actions">
        <Button
          className="empty-state-primary"
          onClick={() => (window.location.href = "/account")}
        >
          Go back to account
        </Button>
      </div>
    </main>
  );
}
