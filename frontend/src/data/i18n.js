const dict = {
  en: {
    home: "Home",
    browse: "Browse Jobs",
    postJob: "Post a Job",
    login: "Login",
    searchPlaceholder: "Search jobs or skills...",
    heroTitle: "Find skills or earn with yours",
    heroSubtitle:
      "Connect with local service providers or post part-time work. Tuition, repair, food, tailoring and more — one platform.",
    orderNow: "Browse Jobs",
    explore: "Explore",
    categories: "Categories",
    ourJobs: "Open Jobs",
    whyUs: "Why SkillFit",
    viewAll: "View all",
    apply: "Apply",
    location: "Location",
    budget: "Budget",
    getStarted: "Get Started",
    footerAbout:
      "SkillFit connects people who need services with skilled individuals looking for part-time opportunities.",
    rights: "All rights reserved.",
  },
  bn: {
    home: "হোম",
    browse: "কাজ খুঁজুন",
    postJob: "কাজ পোস্ট করুন",
    login: "লগইন",
    searchPlaceholder: "কাজ বা স্কিল খুঁজুন...",
    heroTitle: "স্কিল খুঁজুন অথবা নিজের স্কিল দিয়ে আয় করুন",
    heroSubtitle:
      "লোকাল সার্ভিস প্রোভাইডারের সাথে যোগাযোগ করুন বা পার্ট-টাইম কাজ পোস্ট করুন। টিউশন, মেরামত, খাবার, টেইলারিং — এক প্ল্যাটফর্মে।",
    orderNow: "কাজ দেখুন",
    explore: "এক্সপ্লোর",
    categories: "ক্যাটাগরি",
    ourJobs: "খোলা কাজ",
    whyUs: "কেন SkillFit",
    viewAll: "সব দেখুন",
    apply: "আবেদন করুন",
    location: "লোকেশন",
    budget: "বাজেট",
    getStarted: "শুরু করুন",
    footerAbout:
      "SkillFit সেবাপ্রয়োজনীয় মানুষদের সাথে দক্ষ ব্যক্তিদের সংযুক্ত করে যারা পার্ট-টাইম কাজ খুঁজছেন।",
    rights: "সর্বস্বত্ব সংরক্ষিত।",
  },
};

export function t(lang, key) {
  return dict[lang]?.[key] || dict.en[key] || key;
}
