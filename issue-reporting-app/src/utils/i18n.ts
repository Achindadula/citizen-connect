import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      "welcome": "Welcome",
      "reportIssue": "Report Issue",
      "myIssues": "My Issues",
      "login": "Login",
      "register": "Register",
      "logout": "Logout",
      "dashboard": "Dashboard",
      "announcements": "Announcements",
      "title": "Title",
      "description": "Description",
      "category": "Category",
      "status": "Status",
      "address": "Address",
      "photo": "Photo",
      "submit": "Submit",
      "cancel": "Cancel",
      "edit": "Edit",
      "delete": "Delete",
      "pending": "Pending",
      "inProgress": "In Progress",
      "resolved": "Resolved",
      "rejected": "Rejected",
    }
  },
  si: {
    translation: {
      "welcome": "ආයුබෝවන්",
      "reportIssue": "ගැටළුව වාර්තා කරන්න",
      "myIssues": "මගේ ගැටළු",
      "login": "පුරන්න",
      "register": "ලියාපදිංචි වන්න",
      "logout": "නික්මෙන්න",
      "dashboard": "උපකරණ පුවරුව",
      "announcements": "නිවේදන",
      "title": "මාතෘකාව",
      "description": "විස්තරය",
      "category": "වර්ගය",
      "status": "තත්ත්වය",
      "address": "ලිපිනය",
      "photo": "ඡායාරූපය",
      "submit": "යොමු කරන්න",
      "cancel": "අවලංගු කරන්න",
      "edit": "සංස්කරණය",
      "delete": "මකන්න",
      "pending": "පොරොත්තුවෙන්",
      "inProgress": "ක්‍රියාවලියේ",
      "resolved": "විසඳුම",
      "rejected": "ප්‍රතික්ෂේප",
    }
  },
  ta: {
    translation: {
      "welcome": "வரவேற்பு",
      "reportIssue": "சிக்கல் அறிவிப்பு",
      "myIssues": "என் சிக்கல்கள்",
      "login": "உள்நுழைக",
      "register": "பதிவு",
      "logout": "வெளியேறு",
      "dashboard": "டாஷ்போர்டு",
      "announcements": "அறிவிப்புகள்",
      "title": "தலைப்பு",
      "description": "விளக்கம்",
      "category": "வகை",
      "status": "நிலை",
      "address": "முகவரி",
      "photo": "புகைப்படம்",
      "submit": "சமர்ப்பிக்கவும்",
      "cancel": "ரத்துசெய்",
      "edit": "திருத்து",
      "delete": "நீக்கு",
      "pending": "நிலுவையில்",
      "inProgress": "முன்னேற்றத்தில்",
      "resolved": "தீர்க்கப்பட்டது",
      "rejected": "நிராகரிக்கப்பட்டது",
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
