import type { Locale } from "@/lib/i18n";
import type { FaqItem, ProcessStep } from "@/components/services/types";

export type Service = {
  id: "solar-inverters" | "solar-panels" | "ev-chargers" | "charge-controllers" | "oem-bulk-supply";
  label: string;
  title: string;
  description: string;
  features: string[];
  inquiry: string;
};

export type ServicesContent = {
  hero: { badge: string; title: string; highlight: string; intro: string };
  services: Service[];
  processTitle: string;
  steps: ProcessStep[];
  faqHeading: string;
  faqs: FaqItem[];
  labels: {
    services: string;
    pricing: string;
    catalog: string;
    dealer: string;
    quote: string;
    process: string;
    faq: string;
    support: string;
    help: string;
  };
  dealerInquiry: string;
  bulkInquiry: string;
};

const english: ServicesContent = {
  hero: {
    badge: "Manufacturing & supply",
    title: "Solar & EV",
    highlight: "services",
    intro: "We manufacture and supply solar and EV equipment for dealers, OEM partners and institutions across India.",
  },
  labels: {
    services: "Choose a service",
    pricing: "Request bulk pricing",
    catalog: "View products",
    dealer: "Become a dealer",
    quote: "Get a quote",
    process: "How it works",
    faq: "FAQs",
    support: "Talk to our team",
    help: "Planning a bulk order?",
  },
  bulkInquiry: "Please share bulk pricing, minimum order quantities and delivery options.",
  dealerInquiry: "I would like to become a Fujitek dealer. Please share the requirements and next steps.",
  services: [
    {
      id: "solar-inverters",
      label: "Solar inverters",
      title: "Solar inverters",
      description: "Choose an on-grid, off-grid or hybrid inverter for a home or business. We help match the model to your power and backup needs.",
      features: [
        "Designed for Indian grid conditions and high temperatures",
        "Battery backup options for hybrid systems",
        "Monitoring dashboards on select models",
      ],
      inquiry: "Please help me select a solar inverter and share pricing for suitable models.",
    },
    {
      id: "solar-panels",
      label: "Solar panels",
      title: "Solar panel supply",
      description: "We supply solar modules for residential and commercial projects, from individual rooftops to multiple sites.",
      features: [
        "High-efficiency modules for on-grid and hybrid systems",
        "Manufacturer-backed warranty coverage",
        "Bulk orders for distributors and OEM partners",
      ],
      inquiry: "Please share solar panel specifications, warranty terms and pricing for my project.",
    },
    {
      id: "ev-chargers",
      label: "EV chargers",
      title: "EV charging equipment",
      description: "We manufacture chargers for everyday use in electric scooters and lithium-powered e-rickshaws.",
      features: [
        "Charger selection based on vehicle and battery type",
        "Charging designed to protect the battery",
        "Dealer and commercial supply in bulk",
      ],
      inquiry: "Please help me choose an EV charger for my vehicle and share a quote.",
    },
    {
      id: "charge-controllers",
      label: "Charge control",
      title: "Smart PWM charge controllers",
      description: "Our controllers regulate solar charging for off-grid battery systems. We help manufacturers select units for their equipment.",
      features: [
        "Protection against overcharging and deep discharge",
        "Controlled charging to support battery life",
        "OEM integration and volume pricing",
      ],
      inquiry: "Please share specifications and pricing for smart PWM solar charge controllers.",
    },
    {
      id: "oem-bulk-supply",
      label: "OEM & bulk",
      title: "OEM and bulk supply",
      description: "We work with manufacturers, dealers and institutional buyers to plan product specifications, order quantities and delivery.",
      features: [
        "Volume pricing across product categories",
        "Quality checks during production",
        "Pan-India dispatch and technical support after delivery",
      ],
      inquiry: "I am interested in OEM supply. Please share manufacturing options, pricing and delivery timelines.",
    },
  ],
  processTitle: "From inquiry to delivery",
  steps: [
    { title: "Share your needs", description: "Tell us about your application, power needs and order size." },
    { title: "Choose equipment", description: "We recommend compatible models and review specifications with you." },
    { title: "Confirm your quote", description: "Review prices, supply terms and delivery dates before you order." },
    { title: "Delivery & support", description: "We dispatch your order and provide technical support after delivery." },
  ],
  faqHeading: "Frequently asked questions",
  faqs: [
    {
      question: "Do you provide installation services?",
      answer:
        "Fujitek primarily focuses on manufacturing and product supply. Installation may be supported through partner networks.",
    },
    {
      question: "Do you support bulk or dealer orders?",
      answer: "Yes, we support OEM partnerships, dealer networks, and institutional bulk procurement.",
    },
    {
      question: "Which inverter types do you manufacture?",
      answer: "We manufacture on-grid, off-grid, and hybrid inverters for residential and commercial use.",
    },
    {
      question: "Do you manufacture EV chargers?",
      answer: "Yes, including lithium e-rickshaw chargers and electric scooter chargers.",
    },
  ],
};

