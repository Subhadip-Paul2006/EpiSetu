import type { Language } from "../types.js";

// Provisional wording for synthetic previews only.
export const reminderMessages = {
  en: "Your configured medication reminder is due. Please check your clinician-provided instructions.",
  hi: "आपके तय किए गए दवा अनुस्मारक का समय हो गया है। कृपया अपने चिकित्सक के निर्देश देखें।",
  bn: "আপনার নির্ধারিত ওষুধের অনুস্মারকের সময় হয়েছে। অনুগ্রহ করে আপনার চিকিৎসকের নির্দেশ দেখুন।",
} satisfies Record<Language, string>;
