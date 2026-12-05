import { DEFAULT_LANGUAGE, type Language } from "./config";
import { messages } from "./messages";

export type TranslationValues = Record<string, string | number>;
export type Translate = (key: string, values?: TranslationValues) => string;

type MessageTree = { [key: string]: string | MessageTree };

function lookup(language: Language, key: string): string | undefined {
  let node: string | MessageTree | undefined = messages[language];
  for (const part of key.split(".")) {
    node = typeof node === "object" ? node[part] : undefined;
  }
  return typeof node === "string" ? node : undefined;
}

function resolve(language: Language, key: string, count: unknown) {
  if (typeof count === "number") {
    const plural = new Intl.PluralRules(language).select(count);
    return (
      lookup(language, `${key}_${plural}`) ?? lookup(language, `${key}_other`)
    );
  }
  return lookup(language, key);
}

export function createTranslator(language: Language): Translate {
  return (key, values) => {
    const template =
      resolve(language, key, values?.count) ??
      resolve(DEFAULT_LANGUAGE, key, values?.count) ??
      key;
    if (!values) {
      return template;
    }
    return template.replace(/\{\{(\w+)\}\}/g, (match, name) =>
      name in values ? String(values[name]) : match
    );
  };
}
