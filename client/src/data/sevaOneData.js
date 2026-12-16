export const NAV_STRUCTURE = [
  { id: "home", label: "Home", labelKn: "ಮುಖಪುಟ" },
  { id: "about", label: "About Seva One", labelKn: "ಸೇವಾ ಒನ್ ಬಗ್ಗೆ" },
  { id: "departments", label: "Departments & Services", labelKn: "ಇಲಾಖೆಗಳು ಮತ್ತು ಸೇವೆಗಳು" },
  {
    id: "other-services",
    label: "Other Services",
    labelKn: "ಇತರ ಸೇವೆಗಳು",
    children: [
      { id: "e-sign", label: "e-Sign Services", desc: "Aadhaar-based digital document signing guidance" },
      { id: "holiday-calendar", label: "2027 Karnataka Holiday Calendar", desc: "Official Karnataka Government Holidays List" }
    ]
  },
  {
    id: "contact-menu",
    label: "Contact Us",
    labelKn: "ಸಂಪರ್ಕಿಸಿ",
    children: [
      { id: "contact", label: "Helpdesk & Support", desc: "080-44554455 (10 AM to 6 PM)" },
      { id: "department-contacts", label: "Department Contacts", desc: "Directory of nodal department helpdesks" }
    ]
  },
  {
    id: "status-menu",
    label: "Check Application Status",
    labelKn: "ಅರ್ಜಿ ಸ್ಥಿತಿ",
    children: [
      { id: "application-status", label: "Track Application Status", desc: "Check status using Application Reference ID" }
    ]
  },
  {
    id: "others-menu",
    label: "Others",
    labelKn: "ಇತರೆ",
    children: [
      { id: "faq", label: "FAQ", desc: "Frequently Asked Questions" },
      { id: "feedback", label: "Feedback", desc: "Public Feedback & Suggestions" },
      { id: "privacy-policy", label: "Website Policy", desc: "Privacy, Cookies & Hyperlinking Policies" }
    ]
  }
];

export const LEADERSHIP = {
  cm: {
    name: "Shri. D.K. Shivakumar",
    title: "Hon'ble Chief Minister, Government of Karnataka",
    image: "/assets/images/cm-108.webp",
    alt: "Portrait of Shri. D.K. Shivakumar, Hon'ble Chief Minister of Karnataka"
  },
  dcm: {
    name: "Dr. G. Parameshwara",
    title: "Hon'ble Deputy Chief Minister, Government of Karnataka",
    image: "/assets/images/dcm-108.webp",
    alt: "Portrait of Dr. G. Parameshwara, Hon'ble Deputy Chief Minister of Karnataka"
  }
};

export const PORTAL_STATS = [
  { value: "6,798", label: "Applications Received Today" },
  { value: "17,35,725", label: "Total Transactions" },
  { value: "1,564", label: "Services Integrated via SSO (571 in progress)" }
];

export const ANNOUNCEMENTS = [
  {
    text: "Seva One Mobile App launched on Google Play Store",
    date: "06 October 2026",
    actionLabel: "View details",
    targetPage: "promotions"
  },
  {
    text: "1564 services are integrated and available through Single Sign On, remaining 571 services are being integrated.",
    date: "Portal Update",
    actionLabel: "Browse departments",
    targetPage: "departments"
  },
  {
    text: "Honourable Chief Minister's Vidyarthi Sahaaya Hasta Scheme - Free Online Coaching for Various Competitive Examinations",
    date: "Citizen Scheme",
    actionLabel: "Click here to apply the service",
    targetPage: "signin"
  },
  {
    text: "2027 Karnataka Government Holidays List Released",
    date: "Notification",
    actionLabel: "Click here to view the complete list of holidays for 2027",
    targetPage: "holiday-calendar"
  }
];

export const ABOUT_CONTENT = {
  intro: [
    "Seva One is an initiative of Govt of Karnataka to deliver the Government services at the doorsteps of the citizens. Seva One will be integrated with various service delivery channels of Govt of Karnataka, citizen service centers such as Grama One, Janasevaka, Karnataka One, Bangalore One and aims to bring all departmental services on one platform. The objective is to provide Government services in a cashless, faceless and paperless manner. It is a step towards provision of accessible, cost-effective, accountable and transparent government services to citizens.",
    "Seva One provides a hassle free service delivery through reduced turnaround time, minimized visits to avail services and reduced opportunity cost. Seva One also aids the department in simplifying the processes of the department by removing cumbersome, time consuming and non-value add steps, thereby enhancing the citizen service delivery mechanism."
  ],
  objectives: [
    "Cashless, faceless and paperless delivery of government services",
    "Bring all departmental services onto one citizen platform",
    "Accessible, cost-effective, accountable and transparent services",
    "Reduce turnaround time and visits to government offices"
  ],
  channels: [
    "Seva One online portal",
    "Grama One centres",
    "Janasevaka door-step delivery",
    "Karnataka One centres",
    "Bangalore One centres"
  ]
};

