import type { Language } from "../config";
import { de } from "./de";
import { en } from "./en";
import { fr } from "./fr";

export const messages: Record<Language, unknown> = { en, fr, de };
