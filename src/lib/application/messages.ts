import type { Language } from "../types.js";

const en = {
  menu: "Main menu · Use /seizure, /sleep, /side-effect, /medication or /prescription followed by a record ID. /privacy · /help · /cancel",
  unavailable: "This protected feature is unavailable here. Do not send health information or documents.",
  invalid: "This action is unavailable or expired. Use /menu and reopen the record.",
  closed: "Interaction closed. Use /menu to return.",
  cleared: "Record deleted.",
  edit: "Enter your observation or structured fixture values. Review before confirming. /cancel closes the interaction.",
  dispute: "Enter the field names to dispute, separated by spaces.",
  medication: "Synthetic only. Choose Enter or correct, then send json: followed by name, strength, dose, frequency, timing and food fields.",
  fixture: "Awaiting a synthetic document fixture. Real prescription uploads are disabled.",
  review: "Review", confirm: "Confirm", history: "History", cancel: "Cancel draft", delete: "Delete record",
  handoff: "Request medication draft", preview: "Preview attested reminder", editButton: "Enter or correct",
};
const hi: typeof en = {
  menu: "मुख्य मेनू · रिकॉर्ड आईडी के साथ /seizure, /sleep, /side-effect, /medication या /prescription लिखें। /privacy · /help · /cancel",
  unavailable: "यह सुविधा यहाँ उपलब्ध नहीं है। स्वास्थ्य जानकारी या दस्तावेज़ न भेजें।",
  invalid: "कार्रवाई उपलब्ध नहीं है या समय समाप्त हो गया है। /menu से रिकॉर्ड फिर खोलें।",
  closed: "बातचीत बंद हुई। लौटने के लिए /menu लिखें।", cleared: "रिकॉर्ड मिटाया गया।",
  edit: "अपना विवरण या परीक्षण मान लिखें। पुष्टि से पहले समीक्षा करें। बंद करने के लिए /cancel लिखें।",
  dispute: "जिन फ़ील्ड पर आपत्ति है उनके नाम स्पेस से अलग करके लिखें।",
  medication: "केवल परीक्षण। दर्ज करें या सुधारें चुनें, फिर json: के साथ परीक्षण फ़ील्ड भेजें।",
  fixture: "परीक्षण दस्तावेज़ की प्रतीक्षा है। वास्तविक पर्चे अपलोड नहीं किए जा सकते।",
  review: "समीक्षा", confirm: "पुष्टि", history: "इतिहास", cancel: "मसौदा रद्द करें", delete: "रिकॉर्ड मिटाएँ",
  handoff: "दवा के मसौदे का अनुरोध", preview: "सत्यापित रिमाइंडर देखें", editButton: "दर्ज करें या सुधारें",
};
const bn: typeof en = {
  menu: "প্রধান মেনু · রেকর্ড আইডি দিয়ে /seizure, /sleep, /side-effect, /medication বা /prescription লিখুন। /privacy · /help · /cancel",
  unavailable: "এই সুবিধাটি এখানে পাওয়া যায় না। স্বাস্থ্য তথ্য বা নথি পাঠাবেন না।",
  invalid: "এই কাজটি করা যাচ্ছে না বা সময় শেষ হয়েছে। /menu থেকে রেকর্ডটি আবার খুলুন।",
  closed: "কথোপকথন বন্ধ হয়েছে। ফিরতে /menu লিখুন।", cleared: "রেকর্ড মুছে ফেলা হয়েছে।",
  edit: "আপনার পর্যবেক্ষণ বা পরীক্ষার তথ্য দিন। নিশ্চিত করার আগে দেখে নিন। বন্ধ করতে /cancel লিখুন।",
  dispute: "যে ক্ষেত্রগুলো নিয়ে আপত্তি, সেগুলোর নাম স্পেস দিয়ে আলাদা করে লিখুন।",
  medication: "কেবল পরীক্ষা। লিখুন বা সংশোধন করুন বেছে নিয়ে json: দিয়ে পরীক্ষার ক্ষেত্র পাঠান।",
  fixture: "পরীক্ষার নথির অপেক্ষায়। আসল প্রেসক্রিপশন আপলোড করা যাবে না।",
  review: "দেখে নিন", confirm: "নিশ্চিত করুন", history: "ইতিহাস", cancel: "খসড়া বাতিল", delete: "রেকর্ড মুছুন",
  handoff: "ওষুধের খসড়ার অনুরোধ", preview: "যাচাই করা রিমাইন্ডার দেখুন", editButton: "লিখুন বা সংশোধন করুন",
};

// Provisional localization for the synthetic application boundary.
export const applicationMessages = (language: Language) => language === "hi" ? hi : language === "bn" ? bn : en;