const hindi: ServicesContent = {
  hero: {
    badge: "निर्माण और सप्लाई",
    title: "सोलर और ईवी",
    highlight: "सेवाएं",
    intro: "हम पूरे भारत में डीलरों, OEM पार्टनरों और संस्थानों के लिए सोलर और ईवी उपकरण बनाते हैं और उनकी सप्लाई करते हैं।",
  },
  labels: {
    services: "सेवा चुनें",
    pricing: "बल्क कीमत जानें",
    catalog: "प्रोडक्ट्स देखें",
    dealer: "डीलर बनें",
    quote: "कोटेशन पाएं",
    process: "ऑर्डर की प्रक्रिया",
    faq: "सवाल-जवाब",
    support: "टीम से बात करें",
    help: "बल्क में ऑर्डर करना चाहते हैं?",
  },
  bulkInquiry: "कृपया बल्क कीमत, न्यूनतम ऑर्डर और डिलीवरी के विकल्पों की जानकारी दें।",
  dealerInquiry: "मैं फुजीटेक का डीलर बनना चाहता हूँ। कृपया शर्तों और आगे की प्रक्रिया के बारे में बताएं।",
  services: [
    {
      id: "solar-inverters",
      label: "सोलर इन्वर्टर",
      title: "सोलर इन्वर्टर",
      description: "अपने घर या व्यवसाय के लिए ऑन-ग्रिड, ऑफ-ग्रिड या हाइब्रिड इन्वर्टर चुनें। हम आपकी बिजली और बैकअप की ज़रूरत के हिसाब से मॉडल सुझाते हैं।",
      features: [
        "भारतीय ग्रिड और उच्च तापमान के लिए डिज़ाइन",
        "हाइब्रिड सिस्टम के लिए बैटरी बैकअप के विकल्प",
        "चुनिंदा मॉडलों में मॉनिटरिंग डैशबोर्ड",
      ],
      inquiry: "कृपया सोलर इन्वर्टर चुनने में मेरी मदद करें और उपयुक्त मॉडलों की कीमत बताएं।",
    },
    {
      id: "solar-panels",
      label: "सोलर पैनल",
      title: "सोलर पैनल की सप्लाई",
      description: "हम घरों और व्यावसायिक प्रोजेक्ट्स के लिए सोलर मॉड्यूल सप्लाई करते हैं, चाहे एक छत के लिए हों या कई साइटों के लिए।",
      features: [
        "ऑन-ग्रिड और हाइब्रिड सिस्टम के लिए उच्च दक्षता वाले मॉड्यूल",
        "निर्माता की वारंटी",
        "डिस्ट्रीब्यूटर और OEM पार्टनरों के लिए बल्क ऑर्डर",
      ],
      inquiry: "कृपया सोलर पैनल की तकनीकी जानकारी, वारंटी और कीमत बताएं।",
    },
    {
      id: "ev-chargers",
      label: "ईवी चार्जर",
      title: "ईवी चार्जिंग उपकरण",
      description: "हम इलेक्ट्रिक स्कूटर और लिथियम बैटरी वाले ई-रिक्शा के लिए रोज़ाना इस्तेमाल होने वाले चार्जर बनाते हैं।",
      features: [
        "वाहन और बैटरी के अनुसार चार्जर का चयन",
        "बैटरी की सुरक्षा के लिए डिज़ाइन",
        "डीलरों और व्यवसायों के लिए बल्क सप्लाई",
      ],
      inquiry: "कृपया मेरे वाहन के लिए ईवी चार्जर चुनने में मदद करें और कोटेशन भेजें।",
    },
    {
      id: "charge-controllers",
      label: "चार्ज कंट्रोलर",
      title: "स्मार्ट PWM चार्ज कंट्रोलर",
      description: "हमारे कंट्रोलर ऑफ-ग्रिड सिस्टम में बैटरी की सोलर चार्जिंग नियंत्रित करते हैं। हम निर्माताओं को उनके उपकरण के लिए सही मॉडल चुनने में मदद करते हैं।",
      features: [
        "ओवरचार्ज और डीप डिस्चार्ज से सुरक्षा",
        "बैटरी की उम्र बढ़ाने के लिए नियंत्रित चार्जिंग",
        "OEM इंटीग्रेशन और बल्क कीमत",
      ],
      inquiry: "कृपया स्मार्ट PWM सोलर चार्ज कंट्रोलर की तकनीकी जानकारी और कीमत भेजें।",
    },
    {
      id: "oem-bulk-supply",
      label: "OEM सप्लाई",
      title: "OEM और बल्क सप्लाई",
      description: "हम निर्माताओं, डीलरों और संस्थानों के साथ मिलकर उपकरण की ज़रूरत, ऑर्डर की मात्रा और डिलीवरी तय करते हैं।",
      features: [
        "ऑर्डर की मात्रा के हिसाब से कीमत",
        "निर्माण के दौरान गुणवत्ता की जांच",
        "पूरे भारत में डिलीवरी और उसके बाद तकनीकी सहायता",
      ],
      inquiry: "कृपया OEM सप्लाई के विकल्प, कीमत और डिलीवरी के समय की जानकारी दें।",
    },
  ],
  processTitle: "पूछताछ से डिलीवरी तक",
  steps: [
    { title: "अपनी ज़रूरत बताएं", description: "उपयोग, बिजली की ज़रूरत और ऑर्डर की मात्रा बताएं।" },
    { title: "उपकरण चुनें", description: "हम उपयुक्त मॉडल सुझाते हैं और आपके साथ तकनीकी जानकारी की समीक्षा करते हैं।" },
    { title: "कोटेशन की पुष्टि करें", description: "ऑर्डर से पहले कीमत, सप्लाई की शर्तें और डिलीवरी की तारीख देखें।" },
    { title: "डिलीवरी और सहायता", description: "हम आपका ऑर्डर भेजते हैं और डिलीवरी के बाद तकनीकी सहायता देते हैं।" },
  ],
  faqHeading: "अक्सर पूछे जाने वाले सवाल",
  faqs: [
    {
      question: "क्या आप इंस्टॉलेशन सेवाएं देते हैं?",
      answer:
        "फुजीटेक मुख्य रूप से मैन्युफैक्चरिंग और प्रोडक्ट सप्लाई पर केंद्रित है। इंस्टॉलेशन पार्टनर नेटवर्क के माध्यम से सपोर्ट किया जा सकता है।",
    },
    {
      question: "क्या आप बल्क या डीलर ऑर्डर सपोर्ट करते हैं?",
      answer: "हाँ, हम OEM पार्टनरशिप, डीलर नेटवर्क और संस्थागत बल्क प्रोक्योरमेंट सपोर्ट करते हैं।",
    },
    {
      question: "आप कौन-कौन से इन्वर्टर बनाते हैं?",
      answer: "हम रेजिडेंशियल और कमर्शियल उपयोग के लिए ऑन-ग्रिड, ऑफ-ग्रिड और हाइब्रिड इन्वर्टर बनाते हैं।",
    },
    {
      question: "क्या आप ईवी चार्जर भी बनाते हैं?",
      answer: "हाँ, हम लिथियम ई-रिक्शा चार्जर और इलेक्ट्रिक स्कूटी चार्जर सहित उत्पाद बनाते हैं।",
    },
  ],
};

export function getServicesContent(locale: Locale) {
  return locale === "hi" ? hindi : english;
}

const categories: Record<Service["id"], string> = {
  "solar-inverters": "Inverter",
  "solar-panels": "Panel",
  "ev-chargers": "EV Charger",
  "charge-controllers": "Controller",
  "oem-bulk-supply": "OEM",
};

export function getServiceInquiry(locale: Locale, id: string) {
  const content = getServicesContent(locale);
  if (id === "dealer") return { category: "Bulk", message: content.dealerInquiry };
  if (id === "bulk") return { category: "Bulk", message: content.bulkInquiry };
  const service = content.services.find(item => item.id === id);
  if (service) return { category: categories[service.id], message: service.inquiry };
}
