import {
  faMagnifyingGlass,
  faUsers,
  faXmark
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { User } from "firebase/auth";

import { useEffect, useState } from "react";

import { useToast } from "@/contexts/ToastContext";
import { type AdminUserResult, searchAdminUsers } from "@/lib/adminUsers";

import { UserDetailPanel, displayName, initials } from "./UserDetailPanel";
import "./UsersTab.css";

const SEARCH_DELAY_MS = 300;

export function UsersTab({
  user,
  initialUser,
  onViewFeedback
}: {
  user: User;
  initialUser: AdminUserResult | null;
  onViewFeedback: () => void;
}) {
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AdminUserResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchedFor, setSearchedFor] = useState("");
  const [selected, setSelected] = useState<AdminUserResult | null>(initialUser);

  const trimmed = query.trim();

  useEffect(() => {
    if (!trimmed) {
      setResults([]);
      setSearchedFor("");
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    setSearching(true);

    const timer = setTimeout(async () => {
      try {
        const found = await searchAdminUsers(
          await user.getIdToken(),
          trimmed,
          controller.signal
        );
        setResults(found);
        setSearchedFor(trimmed);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Error searching users:", error);
        toast.error("User search failed");
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, SEARCH_DELAY_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, user, toast]);

  const showResults = Boolean(trimmed && searchedFor);

  return (
    <div className={`users-layout${selected ? " has-selection" : ""}`}>
      <aside className="users-sidebar">
        <div className="users-search">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="users-search-icon"
          />
          <input
            className="users-search-input"
            value={query}
            placeholder="Name, @username, full email or user ID"
            autoFocus
            onChange={(event) => setQuery(event.target.value)}
          />
          {searching ? (
            <span className="users-search-spinner" />
          ) : (
            query && (
              <button
                type="button"
                className="users-search-clear"
                onClick={() => setQuery("")}
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            )
          )}
        </div>

        {showResults && (
          <p className="users-list-heading">
            {results.length} {results.length === 1 ? "result" : "results"}
          </p>
        )}

        {showResults && !searching && results.length === 0 && (
          <p className="users-muted users-no-results">
            No users match &ldquo;{searchedFor}&rdquo;
          </p>
        )}

        {showResults && results.length > 0 && (
          <ul className="users-list">
            {results.map((result) => (
              <li key={result.uid}>
                <button
                  type="button"
                  className={`users-row${result.uid === selected?.uid ? " is-selected" : ""}`}
                  onClick={() => setSelected(result)}
                >
                  <span className="users-avatar">{initials(result)}</span>
                  <span className="users-row-text">
                    <span className="users-row-name">
                      {displayName(result)}
                    </span>
                    <span className="users-row-sub">
                      {result.email ??
                        (result.username ? `@${result.username}` : "")}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>

      <section className="users-detail">
        {selected ? (
          <UserDetailPanel
            authUser={user}
            user={selected}
            onBack={() => setSelected(null)}
            onViewFeedback={onViewFeedback}
          />
        ) : (
          <div className="users-placeholder">
            <FontAwesomeIcon
              icon={faUsers}
              className="users-placeholder-icon"
            />
            <p>Search for a user by name, username, full email or user ID.</p>
          </div>
        )}
      </section>
    </div>
  );
}
