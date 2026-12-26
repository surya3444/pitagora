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
      lead: "A bridge between Italian companies that need staff and people who want to work in Italy. The training takes place in their home country, before they leave.",
      facts: [
        {
          term: "What people study",
          text: "Over 100 hours of Italian, civic education, workers’ rights and duties, and workplace safety, plus technical modules aligned with Italy’s Atlante delle Professioni.",
        },
        {
          term: "Routes of entry",
          // CLIENT TO CONFIRM: legal routes
          text: "We work with the routes set out in Italian law: Art. 23 (Decreto Cutro), Decreto Flussi and Tirocini Formativi, which are structured training internships.",
        },
        {
          term: "How they study",
          text: "On a Moodle platform developed for us, with scheduled video lectures, digital textbooks, competency assessments and live tutors.",
        },
      ],
      candidates: "Looking for a path for yourself? The dedicated portal is here.",
      link: "pitagoraforimmigrants.com",
    },
    teachers: {
      name: "Teacher training and CLIL",
      // CLIENT TO CONFIRM: CLIL certification and accreditation
      text: "Continuing education designed around teachers, faculty members and school networks: modern teaching methods, digital classroom tools, inclusive learning. The CLIL certification tracks train them to teach their own subject in another language.",
      languages: ["English", "German", "French"],
      languagesLabel: "Languages of the CLIL tracks",
    },
    materials: {
      name: "Learning materials in local languages",
      text: "Textbooks in local languages often become outdated. We work with school principals, academic directors and publishers so that students have current, age-appropriate textbooks and learning aids, written in their own language.",
    },
    corporate: {
      name: "Corporate training and tax credits",
      // CLIENT TO CONFIRM: tax credit advisory wording
      text: "We help companies identify, generate and recover Italian training tax credits (Crediti d’Imposta Formazione) while their staff learn new skills.",
    },
  },
  sectors: {
    title: "Six sectors, six faces.",
    text: "Choose a sector and the tiles get to work. We train people for each one, with its own technical modules.",
    close: "Close the cube",
    names: {
      construction: "Construction",
      healthcare: "Healthcare and social assistance",
      engineering: "Mechanical and electrical engineering",
      hospitality: "Hospitality and tourism",
      textile: "Textile manufacturing",
      agriculture: "Agriculture",
    },
  },
  partners: {
    title: "Who are you?",
    text: "Choose your organisation and see what we can build together.",
    together: "What we do together",
    gain: "What you gain",
    cta: "Let’s talk",
    // CLIENT TO CONFIRM: outcomes for every partner type
    types: {
      institute: {
        name: "Vocational or technical institute",
        together: "Hands-on technical workshops in your country, delivered together and paired with our Italian, civic and safety modules.",
        gain: "A structured channel between your graduates and Italian employers, and joint certification aligned with European skill standards.",
      },
      university: {
        name: "University",
        together: "Joint teacher training programmes, CLIL certifications in English, German and French, academic exchange and support with the recognition of qualifications.",
        gain: "A wider academic presence in Europe, professional development for your faculty and accredited cross-border study pathways.",
      },
      language: {
        name: "Language school or testing centre",
        together: "Blended courses in Italian language and civic integration, using our Moodle platform and live teachers.",
        gain: "Courses tied to concrete needs: verified Italian employment contracts and the requirements people must meet before departure.",
      },
      publisher: {
        name: "Publisher or school network",
        together: "We write, adapt and distribute modern, age-appropriate textbooks and digital materials together, in local languages.",
        gain: "Up-to-date curricula, materials designed to keep students in school, and editorial innovation shared across partner territories.",
      },
      employer: {
        name: "Employer or agency",
        together: "Demand forecasting, pre-screening of candidates and structured onboarding through Art. 23 or Tirocini Formativi.",
        gain: "Fewer obstacles in recruitment, with people already trained in the language, safety and working culture of Italy.",
      },
    },
  },
  contact: {
    title: "Let’s build a partnership.",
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
      partner: "Partner type",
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
        partner: "Choose a partner type.",
        message: "Write a message.",
        consent: "We need your consent to be able to answer you.",
      },
      successTitle: "Message sent.",
      successText: "Thank you. We will reply to the address you gave us.",
      failure: "Your message was not sent. Your text is still here: try again, or write to us at",
    },
  },
  footer: { legal: "Legal", privacy: "Privacy", cookie: "Cookies" },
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
