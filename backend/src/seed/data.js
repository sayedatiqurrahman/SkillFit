export const CATEGORIES = [
  { slug: 'education', nameEn: 'Education', nameBn: 'শিক্ষা', descEn: 'Tutoring, academic help & skill training', descBn: 'টিউশন, একাডেমিক সাহায্য ও দক্ষতা প্রশিক্ষণ', icon: 'GraduationCap', color: 'bg-blue-500' },
  { slug: 'handicrafts', nameEn: 'Handicrafts', nameBn: 'হস্তশিল্প', descEn: 'Sewing, embroidery & handmade products', descBn: 'সেলাই, এমব্রয়ডারি ও হাতে তৈরি পণ্য', icon: 'Palette', color: 'bg-pink-500' },
  { slug: 'tailoring', nameEn: 'Tailoring', nameBn: 'টেইলারিং', descEn: 'Custom clothing & measurement services', descBn: 'কাস্টম পোশাক ও মাপ নেওয়ার সেবা', icon: 'Scissors', color: 'bg-purple-500' },
  { slug: 'events', nameEn: 'Events', nameBn: 'ইভেন্ট', descEn: 'Decoration, planning & event support', descBn: 'সাজসজ্জা, পরিকল্পনা ও ইভেন্ট সহায়তা', icon: 'PartyPopper', color: 'bg-orange-500' },
  { slug: 'home-repair', nameEn: 'Home Services', nameBn: 'গৃহসেবা', descEn: 'Cleaning, repair & maintenance', descBn: 'পরিষ্কার, মেরামত ও রক্ষণাবেক্ষণ', icon: 'Wrench', color: 'bg-yellow-500' },
  { slug: 'transport', nameEn: 'Transport', nameBn: 'যাতায়াত', descEn: 'Car rental, driver & vehicle booking', descBn: 'গাড়ি ভাড়া, ড্রাইভার ও যানবাহন বুকিং', icon: 'Car', color: 'bg-cyan-500' },
  { slug: 'food', nameEn: 'Homemade Food', nameBn: 'হোমমেড খাবার', descEn: 'Cakes, snacks & homemade meals', descBn: 'কেক, স্ন্যাকস ও ঘরে তৈরি খাবার', icon: 'ChefHat', color: 'bg-red-500' },
]

export const DEMO_PASSWORD = 'password123'

export const TEACHERS = [
  { name: 'Ayesha Rahman', email: 'ayesha@skillfit.test', location: 'Mirpur, Dhaka',
    offer: { category: 'education', title: 'Home Tutoring · Math', titleBn: 'হোম টিউশন · গণিত', ratingAvg: 4.9, ratingCount: 48, sessionsCompleted: 48, creditsPerHour: 1, description: 'Personalized math tutoring for secondary students.' } },
  { name: 'Karim Hossain', email: 'karim@skillfit.test', location: 'Banani, Dhaka',
    offer: { category: 'home-repair', title: 'AC & Fridge Repair', titleBn: 'এসি ও ফ্রিজ মেরামত', ratingAvg: 4.8, ratingCount: 32, sessionsCompleted: 32, creditsPerHour: 1, description: 'Home appliance troubleshooting and repair.' } },
  { name: 'Nusrat Jahan', email: 'nusrat@skillfit.test', location: 'Uttara, Dhaka',
    offer: { category: 'handicrafts', title: 'Embroidery & Boutique', titleBn: 'এমব্রয়ডারি ও বুটিক', ratingAvg: 5.0, ratingCount: 21, sessionsCompleted: 21, creditsPerHour: 1, description: 'Hand embroidery, boutique work, and beginner lessons.' } },
  { name: 'Rafi Ahmed', email: 'rafi@skillfit.test', location: 'Dhanmondi, Dhaka',
    offer: { category: 'events', title: 'Event Decoration', titleBn: 'ইভেন্ট ডেকোরেশন', ratingAvg: 4.7, ratingCount: 15, sessionsCompleted: 15, creditsPerHour: 1, description: 'Creative event styling and decoration planning.' } },
  { name: 'Maliha Chowdhury', email: 'maliha@skillfit.test', location: 'Agrabad, Chittagong',
    offer: { category: 'tailoring', title: 'Custom Tailoring', titleBn: 'কাস্টম টেইলারিং', ratingAvg: 4.8, ratingCount: 19, sessionsCompleted: 19, creditsPerHour: 1, description: 'Made-to-measure clothing and sewing lessons.' } },
  { name: 'Sajid Alam', email: 'sajid@skillfit.test', location: 'Sylhet Sadar, Sylhet',
    offer: { category: 'transport', title: 'Driving & City Rides', titleBn: 'ড্রাইভিং ও শহরের যাতায়াত', ratingAvg: 4.9, ratingCount: 27, sessionsCompleted: 27, creditsPerHour: 1, description: 'Safe local driving and practical driving lessons.' } },
  { name: 'Farzana Akter', email: 'farzana@skillfit.test', location: 'Dhanmondi, Dhaka',
    offer: { category: 'food', title: 'Homemade Cooking', titleBn: 'ঘরোয়া রান্না', ratingAvg: 5.0, ratingCount: 24, sessionsCompleted: 24, creditsPerHour: 1, description: 'Homemade meals, snacks, and cooking lessons.' } },
]

