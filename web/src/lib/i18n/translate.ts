import { DEFAULT_LANGUAGE, type Language } from "./config";
import { messages } from "./messages";

export type TranslationValues = Record<string, string | number>;
export type Translate = (key: string, values?: TranslationValues) => string;

function lookup(language: Language, key: string): string | undefined {
  const value = key
    .split(".")
    .reduce<unknown>(
      (node, part) =>
        node && typeof node === "object"
          ? (node as Record<string, unknown>)[part]
          : undefined,
      messages[language]
    );
  return typeof value === "string" ? value : undefined;
}

export function createTranslator(language: Language): Translate {
  return (key, values) => {
    const template =
      lookup(language, key) ?? lookup(DEFAULT_LANGUAGE, key) ?? key;
    if (!values) {
      return template;
    }
    return template.replace(/\{\{(\w+)\}\}/g, (match, name) =>
      name in values ? String(values[name]) : match
    );
  };
}
