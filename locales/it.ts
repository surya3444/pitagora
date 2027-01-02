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
    how: "Processo",
    programmes: "Programmi",
    sectors: "Settori",
    partners: "Collaborazioni",
    contact: "Ricerca Lavoratori",
    otherLanguage: "English",
    pause: "Ferma le animazioni",
    play: "Riprendi le animazioni",
  },
  hero: {
    title: ["La formazione", "è la porta", "di ingresso."],
    text: "Formiamo i lavoratori per prepararli al lavoro in Italia prima dell’arrivo, affiancandoli nelle fasi successive.",
    primary: "Ricerca Lavoratori",
    secondary: "Processo",
  },
  theorem: {
    title: "Il teorema di Pitagora, applicato alle persone.",
    text: "Siamo un ente di formazione di Monza, fondato nel 2021. Uniamo due cose che spesso restano separate: imparare e lavorare.",
    beats: [
      { sign: "", name: "Formazione", text: "Sedici tessere: lingua italiana, educazione civica, sicurezza, competenze tecniche." },
      { sign: "+", name: "Lavoro", text: "Nove tessere: un fabbisogno reale, verificato presso le imprese italiane." },
      { sign: "=", name: "Integrazione", text: "Venticinque tessere. Il quadrato grande si completa solo quando ci sono entrambi." },
    ],
    squared: "al quadrato",
  },
  gateway: {
    title: "Quattro porte d’ingresso, una dopo l’altra.",
    text: "Si parte da un accordo con un istituto professionale partner per raggiungere un risultato: la conquista di un posto di lavoro in Italia.",
    stages: [
      {
        title: "Mappatura della domanda e accordo",
        text: "Individuiamo fabbisogni di personale verificati e indicati dalle imprese italiane e sottoscriviamo con l’istituto partner un Memorandum of Understanding (MoU) o un accordo operativo. Il documento definisce i profili dei candidati selezionati, il numero delle classi e i compiti di ciascuno.",
      },
      {
        title: "Selezione e formazione prima della partenza",
        // CLIENT TO CONFIRM: "docenti certificati"
        text: "L’istituto partner segue con noi la selezione e le attività formative sul posto. Eroghiamo online oltre 100 ore di lezione tra italiano, educazione civica e sicurezza sul lavoro, con docenti certificati, mentre le attività di formazione professionale qualificante vengono svolte presso la scuola partner.",
      },
      {
        title: "Certificazione e ingresso legale",
        // CLIENT TO CONFIRM: certificate recognised in Italy and the EU; wording on Art. 23, internships and the role of the authorities
        text: "Chi supera le valutazioni finali di lingua e di qualifica professionale riceve un attestato di formazione riconosciuto in Italia e nell’UE. In seguito alle richieste dei datori di lavoro, i candidati potranno ottenere il visto d’ingresso in Italia ex art. 23 o per tirocinio formativo. La decisione finale spetta alle autorità competenti.",
      },
      {
        title: "Arrivo e integrazione",
        text: "Pitagora si occuperà dell’inserimento in azienda, del tutoraggio e delle attività burocratiche successive all’arrivo in Italia. L’azienda si occuperà della ricerca dell’alloggio.",
      },
    ],
  },
  flight: {
    title: "Poi si parte, pronti per lavorare.",
    text: "Chi sale sull’aereo ha già studiato la lingua, le regole e la sicurezza sul lavoro. All’arrivo trova tutoraggio e sostegno nella comunità.",
    from: "Casa",
    to: "Italia",
  },
  programmes: {
    title: "Che cosa fa Pitagora",
    immigrants: {
      name: "Pitagora for Immigrants",
      lead: "Siamo un ente di formazione di Monza: facciamo da ponte tra le imprese italiane che cercano personale e le persone che vogliono lavorare in Italia. La formazione si svolge nel Paese d’origine, prima della partenza.",
      facts: [
        {
          term: "Che cosa si studia",
          text: "Oltre 100 ore di italiano, educazione civica, diritti e doveri dei lavoratori e sicurezza sul lavoro. Si aggiungono moduli tecnici allineati all’Atlante delle Professioni.",
        },
        {
          term: "Come si studia",
          text: "Su una piattaforma Moodle sviluppata per noi: videolezioni programmate, manuali digitali, verifiche delle competenze e tutor dal vivo.",
        },
        {
          term: "Canali di ingresso",
          // CLIENT TO CONFIRM: legal routes
          text: "Lavoriamo con i canali previsti dalla legge italiana: Art. 23 (Decreto Cutro), Decreto Flussi e Tirocini Formativi.",
        },
      ],
      gainsLabel: "Che cosa ottieni",
      gains: {
        // CLIENT TO CONFIRM: what candidates and companies are promised
        worker: { term: "Se cerchi lavoro", text: "Lingua, sicurezza e competenze tecniche prima di partire, un attestato di formazione e un tutor dopo l’arrivo." },
        company: { term: "Se cerchi personale", text: "Persone già formate nella lingua, nella sicurezza e nella cultura del lavoro in Italia, seguite nell’ingresso legale e nell’inserimento in azienda." },
      },
      link: "pitagoraindia.com",
    },
    materials: {
      name: "Materiali didattici nelle lingue locali",
      text: "I libri di testo nelle lingue locali spesso restano fermi a edizioni superate. Lavoriamo con dirigenti scolastici, direttori didattici ed editori perché gli studenti abbiano manuali e sussidi aggiornati, adatti alla loro età e scritti nella loro lingua.",
    },
  },
  sectors: {
    title: "I nostri settori.",
    text: "Scegli un settore o una professione. Per ognuno formiamo le persone con moduli tecnici dedicati.",
    groups: ["Settori", "Altre professioni"],
    rolesLabel: "Figure professionali",
    names: {
      construction: "Edilizia",
      healthcare: "Sanità e assistenza sociale",
      engineering: "Ingegneria meccanica ed elettrica",
      hospitality: "Ospitalità e turismo",
      textile: "Industria tessile",
      agriculture: "Agricoltura",
      automotive: "Autoriparazione ed elettrauto",
      solar: "Installatori di pannelli fotovoltaici",
      welding: "Saldatori",
      electrical: "Elettricisti",
      elderly: "Assistenza anziani e badanti",
      childcare: "Assistenza all’infanzia (baby-sitting)",
      housekeeper: "Governante (executive housekeeper)",
      domestic: "Colf (collaboratrice familiare)",
    },
    roles: {
      healthcare: ["Infermiere", "Fisioterapista", "Ostetrica", "OSS (Operatore Socio-Sanitario)", "OSA (Operatore Socio-Assistenziale)"],
      hospitality: [
        "Cuoco / Aiuto cuoco", "Pizzaiolo / Aiuto pizzaiolo", "Pasticcere / Aiuto pasticcere", "Cameriere di sala",
        "Barista / Bartender", "Lavapiatti / Addetto al lavaggio", "Portiere di notte", "Cameriere ai piani / Addetto al servizio housekeeping",
      ],
    },
  },
  partners: {
    title: "Scegli il tuo settore e scopri cosa possiamo costruire insieme.",
    together: "Che cosa facciamo insieme",
    gain: "Che cosa ottieni",
    cta: "Parliamone",
    // CLIENT TO CONFIRM: what we offer in every sector
    gainText: "Per le imprese: persone già formate nella lingua, nella sicurezza e nella cultura del lavoro in Italia. Per gli istituti: un canale strutturato tra i diplomati e le imprese italiane.",
    types: {
      construction: "Formiamo operai per i cantieri italiani: pratica presso la scuola partner, italiano di cantiere e sicurezza sul lavoro.",
      healthcare: "Prepariamo personale sanitario e socio-assistenziale: pratica presso la scuola partner e italiano per parlare con pazienti e colleghi. Dove la legge lo richiede, serve anche il riconoscimento del titolo in Italia.",
      engineering: "Formiamo tecnici meccanici ed elettrici: pratica presso la scuola partner, italiano tecnico e sicurezza in officina e sugli impianti.",
      hospitality: "Formiamo personale di cucina, sala, bar e piani: pratica presso la scuola partner, italiano per il servizio ai clienti e sicurezza sul lavoro.",
      textile: "Formiamo operatori per le aziende tessili: pratica presso la scuola partner, italiano di reparto e sicurezza alle macchine.",
      agriculture: "Formiamo lavoratori agricoli: pratica presso la scuola partner, italiano per il lavoro nei campi e sicurezza con mezzi e attrezzature.",
      automotive: "Formiamo meccanici d’auto ed elettrauto: pratica presso la scuola partner, italiano d’officina e sicurezza sul lavoro.",
      solar: "Formiamo installatori di pannelli fotovoltaici: pratica presso la scuola partner, italiano tecnico e sicurezza nei lavori in quota.",
      welding: "Formiamo saldatori: pratica presso la scuola partner, italiano tecnico e sicurezza nell’uso delle attrezzature.",
      electrical: "Formiamo elettricisti: pratica presso la scuola partner, italiano tecnico e sicurezza nei lavori elettrici.",
      elderly: "Prepariamo badanti e assistenti per gli anziani: pratica presso la scuola partner e italiano per la vita di ogni giorno in famiglia.",
      childcare: "Prepariamo baby-sitter: pratica presso la scuola partner, italiano per parlare con bambini e genitori e sicurezza in casa.",
      housekeeper: "Prepariamo governanti: pratica presso la scuola partner e italiano per organizzare il lavoro ai piani e parlare con gli ospiti.",
      domestic: "Prepariamo colf: pratica presso la scuola partner, italiano per la vita di ogni giorno in famiglia e sicurezza in casa.",
    },
  },
  // CLIENT TO CONFIRM: drafts of the founder's and the director's words, to be approved by each of them
  founder: {
    title: "Il messaggio del fondatore",
    lead: "Chi parte per lavorare in Italia ci affida una parte della propria vita.",
    text: [
      "Per questo cominciamo molto prima del viaggio. Nelle scuole partner si studiano l’italiano, le regole del Paese e la sicurezza sul lavoro, e si impara il mestiere che si andrà a fare.",
      "Alle imprese italiane dobbiamo la stessa cura: persone selezionate, preparate e seguite anche dopo l’arrivo. Per me Pitagora è questo: un ponte che si attraversa insieme.",
    ],
    role: "Fondatore",
    director: {
      title: "Le parole del direttore",
      lead: "Chi si prepara bene arriva con sicurezza.",
      text: "Il nostro compito è far incontrare persone, scuole partner e imprese. A chi studia con noi dico di prendere sul serio la lingua: serve dal primo giorno, in cantiere, in corsia o in cucina. Al resto lavoriamo insieme, fino all’arrivo e anche dopo.",
      role: "Direttore",
    },
  },
  contact: {
    title: "Costruiamo insieme un grande progetto.",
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
      partner: "Settore",
      other: "Altro",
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
        partner: "Scegli il settore.",
        message: "Scrivi un messaggio.",
        consent: "Serve il tuo consenso per poterti rispondere.",
      },
      successTitle: "Messaggio inviato.",
      successText: "Grazie. Ti risponderemo all’indirizzo che hai indicato.",
      failure: "Il messaggio non è partito. Il testo è ancora qui: riprova, oppure scrivici a",
    },
  },
  footer: { legal: "Note legali", privacy: "Privacy", cookie: "Cookie" },
  notFound: "Questa porta non esiste.",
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
