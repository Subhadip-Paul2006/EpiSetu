import type { Language, Reply } from "./types.js";

const en = {
    welcome: "EpiSetu is a synthetic-only research prototype. Choose a language.",
    language: "Choose a language.",
    consent: "EpiSetu is a research prototype, not a neurologist or emergency service. AI is unavailable. Participation is voluntary. Do not submit real medical information. You can withdraw or request deletion. Do you explicitly consent to storing minimal onboarding preferences?",
    accepted: "Consent recorded. You may set an optional synthetic nickname with /name WORD, or /skip.",
    declined: "Consent declined. No personalized features are active. Use /start to begin again.",
    name: "Use /name WORD for an optional synthetic nickname, or /skip. Do not use a real name.",
    role: "Choose your role. Caregiver access to another person is unavailable.",
    age: "Choose an age category. Minor accounts require guardian review, which is unavailable.",
    timezone: "Choose a time zone for non-clinical preferences.",
    complete: "Synthetic onboarding complete. No medical, reminder, voice, or AI service is available.",
    minor: "Guardian review is required but unavailable. Personalized features remain inactive.",
    help: "Commands: /start /help /privacy /language /withdraw /delete. This prototype provides no medical assistance.",
    privacy: "Only minimal onboarding state is stored after explicit consent. A Telegram user ID, stage and language may be stored before consent. No medical content is stored. /withdraw removes preferences; /delete asks to erase application state. Telegram chat history is outside this application's control.",
    unsupported: "That action is unavailable. Use /help. Do not send medical information.",
    medical: "This prototype cannot assess medical information or provide care advice. Contact a qualified healthcare professional; for an immediate emergency, contact local emergency services. This bot does not monitor or dispatch help.",
    private: "Please use a private chat. No personal state is processed in groups.",
    withdrawn: "Consent withdrawn. Personalized onboarding is stopped and profile preferences were removed. Use /delete to erase remaining application state.",
    deleteAsk: "Delete this bot's application state? Telegram chat history is outside this application's control.",
    deleted: "Application state deleted. Telegram chat history is outside this application's control.",
    cancelled: "Deletion cancelled.",
    invalid: "Choose one of the offered options.",
    duplicate: "Already handled.",
    nicknameInvalid: "Use /name followed by one synthetic nickname of 2–24 letters, or /skip.",
    noConsent: "Please read the consent information and choose explicitly.",
    resumed: "Continuing onboarding.",
    withdrawnStart: "Starting a new consent request.",
    langEn: "English", langHi: "हिन्दी", langBn: "বাংলা",
    yes: "I consent", no: "Decline", patient: "Patient", caregiver: "Caregiver",
    adult: "Adult", minorChoice: "Minor", utc: "UTC", kolkata: "Asia/Kolkata",
    dhaka: "Asia/Dhaka", confirm: "Delete", cancel: "Cancel",
} as const;

