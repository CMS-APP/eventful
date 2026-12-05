import i18n from "@/locale/i18n";

export function getRandomPrompts(count: number): string[] {
  const prompts = i18n.t("photoBooth.photoPrompts", { returnObjects: true });
  const pool = Array.isArray(prompts) ? [...(prompts as string[])] : [];
  const result: string[] = [];

  for (let i = 0; i < count && pool.length > 0; i++) {
    const index = Math.floor(Math.random() * pool.length);
    result.push(pool.splice(index, 1)[0]);
  }

  return result;
}
