import * as StoreReview from "expo-store-review";

import { getData, saveData } from "@/services/local/async";
import { log } from "@/utils/logging";

const PROMPT_HISTORY_KEY = "device:reviewPromptHistory";
const PROMPT_CHANCE = 0.25;
const COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000;
const WINDOW_MS = 182 * 24 * 60 * 60 * 1000;
const MAX_PROMPTS_PER_WINDOW = 3;
const PROMPT_DELAY_MS = 1200;

async function getRecentPrompts(): Promise<number[]> {
  const history: number[] = (await getData(PROMPT_HISTORY_KEY)) ?? [];
  return history.filter((timestamp) => Date.now() - timestamp < WINDOW_MS);
}

export async function maybeRequestReview(chance = PROMPT_CHANCE) {
  try {
    if (Math.random() > chance) return;

    const recentPrompts = await getRecentPrompts();
    if (recentPrompts.length >= MAX_PROMPTS_PER_WINDOW) return;

    const lastPromptAt = Math.max(0, ...recentPrompts);
    if (Date.now() - lastPromptAt < COOLDOWN_MS) return;

    if (!(await StoreReview.isAvailableAsync())) return;

    setTimeout(async () => {
      try {
        await StoreReview.requestReview();
        await saveData(PROMPT_HISTORY_KEY, [
          ...(await getRecentPrompts()),
          Date.now()
        ]);
      } catch (error) {
        log(`Error requesting review: ${error}`, "error");
      }
    }, PROMPT_DELAY_MS);
  } catch (error) {
    log(`Error checking review prompt: ${error}`, "error");
  }
}