const messages = {
  en,
  hi: {
    welcome: "EpiSetu केवल कृत्रिम डेटा वाला शोध प्रोटोटाइप है। भाषा चुनें।",
    language: "भाषा चुनें।",
    consent: "EpiSetu एक शोध प्रोटोटाइप है, न्यूरोलॉजिस्ट या आपातकालीन सेवा नहीं। AI उपलब्ध नहीं है। भाग लेना स्वैच्छिक है। वास्तविक चिकित्सा जानकारी न भेजें। आप सहमति वापस ले सकते हैं या डेटा मिटाने का अनुरोध कर सकते हैं। क्या आप न्यूनतम प्रारंभिक प्राथमिकताएँ सहेजने की स्पष्ट सहमति देते हैं?",
    accepted: "सहमति दर्ज हुई। वैकल्पिक कृत्रिम उपनाम के लिए /name WORD या /skip लिखें।",
    declined: "सहमति अस्वीकार हुई। व्यक्तिगत सुविधाएँ बंद हैं। फिर शुरू करने के लिए /start लिखें।",
    name: "वैकल्पिक कृत्रिम उपनाम के लिए /name WORD या /skip लिखें। वास्तविक नाम न दें।",
    role: "अपनी भूमिका चुनें। किसी अन्य व्यक्ति के खाते तक देखभालकर्ता की पहुँच उपलब्ध नहीं है।",
    age: "आयु वर्ग चुनें। नाबालिगों के लिए अभिभावक समीक्षा चाहिए, जो उपलब्ध नहीं है।",
    timezone: "गैर-चिकित्सीय प्राथमिकताओं के लिए समय क्षेत्र चुनें।",
    complete: "कृत्रिम डेटा वाला प्रारंभिक सेटअप पूरा हुआ। चिकित्सा, रिमाइंडर, आवाज़ या AI सेवा उपलब्ध नहीं है।",
    minor: "अभिभावक समीक्षा आवश्यक है पर उपलब्ध नहीं है। व्यक्तिगत सुविधाएँ बंद रहेंगी।",
    help: "आदेश: /start /help /privacy /language /withdraw /delete। यह प्रोटोटाइप चिकित्सा सहायता नहीं देता।",
    privacy: "स्पष्ट सहमति के बाद केवल न्यूनतम प्रारंभिक स्थिति सहेजी जाती है। सहमति से पहले Telegram उपयोगकर्ता ID, चरण और भाषा सहेजे जा सकते हैं। चिकित्सा सामग्री नहीं सहेजी जाती। /withdraw प्राथमिकताएँ हटाता है; /delete ऐप की स्थिति मिटाने को कहता है। Telegram चैट इतिहास इस ऐप के नियंत्रण से बाहर है।",
    unsupported: "यह क्रिया उपलब्ध नहीं है। /help लिखें। चिकित्सा जानकारी न भेजें।",
    medical: "यह प्रोटोटाइप चिकित्सा जानकारी का आकलन या उपचार सलाह नहीं दे सकता। योग्य स्वास्थ्य पेशेवर से संपर्क करें; तत्काल आपात स्थिति में स्थानीय आपातकालीन सेवाओं से संपर्क करें। यह बॉट निगरानी या मदद भेजने का काम नहीं करता।",
    private: "कृपया निजी चैट का उपयोग करें। समूह में व्यक्तिगत स्थिति संसाधित नहीं होती।",
    withdrawn: "सहमति वापस ली गई। व्यक्तिगत सेटअप रुका और प्रोफ़ाइल प्राथमिकताएँ हटाई गईं। बची ऐप स्थिति मिटाने के लिए /delete लिखें।",
    deleteAsk: "इस बॉट की ऐप स्थिति मिटाएँ? Telegram चैट इतिहास इस ऐप के नियंत्रण से बाहर है।",
    deleted: "ऐप स्थिति मिटा दी गई। Telegram चैट इतिहास इस ऐप के नियंत्रण से बाहर है।",
    cancelled: "मिटाने का अनुरोध रद्द हुआ।",
    invalid: "दिए गए विकल्पों में से चुनें।",
    duplicate: "पहले ही संसाधित।",
    nicknameInvalid: "2–24 अक्षरों का कृत्रिम उपनाम /name के बाद लिखें, या /skip।",
    noConsent: "सहमति जानकारी पढ़ें और स्पष्ट विकल्प चुनें।",
    resumed: "प्रारंभिक सेटअप जारी है।",
    withdrawnStart: "नई सहमति प्रक्रिया शुरू हो रही है।",
    langEn: "English", langHi: "हिन्दी", langBn: "বাংলা",
    yes: "सहमति देता/देती हूँ", no: "अस्वीकार", patient: "मरीज़", caregiver: "देखभालकर्ता",
    adult: "वयस्क", minorChoice: "नाबालिग", utc: "UTC", kolkata: "Asia/Kolkata",
    dhaka: "Asia/Dhaka", confirm: "मिटाएँ", cancel: "रद्द करें",
  },
  bn: {
    welcome: "EpiSetu শুধু কৃত্রিম তথ্যের গবেষণা প্রোটোটাইপ। ভাষা বেছে নিন।",
    language: "ভাষা বেছে নিন।",
    consent: "EpiSetu একটি গবেষণা প্রোটোটাইপ, স্নায়ুরোগ বিশেষজ্ঞ বা জরুরি পরিষেবা নয়। AI উপলব্ধ নয়। অংশগ্রহণ স্বেচ্ছায়। প্রকৃত চিকিৎসা তথ্য পাঠাবেন না। আপনি সম্মতি প্রত্যাহার বা তথ্য মোছার অনুরোধ করতে পারেন। ন্যূনতম প্রাথমিক পছন্দ সংরক্ষণে আপনি কি স্পষ্ট সম্মতি দিচ্ছেন?",
    accepted: "সম্মতি নথিভুক্ত হয়েছে। ঐচ্ছিক কৃত্রিম ডাকনামের জন্য /name WORD বা /skip লিখুন।",
    declined: "সম্মতি দেওয়া হয়নি। ব্যক্তিগত সুবিধা বন্ধ। আবার শুরু করতে /start লিখুন।",
    name: "ঐচ্ছিক কৃত্রিম ডাকনামের জন্য /name WORD বা /skip লিখুন। প্রকৃত নাম দেবেন না।",
    role: "আপনার ভূমিকা বেছে নিন। অন্যের অ্যাকাউন্টে পরিচর্যাকারীর প্রবেশাধিকার নেই।",
    age: "বয়সের বিভাগ বেছে নিন। অপ্রাপ্তবয়স্কদের অভিভাবক পর্যালোচনা প্রয়োজন, যা উপলব্ধ নয়।",
    timezone: "অচিকিৎসা পছন্দের জন্য সময় অঞ্চল বেছে নিন।",
    complete: "কৃত্রিম তথ্যের প্রাথমিক সেটআপ শেষ। চিকিৎসা, রিমাইন্ডার, কণ্ঠ বা AI পরিষেবা নেই।",
    minor: "অভিভাবক পর্যালোচনা প্রয়োজন কিন্তু উপলব্ধ নয়। ব্যক্তিগত সুবিধা বন্ধ থাকবে।",
    help: "কমান্ড: /start /help /privacy /language /withdraw /delete। এই প্রোটোটাইপ চিকিৎসা সহায়তা দেয় না।",
    privacy: "স্পষ্ট সম্মতির পরে শুধু ন্যূনতম প্রাথমিক অবস্থা সংরক্ষিত হয়। সম্মতির আগে Telegram ব্যবহারকারী ID, ধাপ ও ভাষা রাখা হতে পারে। চিকিৎসা বিষয়বস্তু রাখা হয় না। /withdraw পছন্দ সরায়; /delete অ্যাপের অবস্থা মোছার অনুরোধ করে। Telegram চ্যাট ইতিহাস অ্যাপের নিয়ন্ত্রণে নেই।",
    unsupported: "এই কাজ উপলব্ধ নয়। /help লিখুন। চিকিৎসা তথ্য পাঠাবেন না।",
    medical: "এই প্রোটোটাইপ চিকিৎসা তথ্য মূল্যায়ন বা চিকিৎসা পরামর্শ দিতে পারে না। যোগ্য স্বাস্থ্যকর্মীর সঙ্গে যোগাযোগ করুন; তাৎক্ষণিক জরুরি অবস্থায় স্থানীয় জরুরি পরিষেবায় যোগাযোগ করুন। বট নজরদারি বা সাহায্য পাঠায় না।",
    private: "অনুগ্রহ করে ব্যক্তিগত চ্যাট ব্যবহার করুন। দলে ব্যক্তিগত অবস্থা প্রক্রিয়াকরণ হয় না।",
    withdrawn: "সম্মতি প্রত্যাহার করা হয়েছে। ব্যক্তিগত সেটআপ বন্ধ এবং প্রোফাইল পছন্দ সরানো হয়েছে। বাকি অ্যাপ অবস্থা মুছতে /delete লিখুন।",
    deleteAsk: "এই বটের অ্যাপ অবস্থা মুছবেন? Telegram চ্যাট ইতিহাস অ্যাপের নিয়ন্ত্রণে নেই।",
    deleted: "অ্যাপ অবস্থা মুছে দেওয়া হয়েছে। Telegram চ্যাট ইতিহাস অ্যাপের নিয়ন্ত্রণে নেই।",
    cancelled: "মোছা বাতিল হয়েছে।",
    invalid: "দেওয়া বিকল্পগুলির একটি বেছে নিন।",
    duplicate: "আগেই প্রক্রিয়াকৃত।",
    nicknameInvalid: "২–২৪ অক্ষরের কৃত্রিম ডাকনাম /name-এর পরে লিখুন, অথবা /skip।",
    noConsent: "সম্মতির তথ্য পড়ে স্পষ্ট বিকল্প বেছে নিন।",
    resumed: "প্রাথমিক সেটআপ চলছে।",
    withdrawnStart: "নতুন সম্মতি প্রক্রিয়া শুরু হচ্ছে।",
    langEn: "English", langHi: "हिन्दी", langBn: "বাংলা",
    yes: "সম্মতি দিচ্ছি", no: "অসম্মতি", patient: "রোগী", caregiver: "পরিচর্যাকারী",
    adult: "প্রাপ্তবয়স্ক", minorChoice: "অপ্রাপ্তবয়স্ক", utc: "UTC", kolkata: "Asia/Kolkata",
    dhaka: "Asia/Dhaka", confirm: "মুছুন", cancel: "বাতিল",
  },
} satisfies Record<Language, Record<keyof typeof en, string>>;

export type Key = keyof typeof en;
export const LOCALIZATION_KEYS = Object.keys(en) as Key[];
export function t(language: Language, key: Key): string {
  return messages[language][key];
}
export function languageOf(value: string | null | undefined): Language {
  return value === "hi" || value === "bn" ? value : "en";
}
export function choice(language: Language, key: Key, data: string): { text: string; data: string } {
  return { text: t(language, key), data };
}
export function reply(language: Language, key: Key, buttons?: Reply["buttons"]): Reply {
  return buttons ? { text: t(language, key), buttons } : { text: t(language, key) };
}