export const DEPARTMENTS = [
  { name: "Agriculture Department", parent: "Agriculture Department", category: "Agriculture" },
  { name: "Agriculture Marketing Department", parent: "Department of Co-operation", category: "Agriculture" },
  { name: "AJSK (Atal Jana Snehi Kendra)", parent: "Revenue Department", category: "Revenue" },
  { name: "Animal Husbandry and Veterinary Service", parent: "Department of Animal Husbandry, Veterinary Services and Fisheries", category: "Agriculture" },
  { name: "Ayush Department", parent: "Health and Family Welfare Department", category: "Health" },
  { name: "Bangalore Development Authority", parent: "Urban Development Department", category: "Urban" },
  { name: "Bangalore Electricity Supply Company Limited (BESCOM)", parent: "Energy Department", category: "Energy" },
  { name: "Bangalore Metropolitan Transport Corporation", parent: "Transport Department", category: "Transport" },
  { name: "Bangalore Water Supply and Sewerage Board", parent: "Urban Development Department", category: "Urban" },
  { name: "Bhoomi and UPOR", parent: "Revenue Department", category: "Revenue" },
  { name: "CADA Directorate", parent: "Water Resources Department", category: "Water" },
  { name: "Cauvery Niravari Nigam Limited", parent: "Water Resources Department", category: "Water" },
  { name: "Centre for e-Governance", parent: "Department of Personnel and Administrative Reforms (e-Governance)", category: "Governance" },
  { name: "Centre for Entrepreneurship Development of Karnataka CEDOK", parent: "Skill Development, Entrepreneurship and Livelihood Department", category: "Skill & Labour" },
  { name: "Chamundeshwari Electricity Supply Company Limited", parent: "Energy Department", category: "Energy" },
  { name: "Karnataka Building and Other Construction Workers Welfare Board", parent: "Labour Department", category: "Skill & Labour" },
  { name: "Food, Civil Supplies and Consumer Affairs", parent: "Food & Civil Supplies Department", category: "Citizen Welfare" },
  { name: "Karnataka State Road Transport Corporation (KSRTC)", parent: "Transport Department", category: "Transport" },
  { name: "Social Welfare Department", parent: "Social Welfare Department", category: "Citizen Welfare" },
  { name: "Women and Child Development Department", parent: "Women and Child Development", category: "Citizen Welfare" },
  { name: "Department of Public Instruction", parent: "Primary and Secondary Education Department", category: "Education" },
  { name: "Rural Development and Panchayat Raj", parent: "RDPR Department", category: "Governance" }
];

