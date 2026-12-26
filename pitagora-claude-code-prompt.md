# Build: Pitagora Cultura & Formazione, an interactive 3D landing site

You are the creative developer on this project. Build a production-ready, scroll-driven 3D landing site at the level of an Awwwards Site of the Day. Read this whole brief, then work through the phases at the end and stop at each checkpoint so I can look.

Project files:
- `reference/logo.jpeg`: the official logo
- `reference/company-profile.pdf`: the company profile, and the only source of facts
- `public/pitagora-mark.svg`: a trace of the logo mark (also inline in section 3)

## 1. Client and audience

Pitagora Cultura & Formazione S.r.l. is a training and international workforce integration institution in Monza, Italy, founded in 2021. It trains people in their home countries (Italian language, civic education, safety, technical skills), handles the legal route into Italy, and supports them after arrival. It also trains teachers, modernises textbooks and advises companies on training tax credits.

Visitors, in priority order:
1. **Partner institutions**: technical institutes, universities, language schools, publishers
2. **Italian employers** who need trained people
3. **Candidates abroad**, often on mid-range Android phones and slow connections. This is why the performance rules are strict.

The page has one job: get the visitor to start a partnership conversation.

## 2. The concept: the logo is the theorem, and the theorem is the story

The mark is Pythagoras' theorem. Two solid squares and one concentric square sit around an invisible right triangle, which is the white space between them. Everything on the site comes from this one object. Do not add unrelated 3D decoration.

**The theorem becomes the company's argument:**
Formazione² + Lavoro² = Integrazione² (Training² + Work² = Integration²)

**A discovery that drives the choreography.** Build the squares from tiles as a 3-4-5 triangle: 9 tiles + 16 tiles = 25 tiles. In a 5×5 square, the outer ring is exactly 16 tiles and the inside is exactly 3×3 = 9 tiles. So the large square's 16 tiles become the outer frame of the concentric square, and the small square's 9 tiles become its inside. The proof assembles the client's logo.

**The concentric square is also a gateway.** The client's own vision calls training "the gateway to entering the world of work". Seen from the front it is a logo. When the camera moves, it is a series of nested door frames, and the visitor travels through it.

The whole site is **one continuous 3D scene with one set of 25 tiles** that keeps rearranging. Tiles are never swapped for new objects; the visitor should be able to follow a single tile from the first section to the last.

## 3. Logo geometry (measured from the official file)

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="37 119 313 274" fill="#6CAF46">
  <path id="square-a" d="M103.5 119.5 195 184.5 129 276 37.5 209.5Z"/>
  <path id="square-b" d="M129.5 281.5 194.5 327.5 148 392.5 83.5 346Z"/>
  <path id="square-c-outer" fill-rule="evenodd" d="M203.5 183.5H349V329H203.5ZM221.5 201.5V311H331V201.5Z"/>
  <path id="square-c-inner" fill-rule="evenodd" d="M243.5 223.5H309V290H243.5ZM262 242V272H291V242Z"/>
</svg>
```

- Squares A and B are rotated about 35.4°. A true 3-4-5 triangle has a 36.9° angle, so the move between logo and tile grid is tiny. Ease rotation, scale and gaps between the two states.
- **Whenever the logo is at rest facing the camera, it must match this SVG exactly**, with an orthographic-looking, undistorted view. Never restyle, recolour or redraw the official logo at rest.
- The wordmark is "PITAGORA" over "CULTURA & FORMAZIONE" in Montserrat SemiBold, charcoal. Set it as live text converted to outlines at build time, in one `Logo` component, so the client's official vector file can replace it later.

## 4. Visual direction

Bright, precise and physical: a geometry model on a white studio table in daylight. White background like the logo itself. No dark neon "tech" look, no purple gradients, no glassmorphism, no floating blobs, no particle starfields.

| Token | Value | Use |
|---|---|---|
| paper | `#FFFFFF` | Main background |
| green | `#6CAF46` | Logo, tiles, large colour fields |
| charcoal | `#434247` | Wordmark, body text |
| ink | `#1E1D21` | Headlines, text on green |
| deep green | `#3A7420` | Links, buttons, small green text |

Contrast rules, already calculated: brand green on white is only 2.7:1, so **never use it for text**. White on deep green is 5.7:1. Ink on green is 6.3:1.

