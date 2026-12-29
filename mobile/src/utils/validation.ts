import { Alert } from "react-native";

import i18n from "@/locale/i18n";

import { containsProfanity } from "./profanity";

export function emailValid(email: string) {
  return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/.test(
    email
  );
}

function nameValid(value: string) {
  return /^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ'’-]*$/.test(value);
}

function usernameValid(value: string) {
  return /^(?=.*[A-Za-z])[A-Za-z0-9_.-]+$/.test(value);
}

function fieldLabel(type: string) {
  if (type === "first name")
    return i18n.t("services.validation.fieldFirstName");
  if (type === "last name") return i18n.t("services.validation.fieldLastName");
  return i18n.t("services.validation.fieldUsername");
}

export function passwordValid(password: string) {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_-])[A-Za-z\d!@#$%^&*(),.?":{}|<>_-]{8,}$/g.test(
    password
  );
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  message: string;
}

function joinWithAmpersand(items: string[]): string {
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(", ")} & ${items[items.length - 1]}`;
}

export function getPasswordStrength(password: string): PasswordStrength {
  if (password.length === 0) {
    return { score: 0, message: "" };
  }

  const missing: string[] = [];
  if (password.length < 8)
    missing.push(i18n.t("services.validation.passwordReqLength"));
  if (!/[a-z]/.test(password))
    missing.push(i18n.t("services.validation.passwordReqLowercase"));
  if (!/[A-Z]/.test(password))
    missing.push(i18n.t("services.validation.passwordReqUppercase"));
  if (!/\d/.test(password))
    missing.push(i18n.t("services.validation.passwordReqNumber"));
  if (!/[!@#$%^&*(),.?":{}|<>_-]/.test(password))
    missing.push(i18n.t("services.validation.passwordReqSymbol"));

  const criteriaMet = 5 - missing.length;

  if (missing.length === 0) {
    return { score: 4, message: "" };
  }

  const message = i18n.t("services.validation.passwordAdd", {
    requirements: joinWithAmpersand(missing)
  });

  if (criteriaMet <= 2) {
    return { score: 1, message };
  }
  if (criteriaMet === 3) {
    return { score: 2, message };
  }
  return { score: 3, message };
}

export type NameFieldCheckResult = {
  valid: boolean | null;
  message: string | null;
};

export function checkValue(value: string, type: string): NameFieldCheckResult {
  const label = fieldLabel(type);
  const trimmed = value.trim();
  const minLength = type === "username" ? 3 : 2;

  if (trimmed === "") {
    return {
      valid: null,
      message: i18n.t("services.validation.required", { field: label })
    };
  }
  if (trimmed.length < minLength) {
    return {
      valid: false,
      message: i18n.t("services.validation.minLength", {
        field: label,
        count: minLength
      })
    };
  }
  if (trimmed.length > 20) {
    return {
      valid: false,
      message: i18n.t("services.validation.maxLength", {
        field: label,
        count: 20
      })
    };
  }
  if (containsProfanity(trimmed)) {
    return {
      valid: false,
      message: i18n.t("services.validation.blockedWord", { field: label })
    };
  }
  if (type === "username" && !usernameValid(trimmed)) {
    return {
      valid: false,
      message: i18n.t("services.validation.usernameChars", { field: label })
    };
  }
  if ((type === "first name" || type === "last name") && !nameValid(trimmed)) {
    return {
      valid: false,
      message: i18n.t("services.validation.nameChars", { field: label })
    };
  }
  return { valid: true, message: null };
}

export function capitalize(str: string) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function checkNames(
  firstName: string,
  lastName: string,
  username: string
) {
  const firstNameCheck = checkValue(firstName, "first name");
  const lastNameCheck = checkValue(lastName, "last name");
  const usernameCheck = checkValue(username, "username");

  if (
    firstNameCheck?.valid === null &&
    lastNameCheck?.valid === null &&
    usernameCheck?.valid === null
  ) {
    Alert.alert(
      i18n.t("services.validation.missingDetailsTitle"),
      i18n.t("services.validation.missingDetailsMessage")
    );
    return false;
  }

  if (firstNameCheck?.valid !== true) {
    Alert.alert(
      i18n.t("services.validation.checkFirstNameTitle"),
      firstNameCheck?.message ??
        i18n.t("services.validation.invalidNamesFallback")
    );
    return false;
  }
  if (lastNameCheck?.valid !== true) {
    Alert.alert(
      i18n.t("services.validation.checkLastNameTitle"),
      lastNameCheck?.message ??
        i18n.t("services.validation.invalidNamesFallback")
    );
    return false;
  }
  if (usernameCheck?.valid !== true) {
    Alert.alert(
      i18n.t("services.validation.checkUsernameTitle"),
      usernameCheck?.message ??
        i18n.t("services.validation.invalidNamesFallback")
    );
    return false;
  }
  return true;
}

export function checkUsernameValid(username: string) {
  if (username.length === 0) {
    return {
      valid: false,
      helperText: i18n.t("services.validation.usernameRequired")
    };
  }

  const result = checkValue(username, "username");
  return {
    valid: result.valid ?? false,
    helperText: result.message ?? ""
  };
}

export function getInitials(firstName: string, lastName: string, name: string) {
  if (firstName && lastName) {
    return `${firstName.charAt(0).toUpperCase()}${lastName.charAt(0).toUpperCase()}`;
  }
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const first = words[0].charAt(0);
  const last = words.length > 1 ? words[words.length - 1].charAt(0) : "";
  return `${first}${last}`.toUpperCase();
}