export const FAQ_ITEMS = [
  { q: "1. What is SevaOne (Namma Seve)?", a: "SevaOne (Namma Seve) is the unified citizen services portal of the Government of Karnataka, delivering departmental G2C and G2B services through a single-window platform." },
  { q: "2. What is the objective of SevaOne?", a: "To deliver government services in a cashless, faceless, and paperless manner while reducing turnaround time and office visits." },
  { q: "3. Who can use SevaOne?", a: "Citizens of Karnataka, students, farmers, workers, and businesses/industries seeking state government services." },
  { q: "4. How can I access SevaOne?", a: "You can access SevaOne online at sevaone.karnataka.gov.in or through Grama One, Karnataka One, Bangalore One, and Janasevaka centres." },
  { q: "5. How do I register on SevaOne?", a: "Click 'Register / Sign In' to visit the official Seva One authentication portal and register using DigiLocker or mobile/email verification." },
  { q: "6. Is registration mandatory to access services?", a: "Browsing service information and tracking application status is public; submitting applications requires citizen sign-in." },
  { q: "7. How can I find a particular government service?", a: "Use the 'AI Search' bar on the homepage or browse the 'Departments & Services' directory." },
  { q: "8. How do I apply for a government service through SevaOne?", a: "Sign in on the official portal, select the service, fill in the application form, upload supporting documents, and complete any applicable fee payment." },
  { q: "9. How can I check the status of my application?", a: "Use 'Check Application Status' with your Application Reference Number on the official tracking page." },
  { q: "10. Can I download certificates issued through SevaOne?", a: "Yes, approved digitally signed certificates can be downloaded directly from your citizen dashboard." },
  { q: "11. Do I need to upload documents every time I apply for a service?", a: "Integrated DigiLocker and Single Sign-On reduce repeated document uploads where supported." },
  { q: "12. What is Single Sign-On (SSO) in SevaOne?", a: "SSO allows citizens to access 1,564 integrated departmental services using a single Seva One login." },
  { q: "13. Can I access services through my mobile phone?", a: "Yes, via the responsive web portal and the Seva One Mobile App on Google Play Store." },
  { q: "14. Can I apply for services without visiting a government office?", a: "Yes, online services are designed for end-to-end contactless delivery." },
  { q: "15. Where can I get assistance if I am unable to apply online?", a: "Visit your nearest Grama One, Karnataka One, or Bangalore One centre, or call the helpdesk at 080-44554455." },
  { q: "16. What should I do if my application is rejected?", a: "Check the rejection remarks in 'Check Application Status' and reapply with corrected details or documents." },
  { q: "17. How can I make payment for government services?", a: "Official portal payments support UPI, net banking, and debit/credit cards through the government payment gateway." },
  { q: "18. What should I do if I face technical issues while using SevaOne?", a: "Contact the Seva One Helpdesk at 080-44554455 (10 AM to 6 PM on government working days)." },
  { q: "19. Are all government services available on SevaOne?", a: "1,564 services are integrated via SSO and 571 additional services are being integrated across 142 departments." },
  { q: "20. Is there any additional charge for using SevaOne?", a: "Only notified government service/user charges apply as prescribed by the respective department." },
  { q: "21. How can I verify the authenticity of a certificate?", a: "Certificates carry a digital signature / QR verification reference verifiable on the official portal." },
  { q: "22. Does SevaOne provide services in Kannada?", a: "Yes, the portal provides an English and ಕನ್ನಡ (Kannada) language switcher." },
  { q: "23. Can businesses and industries use SevaOne?", a: "Yes. SevaOne envisages bringing Government-to-Business (G2B) services onto the unified platform, enabling businesses and industries to access applicable government services and approvals." }
];

export const PROMOTIONS = [
  {
    id: "launch",
    category: "Promotional Videos",
    title: "Namma Seve (Seva One) | Official Launch",
    description: "One Platform. Many Services. One Seamless Experience."
  },
  {
    id: "mobile-app",
    category: "Promotional Videos",
    title: "Seva One Mobile Application",
    description: "Seva One Mobile Application Launch on Play Store."
  },
  {
    id: "dasara-2026",
    category: "Promotional Videos",
    title: "Seva One Dasara Festival 2026",
    description: "Official Seva One promotional video for the Dasara festival 2026."
  },
  {
    id: "ksrtc-bus-pass",
    category: "Promotional Videos",
    title: "Student Bus Pass KSRTC 2025-26",
    description: "Official Seva One promotional video for the KSRTC student bus pass 2025-26."
  }
];

export const POLICY_SECTIONS = [
  {
    heading: "WEBSITE POLICIES",
    body: "We do not sell or share any personally identifiable information volunteered on this site to any third party (public/private). Any information provided to this website will be protected from loss, misuse, unauthorized access or disclosure, alteration, or destruction."
  },
  {
    heading: "COOKIES POLICY",
    body: "Cookies let you navigate between pages efficiently as they store your preferences (such as preferred language and font scaling), and generally improve your overall browsing experience of this portal."
  },
  {
    heading: "HYPERLINKING POLICY",
    body: "At many places in this website, you shall find links to other government portals and external websites. These links have been placed for your convenience. The department is not responsible for the contents or reliability of the linked websites."
  },
  {
    heading: "TERMS & CONDITIONS / PRIVACY POLICY / DISCLAIMER",
    body: "This AccessGov reconstruction is an academic/accessibility demonstration faithfully recreating publicly available information from sevaone.karnataka.gov.in. Official applications, Aadhaar/DigiLocker authentication, and payments must be completed only on the official Government of Karnataka portal."
  }
];