export const JOB_POSTER = { name: 'Demo Poster', email: 'poster@skillfit.test', location: 'Dhaka' }
export const DEMO_ADMIN = { name: 'Demo Admin', email: 'admin@skillfit.test', role: 'admin', location: 'Dhaka' }

export const JOBS = [
  { title: 'Math Tutor needed for Class 9', titleBn: 'নবম শ্রেণির গণিত টিউটর প্রয়োজন', category: 'education', location: 'Mirpur 10', city: 'Dhaka', budgetMin: 3000, budgetMax: 5000, type: 'Part-time', tag: 'Hot',
    description: 'Looking for an experienced math tutor for a Class 9 student, 3 days a week in the evening.' },
  { title: 'AC repair – same day preferred', titleBn: 'এসি মেরামত – একই দিনে চাই', category: 'home-repair', location: 'Banani', city: 'Dhaka', budgetMin: 800, budgetMax: 1500, type: 'Quick Job', tag: 'Urgent',
    description: 'Split AC is not cooling. Need a technician to check and fix it, ideally today.' },
  { title: 'Custom panjabi stitching (2 pcs)', titleBn: 'কাস্টম পাঞ্জাবি সেলাই (২টি)', category: 'tailoring', location: 'Agrabad', city: 'Chittagong', budgetMin: 1200, budgetMax: 1800, type: 'Part-time', tag: null,
    description: 'Need two custom-fit panjabis. Fabric will be provided. Measurements to be taken in person.' },
  { title: 'Birthday cake & snacks for 20 people', titleBn: '২০ জনের জন্মদিনের কেক ও স্ন্যাকস', category: 'food', location: 'Dhanmondi', city: 'Dhaka', budgetMin: 2000, budgetMax: 3500, type: 'Quick Job', tag: 'Popular',
    description: 'Homemade birthday cake plus assorted snacks for a party of 20 this weekend.' },
  { title: 'Wedding stage decoration', titleBn: 'বিয়ের স্টেজ সাজসজ্জা', category: 'events', location: 'Uttara', city: 'Dhaka', budgetMin: 15000, budgetMax: 25000, type: 'Quick Job', tag: null,
    description: 'Stage and entrance decoration for a medium-sized wedding. Floral theme preferred.' },
  { title: 'Hand embroidery work', titleBn: 'হাতের এমব্রয়ডারি কাজ', category: 'handicrafts', location: 'Zindabazar', city: 'Sylhet', budgetMin: 2500, budgetMax: 4000, type: 'Part-time', tag: null,
    description: 'Hand embroidery on 5 kameez pieces. Design samples will be shared.' },
  { title: 'Airport drop and city driving', titleBn: 'বিমানবন্দর যাত্রা ও শহরের ড্রাইভিং', category: 'transport', location: 'Uttara', city: 'Dhaka', budgetMin: 1000, budgetMax: 1800, type: 'Quick Job', tag: null,
    description: 'Looking for a reliable driver for an airport drop and a few city errands.' },
]