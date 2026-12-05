import type { Language } from "../config";
import { de } from "./de";
import { type Messages, en } from "./en";
import { fr } from "./fr";

export const messages: Record<Language, Messages> = { en, fr, de };
