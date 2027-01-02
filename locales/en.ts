import type { Dict } from "./index";

// Source of facts: reference/company-profile.pdf
const en: Dict = {
  meta: {
    title: "Pitagora Cultura & Formazione | Training and workforce integration",
    description:
      "We train people in their home countries, handle the legal route into Italy and stay with them after arrival. We work with schools, universities, publishers and employers.",
  },
  skip: "Skip to content",
  nav: {
    label: "Main",
    home: "Pitagora Cultura & Formazione, home page",
    menu: "Menu",
    close: "Close",
    how: "How it works",
    programmes: "Programmes",
    sectors: "Sectors",
    partners: "Partnerships",
    contact: "Become a partner",
    otherLanguage: "Italiano",
    pause: "Pause animations",
    play: "Resume animations",
  },
  hero: {
    title: ["Training is", "the gateway."],
    text: "We prepare people for work in Italy before they arrive, and stay with them once they do.",
    primary: "Become a partner",
    secondary: "See how it works",
  },
  theorem: {
    title: "Pythagoras’ theorem, applied to people.",
    text: "We are a training institution in Monza, Italy, founded in 2021. We join two things that are often kept apart: learning and working.",
    beats: [
      { sign: "", name: "Training", text: "Sixteen tiles: Italian language, civic education, safety, technical skills." },
      { sign: "+", name: "Work", text: "Nine tiles: a real need for staff, verified with Italian employers." },
      { sign: "=", name: "Integration", text: "Twenty-five tiles. The large square is only complete when both are there." },
    ],
    squared: "squared",
  },
  gateway: {
    title: "Four gateways, one after another.",
    text: "From the first agreement with a partner institution to everyday work in Italy.",
    stages: [
      {
        title: "Demand mapping and agreement",
        text: "We identify verified labour demand from Italian companies and sign a Memorandum of Understanding (MoU) or an operational agreement with the partner institution. It defines candidate profiles, class sizes and who is responsible for what.",
      },
      {
        title: "Selection and pre-departure training",
        // CLIENT TO CONFIRM: "certified instructors"
        text: "The partner institution manages screening and local practical training with us. We teach 100+ hours of Italian, civic education and workplace safety online, with certified instructors.",
      },
      {
        title: "Certification and legal entry",
        // CLIENT TO CONFIRM: wording on Art. 23, internships and the role of the authorities
        text: "Candidates who pass the final language and technical evaluations receive a training certificate. With employers and legal experts, we then follow the application for authorisation, through Art. 23 or an internship. The decision rests with the competent authorities.",
      },
      {
        title: "Arrival and integration",
        text: "Onboarding at work, tutoring, community support and follow-up after arrival, for the people who come and for the organisations that host them.",
      },
    ],
  },
  flight: {
    title: "Then they travel, prepared.",
    text: "By the time they board, people have already studied the language, the rules and workplace safety. When they arrive, tutoring and community support are there.",
    from: "Home",
    to: "Italy",
  },
  programmes: {
    title: "What Pitagora does",
    immigrants: {
      name: "Pitagora for Immigrants",
      lead: "We are a training institution in Monza, Italy: a bridge between Italian companies that need staff and people who want to work in Italy. The training takes place in their home country, before they leave.",
      facts: [
        {
          term: "What people study",
          text: "Over 100 hours of Italian, civic education, workers’ rights and duties, and workplace safety, plus technical modules aligned with Italy’s Atlante delle Professioni.",
        },
        {
          term: "How they study",
          text: "On a Moodle platform developed for us, with scheduled video lectures, digital textbooks, competency assessments and live tutors.",
        },
        {
          term: "Routes of entry",
          // CLIENT TO CONFIRM: legal routes
          text: "We work with the routes set out in Italian law: Art. 23 (Decreto Cutro), Decreto Flussi and Tirocini Formativi, which are structured training internships.",
        },
      ],
      gainsLabel: "What you get",
      gains: {
        // CLIENT TO CONFIRM: what candidates and companies are promised
        worker: { term: "If you are looking for work", text: "Language, safety and technical skills before you leave, a training certificate, and a tutor after you arrive." },
        company: { term: "If you are looking for staff", text: "People already trained in the language, safety and work culture of Italy, supported through legal entry and onboarding at your company." },
      },
      link: "pitagoraindia.com",
    },
    materials: {
      name: "Learning materials in local languages",
      text: "Textbooks in local languages often become outdated. We work with school principals, academic directors and publishers so that students have current, age-appropriate textbooks and learning aids, written in their own language.",
    },
  },
  sectors: {
    title: "Our sectors.",
    text: "Choose a sector or a profession. We train people for each one, with its own technical modules.",
    groups: ["Sectors", "More professions"],
    rolesLabel: "Job roles",
    names: {
      construction: "Construction",
      healthcare: "Healthcare and social assistance",
      engineering: "Mechanical and electrical engineering",
      hospitality: "Hospitality and tourism",
      textile: "Textile manufacturing",
      agriculture: "Agriculture",
      automotive: "Car repair and auto electrics",
      solar: "Solar panel installers",
      welding: "Welders",
      electrical: "Electricians",
      elderly: "Elderly care and live-in carers",
      childcare: "Childcare (babysitting)",
      housekeeper: "Executive housekeeper",
      domestic: "Domestic worker (colf)",
    },
    roles: {
      healthcare: ["Nurse", "Physiotherapist", "Midwife", "Healthcare assistant (OSS)", "Social care assistant (OSA)"],
      hospitality: [
        "Cook / Assistant cook", "Pizza chef / Assistant pizza chef", "Pastry chef / Assistant pastry chef", "Waiter",
        "Barista / Bartender", "Dishwasher / Kitchen porter", "Night porter", "Room attendant / Housekeeping staff",
      ],
    },
  },
  partners: {
    title: "Choose your sector and discover what we can build together.",
    together: "What we do together",
    gain: "What you gain",
    cta: "Let’s talk",
    // CLIENT TO CONFIRM: what we offer in every sector
    gainText: "For employers: people already trained in the language, safety and working culture of Italy. For institutes: a structured channel between your graduates and Italian employers.",
    types: {
      construction: "We train workers for Italian building sites: practice at the partner school, Italian for the site and safety at work.",
      healthcare: "We prepare healthcare and social care staff: practice at the partner school and Italian for talking with patients and colleagues. Where the law requires it, qualifications must also be recognised in Italy.",
      engineering: "We train mechanical and electrical technicians: practice at the partner school, technical Italian and safety in workshops and plants.",
      hospitality: "We train kitchen, dining room, bar and housekeeping staff: practice at the partner school, Italian for serving guests and safety at work.",
      textile: "We train operators for textile companies: practice at the partner school, Italian for the shop floor and machine safety.",
      agriculture: "We train farm workers: practice at the partner school, Italian for work in the fields and safety with vehicles and equipment.",
      automotive: "We train car mechanics and auto electricians: practice at the partner school, Italian for the workshop and safety at work.",
      solar: "We train solar panel installers: practice at the partner school, technical Italian and safety when working at height.",
      welding: "We train welders: practice at the partner school, technical Italian and safe use of equipment.",
      electrical: "We train electricians: practice at the partner school, technical Italian and electrical safety.",
      elderly: "We prepare carers for older people: practice at the partner school and Italian for everyday life with a family.",
      childcare: "We prepare babysitters: practice at the partner school, Italian for talking with children and parents, and safety at home.",
      housekeeper: "We prepare executive housekeepers: practice at the partner school and Italian for organising the floors and talking with guests.",
      domestic: "We prepare domestic workers: practice at the partner school, Italian for everyday life with a family and safety at home.",
    },
  },
  // CLIENT TO CONFIRM: drafts of the founder's and the director's words, to be approved by each of them
  founder: {
    title: "The founder’s message",
    lead: "Anyone who leaves home to work in Italy entrusts us with a part of their life.",
    text: [
      "That is why we start long before the journey. At our partner schools, people study Italian, the rules of the country and safety at work, and they learn the trade they are going to practise.",
      "We owe Italian companies the same care: people who are selected, prepared and supported after they arrive, too. To me, Pitagora is a bridge we cross together.",
    ],
    role: "Founder",
    director: {
      title: "The director’s words",
      lead: "People who prepare well arrive with confidence.",
      text: "Our job is to bring people, partner schools and companies together. To everyone who studies with us I say: take the language seriously. You will need it from the first day, on the building site, on the ward or in the kitchen. We work on the rest together, until you arrive and afterwards too.",
      role: "Director",
    },
  },
  contact: {
    title: "Let’s build a great project together.",
    text: "Tell us who you are and what you have in mind. Bilateral agreements, joint classes and academic projects are all welcome.",
    address: "Address",
    phone: "Phone",
    email: "Email",
    pec: "Certified email (PEC)",
    form: {
      name: "Full name",
      email: "Email",
      organisation: "Organisation",
      country: "Country",
      partner: "Sector",
      other: "Other",
      choose: "Choose",
      message: "Message",
      consentBefore: "I have read the ",
      consentLink: "privacy notice",
      consentAfter: " and agree to my data being used to answer me.",
      submit: "Send message",
      sending: "Sending",
      errors: {
        name: "Enter your name.",
        email: "Enter a valid email address, for example name@school.org.",
        organisation: "Enter the name of your organisation.",
        country: "Enter your country.",
        partner: "Choose a sector.",
        message: "Write a message.",
        consent: "We need your consent to be able to answer you.",
      },
      successTitle: "Message sent.",
      successText: "Thank you. We will reply to the address you gave us.",
      failure: "Your message was not sent. Your text is still here: try again, or write to us at",
    },
  },
  footer: { legal: "Legal", privacy: "Privacy", cookie: "Cookies" },
  notFound: "This gateway does not exist.",
  legalPages: {
    privacy: "Privacy notice",
    cookie: "Cookie notice",
    // CLIENT TO CONFIRM: approved legal text needed before launch
    pending: "The final text is being prepared and will be published here before the site goes live.",
    questions: "For questions about your data, write to",
    back: "Back to the home page",
  },
};

export default en;
