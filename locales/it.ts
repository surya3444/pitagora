// Source of facts: reference/company-profile.pdf
const it = {
  meta: {
    title: "Pitagora Cultura & Formazione | Formazione e integrazione al lavoro",
    description:
      "Formiamo le persone nel loro Paese, seguiamo il percorso legale di ingresso e restiamo al loro fianco in Italia. Lavoriamo con scuole, università, editori e imprese.",
  },
  skip: "Vai al contenuto",
  nav: {
    label: "Principale",
    home: "Pitagora Cultura & Formazione, pagina iniziale",
    menu: "Menu",
    close: "Chiudi",
    how: "Come funziona",
    programmes: "Programmi",
    sectors: "Settori",
    partners: "Collaborazioni",
    contact: "Diventa partner",
    otherLanguage: "English",
    pause: "Ferma le animazioni",
    play: "Riprendi le animazioni",
  },
  hero: {
    title: ["La formazione", "è la porta."],
    text: "Prepariamo le persone al lavoro in Italia prima dell’arrivo, e restiamo al loro fianco dopo.",
    primary: "Diventa partner",
    secondary: "Scopri come funziona",
  },
  theorem: {
    title: "Il teorema di Pitagora, applicato alle persone.",
    text: "Siamo un ente di formazione di Monza, fondato nel 2021. Uniamo due cose che spesso restano separate: imparare e lavorare.",
    beats: [
      { sign: "", name: "Formazione", text: "Sedici tessere: lingua italiana, educazione civica, sicurezza, competenze tecniche." },
      { sign: "+", name: "Lavoro", text: "Nove tessere: un fabbisogno reale, verificato presso le imprese italiane." },
      { sign: "=", name: "Integrazione", text: "Venticinque tessere. Il quadrato grande si completa solo quando ci sono entrambe." },
    ],
    squared: "al quadrato",
  },
  gateway: {
    title: "Quattro porte, una dopo l’altra.",
    text: "Dal primo accordo con un istituto partner al lavoro quotidiano in Italia.",
    stages: [
      {
        title: "Mappatura della domanda e accordo",
        text: "Individuiamo fabbisogni di personale verificati presso le imprese italiane e firmiamo con l’istituto partner un Memorandum of Understanding (MoU) o un accordo operativo. Il documento definisce i profili dei candidati, la dimensione delle classi e le responsabilità di ciascuno.",
      },
      {
        title: "Selezione e formazione prima della partenza",
        // CLIENT TO CONFIRM: "docenti certificati"
        text: "L’istituto partner segue con noi la selezione e la pratica sul posto. Noi teniamo online oltre 100 ore di italiano, educazione civica e sicurezza sul lavoro, con docenti certificati.",
      },
      {
        title: "Certificazione e ingresso legale",
        // CLIENT TO CONFIRM: wording on Art. 23, internships and the role of the authorities
        text: "Chi supera le valutazioni finali di lingua e di tecnica riceve un attestato di formazione. Con i datori di lavoro e gli esperti legali seguiamo poi la richiesta di autorizzazione, tramite Art. 23 o tirocinio. La decisione spetta alle autorità competenti.",
      },
      {
        title: "Arrivo e integrazione",
        text: "Inserimento in azienda, tutoraggio, sostegno nella comunità e monitoraggio dopo l’arrivo, sia per chi lavora sia per chi accoglie.",
      },
    ],
  },
  flight: {
    title: "Poi si parte, preparati.",
    text: "Chi sale sull’aereo ha già studiato la lingua, le regole e la sicurezza sul lavoro. All’arrivo trova tutoraggio e sostegno nella comunità.",
    from: "Casa",
    to: "Italia",
  },
  programmes: {
    title: "Che cosa fa Pitagora",
    immigrants: {
      name: "Pitagora for Immigrants",
      lead: "Un ponte tra le imprese italiane che cercano personale e le persone che vogliono lavorare in Italia. La formazione si svolge nel Paese d’origine, prima della partenza.",
      facts: [
        {
          term: "Che cosa si studia",
          text: "Oltre 100 ore di italiano, educazione civica, diritti e doveri dei lavoratori e sicurezza sul lavoro. Si aggiungono moduli tecnici allineati all’Atlante delle Professioni.",
        },
        {
          term: "Canali di ingresso",
          // CLIENT TO CONFIRM: legal routes
          text: "Lavoriamo con i canali previsti dalla legge italiana: Art. 23 (Decreto Cutro), Decreto Flussi e Tirocini Formativi.",
        },
        {
          term: "Come si studia",
          text: "Su una piattaforma Moodle sviluppata per noi: videolezioni programmate, manuali digitali, verifiche delle competenze e tutor dal vivo.",
        },
      ],
      candidates: "Cerchi un percorso per te? Il portale dedicato è qui.",
      link: "pitagoraforimmigrants.com",
    },
    teachers: {
      name: "Formazione docenti e CLIL",
      // CLIENT TO CONFIRM: CLIL certification and accreditation
      text: "Percorsi di aggiornamento su misura per insegnanti, docenti universitari e reti di scuole: metodologie moderne, strumenti digitali per la classe, didattica inclusiva. I percorsi di certificazione CLIL insegnano a tenere la propria materia in un’altra lingua.",
      languages: ["Inglese", "Tedesco", "Francese"],
      languagesLabel: "Lingue dei percorsi CLIL",
    },
    materials: {
      name: "Materiali didattici nelle lingue locali",
      text: "I libri di testo nelle lingue locali spesso restano fermi a edizioni superate. Lavoriamo con dirigenti scolastici, direttori didattici ed editori perché gli studenti abbiano manuali e sussidi aggiornati, adatti alla loro età e scritti nella loro lingua.",
    },
    corporate: {
      name: "Formazione aziendale e crediti d’imposta",
      // CLIENT TO CONFIRM: tax credit advisory wording
      text: "Aiutiamo le imprese a individuare, maturare e recuperare i Crediti d’Imposta Formazione, mentre il personale acquisisce nuove competenze.",
    },
  },
  sectors: {
    title: "Sei settori, sei facce.",
    text: "Scegli un settore e le tessere si mettono al lavoro. In ognuno formiamo le persone con moduli tecnici dedicati.",
    close: "Chiudi il cubo",
    names: {
      construction: "Edilizia",
      healthcare: "Sanità e assistenza sociale",
      engineering: "Ingegneria meccanica ed elettrica",
      hospitality: "Ospitalità e turismo",
      textile: "Industria tessile",
      agriculture: "Agricoltura",
    },
  },
  partners: {
    title: "Chi sei?",
    text: "Scegli la tua organizzazione e guarda che cosa possiamo costruire insieme.",
    together: "Che cosa facciamo insieme",
    gain: "Che cosa ottieni",
    cta: "Parliamone",
    // CLIENT TO CONFIRM: outcomes for every partner type
    types: {
      institute: {
        name: "Istituto tecnico o professionale",
        together: "Laboratori tecnici pratici nel tuo Paese, tenuti insieme e abbinati ai nostri moduli di italiano, educazione civica e sicurezza.",
        gain: "Un canale strutturato tra i tuoi diplomati e le imprese italiane, e una certificazione congiunta allineata agli standard europei delle competenze.",
      },
      university: {
        name: "Università",
        together: "Programmi congiunti di formazione docenti, certificazioni CLIL in inglese, tedesco e francese, scambi accademici e supporto al riconoscimento dei titoli.",
        gain: "Una presenza accademica più ampia in Europa, l’aggiornamento del corpo docente e percorsi di studio transfrontalieri accreditati.",
      },
      language: {
        name: "Scuola di lingue o centro d’esame",
        together: "Corsi di italiano e di integrazione civica in modalità mista, con la nostra piattaforma Moodle e docenti dal vivo.",
        gain: "Corsi legati a esigenze concrete: contratti di lavoro italiani verificati e requisiti richiesti prima della partenza.",
      },
      publisher: {
        name: "Editore o rete di scuole",
        together: "Scriviamo, adattiamo e distribuiamo insieme manuali e materiali digitali moderni, adatti all’età degli studenti e nelle lingue locali.",
        gain: "Programmi di studio aggiornati, materiali pensati per tenere gli studenti a scuola e innovazione editoriale condivisa tra i territori partner.",
      },
      employer: {
        name: "Impresa o agenzia",
        together: "Previsione dei fabbisogni, preselezione dei candidati e inserimento strutturato tramite Art. 23 o Tirocini Formativi.",
        gain: "Meno ostacoli nella ricerca di personale, con persone già formate nella lingua, nella sicurezza e nella cultura del lavoro in Italia.",
      },
    },
  },
  contact: {
    title: "Costruiamo una collaborazione.",
    text: "Raccontaci chi sei e che cosa hai in mente. Accordi bilaterali, classi congiunte e progetti accademici sono i benvenuti.",
    address: "Indirizzo",
    phone: "Telefono",
    email: "Email",
    pec: "PEC",
    form: {
      name: "Nome e cognome",
      email: "Email",
      organisation: "Organizzazione",
      country: "Paese",
      partner: "Tipo di partner",
      choose: "Scegli",
      message: "Messaggio",
      consentBefore: "Ho letto l’",
      consentLink: "informativa sulla privacy",
      consentAfter: " e acconsento al trattamento dei miei dati per ricevere una risposta.",
      submit: "Invia il messaggio",
      sending: "Invio in corso",
      errors: {
        name: "Scrivi il tuo nome.",
        email: "Scrivi un indirizzo email valido, per esempio nome@scuola.it.",
        organisation: "Scrivi il nome della tua organizzazione.",
        country: "Scrivi il tuo Paese.",
        partner: "Scegli il tipo di partner.",
        message: "Scrivi un messaggio.",
        consent: "Serve il tuo consenso per poterti rispondere.",
      },
      successTitle: "Messaggio inviato.",
      successText: "Grazie. Ti risponderemo all’indirizzo che hai indicato.",
      failure: "Il messaggio non è partito. Il testo è ancora qui: riprova, oppure scrivici a",
    },
  },
  footer: { legal: "Note legali", privacy: "Privacy", cookie: "Cookie" },
  legalPages: {
    privacy: "Informativa sulla privacy",
    cookie: "Informativa sui cookie",
    // CLIENT TO CONFIRM: approved legal text needed before launch
    pending: "Il testo definitivo è in preparazione e sarà pubblicato qui prima della messa online del sito.",
    questions: "Per domande sui tuoi dati scrivi a",
    back: "Torna alla pagina iniziale",
  },
};

export default it;
