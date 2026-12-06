// Provisional interaction strings for local text or future voice adapters.
const messages = {
  en: { start: "Start a journal entry", review: "Review your entry", confirm: "Confirm entry", correct: "Correct entry", cancel: "Cancel draft" },
  hi: { start: "डायरी में नई प्रविष्टि शुरू करें", review: "अपनी प्रविष्टि की समीक्षा करें", confirm: "प्रविष्टि की पुष्टि करें", correct: "प्रविष्टि सुधारें", cancel: "मसौदा रद्द करें" },
  bn: { start: "ডায়েরিতে নতুন লেখা শুরু করুন", review: "আপনার লেখাটি দেখে নিন", confirm: "লেখাটি নিশ্চিত করুন", correct: "লেখাটি সংশোধন করুন", cancel: "খসড়া বাতিল করুন" },
} as const;

export function journalMessages(language: string) {
  return language === "hi" || language === "bn" ? messages[language] : messages.en;
}

export function formatJournalInstant(utc: string, zone: string, language: string): string | null {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(utc)) return null;
  const date = new Date(utc);
  if (!Number.isFinite(date.getTime()) || date.toISOString() !== utc) return null;
  const locale = language === "hi" ? "hi-IN" : language === "bn" ? "bn-BD" : "en-GB";
  try {
    return new Intl.DateTimeFormat(locale, { timeZone: zone, dateStyle: "medium", timeStyle: "short" }).format(date);
  } catch {
    return null;
  }
}

