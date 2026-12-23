export const APP_NAME = "AI Workplace Productivity Assistant";
export const APP_SHORT_NAME = "Workplace Assistant";
export const APP_DESCRIPTION =
  "One workspace for writing emails, summarising meetings, planning tasks, researching topics and asking an AI assistant.";

export const AI_DISCLAIMER =
  "AI-generated content can be inaccurate, incomplete or biased. Always review it before you use or share it, and don't enter confidential or personal information.";

/** head() metadata for a page inside the app. */
export function pageHead(title: string, description: string) {
  const full = `${title} | ${APP_SHORT_NAME}`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