- **Type:** Montserrat for headlines, because it is already in the logo. Set it very large, SemiBold, tight tracking, sentence case. Use Source Sans 3 for body text. Self-host both, with the Latin Extended subset.
- **Material:** tiles are matte with a slight satin edge, small bevels, soft contact shadows. Inner faces of the gateway are a deeper green so its depth reads clearly.
- **Colour rhythm:** white for most of the page, then one full flood of brand green while the camera passes through the gateway. That is the only full colour flood.
- **Layout:** break the centred-stack habit. Text aligns to the triangle's edges and to a grid derived from 3, 4 and 5.
- Avoid small uppercase labels above every heading, rows of identical rounded cards, and decorative numbering. Only the four-stage process is numbered, because it is a real sequence.

## 5. The experience, scene by scene

Italian is the default language, with an IT/EN switch. Copy is given in both where wording matters. Write the remainder from the PDF in plain, specific sentences.

### Scene 0: Intro (2.5 s maximum, skippable, once per session)
1. A thin charcoal line draws a right triangle on white.
2. A square swings out from each side, like an opening door.
3. The third square cuts into its concentric frames.
4. The triangle line fades and leaves the white space. The wordmark slides out from behind the mark.
5. The flat logo gains depth, catches light, and settles into the hero. The mark also shrinks into the header.

The intro is also the loading state. It must never hold back content that is ready.

### Scene 1: Hero
- The 3D mark sits large and off-centre, partly cropped by the screen edge.
- **IT:** "La formazione è la porta." **EN:** "Training is the gateway."
- Sub, **EN:** "We prepare people for work in Italy before they arrive, and stay with them once they do." **IT:** "Prepariamo le persone al lavoro in Italia prima dell'arrivo, e restiamo al loro fianco dopo."
- Buttons: "Diventa partner / Become a partner" and "Scopri come funziona / See how it works".
- Interaction: the mark tilts towards the pointer; it can be dragged and springs back; tiles near the pointer lift like piano keys and ripple outwards. On touch, dragging and tapping do the same.

### Scene 2: The theorem (pinned, scroll-driven)
- The squares separate into 16 + 9 tiles, labelled **Formazione²** and **Lavoro²**.
- As the visitor scrolls, 16 tiles fly in arcs to form the outer ring and 9 fill the inside. Label: **Integrazione²**.
- Each tile has its own delay, rotation and landing, with a small settle. Scrubbing backwards must look just as good.
- One line of text per beat, three beats in total.

### Scene 3: Through the gateway (the signature moment)
- The centre tile swings open, and the frames separate in depth into **four nested gateways**.
- The camera flies through them. The page floods green, and each gateway is one stage of the process:
  1. **Demand mapping and agreement:** verified Italian labour demand, a signed MoU
  2. **Selection and pre-departure training:** 100+ hours of Italian, civic education and workplace safety online
  3. **Certification and legal entry:** final evaluations, certificates, Art. 23 or internship authorisation
  4. **Arrival and integration:** onboarding, tutoring, community support
- Text sits on the gateway planes in real perspective but turns to face the reader while it is the active stage. The visitor exits into white daylight.

### Scene 4: What Pitagora does
Four programmes. The same 25 tiles build a different object for each, and the layout differs each time:
- **Pitagora for Immigrants** (flagship, gets the most space): tiles form a **bridge**. Link to www.pitagoraforimmigrants.com
- **Teacher training and CLIL** (English, German, French): tiles form **three interlocking speech blocks**
- **Learning materials in local languages:** tiles become **pages of an opening book**
- **Corporate training and tax credits:** tiles form **rising steps**

### Scene 5: Six sectors, six faces
- Tiles close into **one large cube**. A cube has six faces and Pitagora serves six sectors: Construction, Healthcare and social assistance, Mechanical and electrical engineering, Hospitality and tourism, Textile manufacturing, Agriculture.
- Drag or swipe with inertia; it snaps to a face. Each face has its own shallow relief carved from geometric forms, for example brick courses, a woven grid or field furrows.
- Real buttons with the six names sit beside it and rotate the cube too.

### Scene 6: Find your partnership
- "Chi sei? / Who are you?" with five choices: vocational and technical institute, university, language school or testing centre, publisher or school network, employer or agency.
- Choosing one rearranges the tiles into a new pattern and shows two things from the PDF table: **what we do together** and **what you gain**.
- The button carries the choice into the contact form.

