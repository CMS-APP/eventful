"use client";

import { faCheck } from "@fortawesome/free-solid-svg-icons";
import type { User } from "firebase/auth";

import { useEffect, useState } from "react";

import { Button } from "@/components/Button";
import { useToast } from "@/contexts/ToastContext";
import {
  type AppVersions,
  VERSION_PATTERN,
  getAppVersions,
  setAppVersions
} from "@/lib/appVersions";

const PLATFORMS = [
  { key: "ios", label: "iOS" },
  { key: "android", label: "Android" }
] as const;

export function AppVersionsCard({ user }: { user: User }) {
  const [saved, setSaved] = useState<AppVersions | null>(null);
  const [draft, setDraft] = useState<AppVersions>({ ios: "", android: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    async function load() {
      try {
        const versions = await getAppVersions(await user.getIdToken());
        setSaved(versions);
        setDraft({ ios: versions.ios ?? "", android: versions.android ?? "" });
      } catch (error) {
        console.error("Error fetching app versions:", error);
        toast.error("Couldn't load the current app versions");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [user, toast]);

  const changes = PLATFORMS.filter(
    ({ key }) => saved && draft[key] !== (saved[key] ?? "")
  );
  const invalid = PLATFORMS.filter(
    ({ key }) => !VERSION_PATTERN.test(draft[key] ?? "")
  );
  const canSave = !loading && !saving && changes.length > 0 && !invalid.length;

  async function save() {
    setSaving(true);
    try {
      const updates = Object.fromEntries(
        changes.map(({ key }) => [key, draft[key]])
      );
      const versions = await setAppVersions(await user.getIdToken(), updates);
      setSaved(versions);
      setDraft({ ios: versions.ios ?? "", android: versions.android ?? "" });
      toast.success(
        `Minimum version updated: ${changes
          .map(({ key, label }) => `${label} ${versions[key]}`)
          .join(", ")}`
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Couldn't save the versions"
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="chart-card-loading">
        <span className="chart-card-spinner" />
        <span>Loading...</span>
      </div>
    );
  }

  return (
    <div className="app-versions">
      <p className="app-versions-hint">
        Users below these versions are forced to update from the store.
      </p>
      <div className="app-versions-fields">
        {PLATFORMS.map(({ key, label }) => (
          <label className="app-versions-field" key={key}>
            <span className="app-versions-label">{label}</span>
            <input
              className={`app-versions-input${invalid.some((p) => p.key === key) ? " is-invalid" : ""}`}
              value={draft[key] ?? ""}
              placeholder="1.2.3"
              inputMode="decimal"
              disabled={saving}
              onChange={(event) =>
                setDraft({ ...draft, [key]: event.target.value.trim() })
              }
            />
          </label>
        ))}
      </div>
      <div className="app-versions-actions">
        <Button
          onClick={save}
          disabled={!canSave}
          loading={saving}
          size="small"
          icon={faCheck}
        >
          Save
        </Button>
      </div>
    </div>
  );
}