### Scene 7: Contact
- The tiles return and reassemble the exact logo, closing the loop.
- Short form: name, organisation, country, partner type (pre-filled), message, privacy consent. Validate with clear inline errors and a real success state. Post to a server route that sends through an email provider configured by environment variables; without them, log in development and show an honest error in production.
- Contact details: Via Philips 12, 20900 Monza (MB) · +39 346 622 4197 · pitagoraculturaeformazionesrl@gmail.com · PEC pitagoraculturaeformazionesrl@pec.it
- Footer legal line: Pitagora Cultura & Formazione S.r.l. · P.IVA/C.F. IT11674150963 · REA MB-2662694, plus privacy and cookie links.

### Small details
- Header mark: the logo's three squares act as a scroll progress indicator.
- Buttons press in like a tile. Hover changes depth, not only colour.
- Page transitions, the language switch and the 404 page all use the tiles.
- Keep the native cursor.

## 6. Content rules

- Use only facts from the PDF. **Do not invent** testimonials, client logos, placement numbers, success rates, staff names or photos.
- Do not publish the revenue figures. Usable figures: founded in 2021, 100+ hours of training, 6 sectors, 3 CLIL languages.
- Never imply that a visa, job or entry to Italy is guaranteed. Describe Art. 23, Decreto Flussi and Tirocini Formativi neutrally, as routes Pitagora works with.
- Put every string in locale files, and mark legal or accreditation claims with `// CLIENT TO CONFIRM`.

## 7. Technical setup

- Next.js (App Router), TypeScript strict, Tailwind CSS
- React Three Fiber, drei and three.js for 3D; GSAP with ScrollTrigger for the timeline; Lenis for smooth scroll
- Install current stable versions that are compatible with each other, and check their docs before using an API you are unsure of.
- **One persistent canvas** behind the HTML. All tiles are one `InstancedMesh`.
- Define each formation as pure data (`position`, `rotation`, `scale` for each of 25 tiles) in `formations/`. One controller blends between formations from a single scroll progress value. No scene may animate tiles on its own.
- Use one animation loop: drive Lenis and R3F from GSAP's ticker. Never put per-frame values in React state.
- All real text is server-rendered HTML, not text inside the canvas. Add metadata, Open Graph image, `hreflang`, sitemap and Organization JSON-LD.

## 8. Performance and accessibility (requirements, not extras)

- Desktop holds 60 fps. A mid-range Android phone holds at least 30 fps: cap DPR at 1.5, bake or fake shadows, and skip post-processing on mobile.
- First-load JavaScript without 3D under 200 KB gzipped; load the 3D code after first paint. LCP under 2.5 s on simulated 4G. The headline must appear before the 3D does.
- Pause rendering when the tab is hidden or nothing is moving.
- **`prefers-reduced-motion`:** no camera flight, pinning or smooth scroll. Show each formation as a still with a simple fade.
- **No WebGL:** a complete, good-looking version with SVG stills of the formations.
- WCAG 2.2 AA: full keyboard access, visible focus, a skip link, and semantic headings. Every drag interaction has a button equivalent.
- **Mobile is its own composition**, not a shrunken desktop: the mark sits above the text, pinned scenes are shorter, and vertical swipes always scroll the page.

## 9. Phases

Stop after each phase, tell me how to view it, and wait for my OK.

1. **Foundation:** project setup, tokens, fonts, languages, and the complete page as well-designed static HTML with final copy. It must be good before any 3D exists.
2. **Logo and hero:** 3D mark, intro, hero interaction. Overlay a screenshot of the resting mark on `pitagora-mark.svg` to prove it matches.
3. **Theorem and gateway:** scenes 2 and 3. Spend the most time here.
4. **Remaining scenes:** 4 to 7, including the form.
5. **Polish:** mobile, reduced motion, no-WebGL fallback, performance, accessibility.

At every phase, run the site in a real browser with Playwright. Take screenshots at 1440×900 and 390×844, at several scroll positions **including midway through transitions**. Look at them critically and fix what you see: overlapping text, tiles crossing through each other, empty moments, unreadable copy. Check the console is clean and the production build passes. Report measured numbers, and say so plainly if something could not be tested.

Start with phase 1. First give me a short plan with the file structure and any question that would block you.
