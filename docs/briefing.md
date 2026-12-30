# Briefing: Felipe Barbosa's website

This document describes the whole site and says what goes into the first version. It is the source of the content and design decisions. Last review: Dec 15, 2026. General rule: **do not make anything up**. Text, numbers, projects, clients, testimonials, images, logos and links only exist if they are written here or in the files in `src/content/` and `design/`. If something is missing, leave the space empty and say so. Do not fill it in.

The site is in Portuguese and English. Text quoted from the site in this document is the Portuguese original; the English version of each line is in `src/i18n/ui.ts` and in the `en` blocks of `src/content/`.

---

## 0. Changes asked on Dec 22, 2026 (they win over what follows)

Felipe asked to rebuild the technical area with a new, animated look. Until he says otherwise:

- Posters, cardboard box, brick background (on `/tecnico`; the CV viewer keeps it) and the study folder portal are gone.
- His photo is in Sobre, with the technology list beside it. Sobre comes before the study repositories, which now have their own section.
- Study repositories: 5 visible, plus a "see more" button that shows all of them.
- New section after Projetos: an interactive walk through a LocTis route (`src/content/rota.ts`).
- The Nippon image is the one Felipe composed with the shop's logo; show it whole, with nothing on top except the passing dust.
- GSAP was added for the animations.
- The mascot is off the page (files kept).
- LocTis is now called Nidaris (repository name unchanged). It comes before Nippon; its cover is the full emblem (ovenbird on the house) with the name; the small symbol is only for tiny sizes.
- The Nidaris cover has a small looping detail (`src/scripts/capas-vivas.ts`): the bird hops sideways and turns. It stops off screen and with reduced motion.
- The first section says he is available for remote or on-demand projects, or an internship. This replaces the ban on the word "estágio" / "internship".
- Dec 28, 2026: Nidaris is live. Democrápsulas and Áurea Den are listed under "Outros sistemas" as ETEC team projects, each with Felipe's role.
- Dec 28, 2026: the demo pages hosted here (`/clientes/lsa`, `/clientes/lsa-sistema`, `/clientes/barbearia`) were removed. The projects have their own addresses, and `netlify.toml` redirects the old ones.
- Dec 28, 2026: Nidaris, Nippon, Quinta Navalha (barbershop) and LSA have a demo of the system at `/demo/<name>` and `/en/demo/<name>`. It uses the real screens with made-up data, and a large warning says it is only a demonstration. This replaces the removed pages above. How to regenerate them is in the README.
- Dec 28, 2026: in Projetos, Nidaris and Nippon stay large. Quinta Navalha and LSA are medium cards, side by side on a computer and stacked on a phone; LSA carries "Em desenvolvimento". CVVJ and Contractsys stay small.
- Dec 28, 2026: AI is mentioned only in the front-end line of the Nidaris and Nippon notes ("a maior parte"). The Quinta Navalha and LSA cards say "Arquitetura definida por mim, com referência nos backends que escrevi para a Nippon e o Nidaris."
- Dec 29, 2026: the demo warning is a panel smaller than the screen. It grows from the clicked button and shrinks into the yellow bar. Moving between pages of the site fades. The LSA demo asks for Gestão or Oficina on every visit and has a switch on the yellow bar; its notifications are marked "Planejado" because the real system does not have them yet. The Quinta Navalha demo uses one-hour slots.
- Dec 30, 2026: on `/tecnico`, Nippon, Quinta Navalha and LSA show a stack of cards: the cover in front and two system screens behind, with arrows (`src/components/tecnico/Cartas.astro`). The screens come from the demos, with made-up data. Nidaris keeps its current cover and has no stack. The Nippon cover is the red car in the shop, a sharp photo from the Nippon repository, with the logo beside it and no dust effect. Only Nippon keeps the authorship note.
- Dec 30, 2026: in "Outros sistemas", Democrápsulas and Áurea Den became a single row, Anseris Team, which links to the team site. The home server has its own row.
- Dec 30, 2026: the Nippon, Quinta Navalha and LSA stacks change cards only with the arrows, a click or a swipe, never by themselves or with the scroll. Quinta Navalha and LSA each also have one technical decision, taken from its code and tests.
- Dec 30, 2026: every cover on `/clientes` is an animated scene (`src/scripts/vitrine/capas.ts`) that answers to the mouse and to a click. Nidaris: the bird over the street. Nippon: only the car, on a fully black background, with a light that goes back and forth. LSA: the machine cutting, in three layers taken from the woodshop animation, and nothing else. Quinta Navalha: the barber pole turning and a phone where a customer books and pays, with a Pix icon that rises at the payment. This replaces the photo covers and the dust effect.
- Both portfolios live on this domain. `/` is no longer a redirect: it is the link page, with three frames, Clientes (`/clientes`), Técnico (`/tecnico`) and GitHub (his profile, "Projetos open source", opens in a new tab). GitHub is a trial from Dec 30, 2026, in the place of Estudo, which was not clickable; `/aprendizado` still comes later. `/links` redirects to `/`.
- `/clientes` is the showcase that used to be in the `showcase-site` repository. It keeps its own look, fonts and texts; the layout and stamp rules in section 11 do not apply to it.
- `/clientes` keeps the free, smooth scroll (Lenis) with a mouse. On touch screens it moves one scene per gesture (`src/scripts/vitrine/passos.ts`): a small swipe finishes the scene by itself. With reduced motion the covers still move, in a calm version.
- Dec 30, 2026: at the end of `/clientes`, WhatsApp is the main action: a button from edge to edge in the middle of the screen. The name is small, on the same line as the email, Instagram and home links.
- Every area links back to `/`: the name in the top menu and "Página inicial" at the bottom.

---

## 1. What it is

One domain, with three areas and a home page:

| Address | Area | For whom | Status |
|---|---|---|---|
| `/tecnico` | Technical portfolio | Recruiters and interviewers | **First version. Goes live first.** |
| `/aprendizado` | Content from the videos, PDFs, schedules, study tracks | People who watch the videos | Later. It can start almost empty. |
| `/clientes` | Projects and a case study for local businesses | Owners of barbershops, car detailing shops, bakeries etc. | Ready (Dec 22, 2026). |
| `/` | Home with three paths: "Portfólio técnico", "Quero aprender", "Quero um site" | Instagram bio link | Ready (Dec 22, 2026), see section 0. |

Each area has its own direct link: the CV and LinkedIn point to `/tecnico`, the videos to `/aprendizado`, the marketing to `/clientes`.

There is no empty page. The menu only shows an area once it is ready.

`felipebsa.github.io` stays online until the new site is published. After that, it redirects to the new address.

## 2. Who Felipe is

- Name: **Felipe Barbosa** (same as on the CV, LinkedIn and GitHub). Do not use "Castro".
- Student in the Systems Development technical course, ETEC Vasco Antônio Venchiarutti, Jundiaí, expected to finish in Dec 2028.
- Back-end developer: Python, FastAPI, SQLAlchemy. Works Monday to Saturday in operational and maintenance services, and has been teaching himself programming since Dec 2024.
- Plans: AI engineering, selling websites to local businesses (setup fee plus a monthly fee) and making video content.
- City: Jundiaí, SP.
- English: B2.

Goal: Felipe wants to move his studies toward AI engineering.

## 3. Technical area: goal and main action

- Who visits: a recruiter or interviewer, with little time.
- **Main action: download the CV.** A big button on the Início section, visible from the first second, and also in the navbar. The button is called **Currículo** ("Resume" on the English page), always with the download icon (never "Baixar CV").
- Secondary actions: LinkedIn and email.
- Contact line (only in Contato, do not repeat it in Sobre): "Quer conversar sobre uma vaga, um projeto ou um site? Me escreve." The word "estágio" (internship) does not appear anywhere.
- There is one CV file per language: `public/files/cv.pdf` (Portuguese) and `public/files/cv-en.pdf` (English). Changing the CV means replacing the file and running `python scripts/cv_para_site.py`. The site's text must not contradict the CV.

## 4. Sections of `/tecnico` (in this order)

A single page that scrolls. Current order on the page: Início, Projetos, Tecnologias, Sobre, Contato. Each section is an anchor (`#inicio`, `#projetos`, `#tecnologias`, `#sobre`, `#contato`), and the anchors are the same in both languages. Projects come right after Início (Felipe's decision: they are the main thing). **Projects are never hidden behind a click**: they show up right after Início. Short text everywhere, because recruiters don't read long text.

Início and Sobre have a **plain background, no cards** (the "infinity pool" feeling), with the graphite-style brick background from section 8.2. Contato closes the page with an open cardboard box (section 4.5), also without cards. Cards only exist in Projetos and in the study repositories folder.

### 4.1 Início

- Name: Felipe Barbosa.
- First line (the one on the site, approved on Dec 7, 2026): "Dev back-end em Python, de Jundiaí. Faço sistemas com FastAPI e PostgreSQL, e um deles roda numa estética automotiva de verdade." It only talks about what he does today.
- No buttons (removed on Dec 23, 2026): Currículo, Projetos and Contato are already in the navbar.
- **The mascot lies on top of the name** (see section 8).
- No highlighter effect on any line.
- Do not repeat the `{ backend developer }` badge or the "Olá, eu sou" from the current site.

### 4.2 Projetos

Each project is a **wheatpaste poster** stuck on the wall (Felipe's decision on Dec 7, 2026: it stays as it is in the code). The data for each project (text, stacks, links, status) is kept apart from the layout, so adding a new project means adding a record, without copying HTML.

- **Section opening:** only the "projetos" label (small, mono, olive), which is the section title. No big title or subtitle, because "cliente real" already shows up in Início and on the Nippon stamp.
- **Layout: four wheatpaste posters** on the same cream paper, each one torn in a different place and with its own hover: Nippon (torn at the top and bottom; the wind lifts the bottom part), LOCTIS (right side torn and a corner missing; peels off sideways), CVVJ (a piece missing at the top corner; comes unstuck and moves forward), Contractsys (left edge torn; the paper ripples). No hanging frames and no physics.
- **Each poster:** project image, name, status as a stamp in the project's color, description, the **real stacks** and the links ("Ver site ↗", "Repositório ↗").
- Each poster is pasted on the wall when it appears (when the site opens or while scrolling), **one at a time**, and the effect has to be clearly visible (Felipe's request on Dec 7, 2026): the paper arrives in the hand, crooked and with the bottom loose, the top touches the wall, the bottom hits the wall and the paper is smoothed and straightened. Each poster has its own gesture and timing. No glue effect darkening the paper (Felipe found it artificial).
- **Stacks like on the old site:** mono tags, olive text on a light olive background, readable. Each one **links to the technology's official site**. On hover, the tag fills with olive, rises 2px and glows. The stacks were taken from each repository's README and requirements.
- **Nippon Detail & Custom**, stamp "Em produção, cliente real". Full management system for a car detailing company, in real use with a paying client: authentication, clients and vehicles, services, inventory, finances and a delivery schedule. Stack: Python, FastAPI, SQLAlchemy 2.0, Alembic, Pydantic, PostgreSQL, JWT, JavaScript, Chart.js, Railway, Netlify. Links: site https://nippon-detail.netlify.app and repository https://github.com/felipebsa/Nippon-System.
- **LOCTIS**, stamp "MVP pronto, deploy em andamento". Multi-tenant SaaS for landlords: properties, contracts, clients and financial control, in separate spaces for each landlord. Stack: Python, FastAPI, SQLAlchemy 2.0, Alembic, Pydantic, PostgreSQL, JWT, Pytest, Docker, Next.js, React, TypeScript, Tailwind CSS. Repository: https://github.com/felipebsa/LocTis. Only Felipe changes the status to "no ar" (live).
- **CVVJ:** organizes a collection of vintage vehicles (registration, service history, image upload, status control). Stack: Python, FastAPI, SQLAlchemy 2.0, Pydantic, SQLite, JavaScript. https://github.com/felipebsa/cvvj
- **Contractsys:** rental contract management with login and document upload. Stack: Python, Flask, Flask-Login, SQLite, Jinja2, HTML, CSS. https://github.com/felipebsa/Contractsys
- Images in `src/assets/img/projetos/<slug>.webp`, taken from Felipe's old site. Never generate screenshots, mockups or stock images.
- Study repositories are **not** projects: they live in the folder from section 4.4 and, later, in `/aprendizado`.

### 4.3 Sobre

Keeps the content of the current site, with the full descriptions (Felipe's decision for v1, to be reviewed later). Text comes from the current site, with these required corrections:

- Never write "primeiro ano" (first year) or the year of the course. Write: "Técnico em Desenvolvimento de Sistemas, ETEC Vasco Antônio Venchiarutti, conclusão prevista dez/2028".
- The "Buscando: Primeiro estágio em Backend" box goes away. Sobre ends on the second paragraph (the contact line stays only in Contato).

Content:
- **No photo of Felipe.** His decision on Dec 6, 2026: the site only has project images.
- **Drop cap:** the first paragraph ("Sou estudante...") starts with a big "S" in **Fraunces** (serif, the same as on the old site), in olive, with the same size and fit as on the old site. On the English page the drop cap is the first letter of the English text.
- Intro text, education and current focus (back-end with Python: FastAPI, SQLAlchemy, PostgreSQL).
- **Trajetória** (Background): Eficaz Sociedade de Empreendimentos, Dec 2023 to present (self-employed, operational and maintenance services); self-taught programming, Dec 2024 to present; Systems Development technical course, 2026 to 2028 (expected).
- **Trajetória and Conquistas** sit in a block apart from the text, with plenty of space and **no line** between them. Trajetória aligned to the left; Conquistas further to the right, with a column wide enough that no item wraps.
- **Conquistas** (Achievements): Silver Medal, OBMASP (May 2025, SEDUC-SP); Bronze Medal, OLISP (Jun 2025, SEDUC-SP); Honorable Mention, OBMEP (Oct 2025, IMPA); Highlight, OLITEF 68/74 (Sep 2025, B3 and STN); English certificate, B2 level.

### 4.4 Tecnologias and study repositories

Two columns on desktop (on mobile, one below the other). **No wall of logos and no generic icons**: technologies are text.

**Left (about two thirds): Felipe's technologies.** **All** the ones he has really used go in, and only those. Never add an item he hasn't listed.
- **Main ones, on top**, in one line, bigger and highlighted: Python, FastAPI, SQL and PostgreSQL (same as the GitHub bio).
- **Secondary ones, below**, in four columns on desktop (2 on tablet, 1 on mobile), small and separate. Each column has a small mono title in `brown`. Languages: C++, JavaScript, HTML5, CSS3. Frameworks and libraries: Flask, SQLAlchemy, Alembic, JWT, Pydantic, Pytest. Databases: MySQL, SQLite. Tools and infrastructure: Git and GitHub, Docker, Linux, Railway, Netlify, Claude Code (VS Code was left out on purpose). Claude Code only goes here, never in the main ones.
- No "estudando" (studying) or "já usei" (used before) labels. It is a single list, with hierarchy only between main and secondary.

**Right (about one third): "Repositórios de estudo" as a paper folder**, tall, matching the height of the left block. `primary` color with `on-primary` text, **tab on the top left** joined to the folder by a small curve, and **paper texture** (fine seamless grain in SVG). Closed, it shows the title, the line "Onde pratico o que estou aprendendo antes de aplicar nos projetos." and a ↗ arrow. On hover it rises a little.

**Portal (inspired by nick.computer):** on click, the folder grows until it covers the whole screen with a spring effect. The folder title flies to the top and grows, the ↗ arrow turns into the **←** button, the technologies next to it slide down and fade out, and the list comes in as a cascade. The portal has the same paper texture. It shows the **10 study repositories**, **one per line**, each with name, stacks and one line of description, linking to GitHub. It closes with ←, Esc or the browser's back button, doing everything in reverse and going back to the folder. With `prefers-reduced-motion`, it opens and closes without animation.

Repositories (list order): Backend-Learning, architecture-studies, sql-study, logic-studies, JS-Studies, Language-C, frontend-study (link `felipebsa/frotend-study`), ai-study, web-business-study, 3d-web-study. The descriptions of Backend-Learning, sql-study, JS-Studies and Language-C come from the old site; the others were translated from Felipe's table.

### 4.5 Contato

- Email: felipebsa.dev@gmail.com (`mailto:` link and a "Copiar e-mail" button).
- GitHub: https://github.com/felipebsa
- LinkedIn: https://www.linkedin.com/in/felipebsa
- Instagram: https://www.instagram.com/felipe__bsa/
- CV (same files as section 3)
- Jundiaí, SP
- The contact line from section 3.
- **Giant cardboard box** closing the page, edge to edge, open, in the graphite line style, in `brown` tones. The Contato text (title, line, email, buttons and footer) sits **on the front face of the box**, in `on-brown` over plain `brown`. Decided by Felipe on Dec 5, 2026; **it replaces the olive strip with a wavy edge**. Decorative details: tape, a label with a barcode, handles and packaging icons.
- In v1 it stays **still and open**. Felipe will later make the animation that opens it when you reach the bottom (maybe releasing the stacks). Ids to animate: `caixa-aba-esq`, `caixa-aba-dir`, `caixa-aba-tras`, `caixa-fundo`, `caixa-borda`, `caixa-fita` and `caixa-corpo`.
- No form that sends anything.

## 5. Navigation

- Navbar: Início, Projetos, Tecnologias, Sobre, Contato (same order as the page), the **Currículo** button, the language button (PT/EN) and the theme button. **No "FB" logo.**
- **Current behavior kept** (Felipe's decision on Dec 7, 2026): at the top it is wide with a **transparent background**. When you scroll down, on screens 1536px or wider the items fly along a curve into a column in the top left corner (Currículo and theme side by side below); on smaller screens it turns into a floating pill with a blurred background. **No line or border underneath.**
- The active item is marked with a light olive pill. The marking follows the real position of the sections on the page.
- **Mobile:** Currículo, language, theme and the **☰** button. The menu opens the links in a pill with a blurred background (☰ turns into X) and closes when you tap a link, tap outside or press Esc.
- The language button is a plain link to the same page in the other language, and it keeps the section you were in.
- Each area has its own menu.

## 6. Brand: a rule, not a suggestion

The brand is called Design Olivia and lives in `design/` (README, `tokens.json`, components, logo, mascot). **The source of truth is `design/tokens.json`.** Do not copy hex values somewhere else without a reason: read them from the tokens. Reference screens in the design: Início light, Início dark, Sobre.

Rules that are easy to get wrong:
- Light theme: cream with olive. Dark theme: near-black olive green.
- **Color use:** most of the page in `bg` and `ink`. `primary` (olive) is the strong color. `amber` only on the Currículo button. `peach` only in small details, never in a large block. `brown` in small titles. The page's color comes from the real content (project images, mascot), not from flat blocks.
- Fonts: Space Grotesk (headings), Inter (text), JetBrains Mono (tags, code, stack) and Fraunces only in the Sobre drop cap. All stored in the site, no Google Fonts.
- **Cursor:** olive pointer in the light theme and cream in the dark one, with the hand on links and buttons.
- Sage is decorative only, **never text**, in either theme.
- Amber and peach, in the light theme, only as fill, with `on-amber`/`on-peach` text on top. Never as a text color.
- Brown is not used for text in the dark theme.
- Violet only in code highlighting, at most about 5% of the screen. It is not a brand color.
- Focus ring: 2px solid line with a 2px gap, `focus` color.
- **No highlighter effect** in v1.
- The dark purple from the current site **no longer exists**. Nothing from the old look is reused.

## 7. Light and dark theme

Both themes exist in the first version. The default is **dark** (Felipe's decision on Dec 6, 2026): first-time visitors see the dark one. Theme button in the navbar, choice saved in the browser (with `try/catch`, because it can fail). Every component has to work in both themes, using only tokens.

## 8. The mascot

- An **orange cat with a snake tail**, olive and striped: the `<cat-snake>`, made by Felipe in `github.com/felipebsa/cat-snake` (decision of Dec 7, 2026; it replaces the Rive version).
- The **MASTER** drawing is Felipe's (`design/mascote/master.png`): a lying cat, one eye as a circle and the other closed with a scar, light paws, a striped snake tail with an eye and a smile. Every new pose follows it. The mascot uses **the colors of its own drawing**, not the tokens: it is the exception to the color rule (Felipe's decision on Dec 7, 2026).
- Places: lying **on top of the name** in Início (`lie-top` pose), and **peeking out of the box** in Contato (`peek` pose).
- The movement is the component's own: the snake changes shape by itself, ripples, sticks its tongue out and turns toward the mouse; the cat breathes, blinks and moves its ears. In the dark theme it gets the component's light outline and lighter snake. Clicking it startles it. Size and offset in CSS variables.
- Drawing and movement come from Felipe's repository. No character, pose or drawing outside of that, no emoji and no stock images.
- It is decoration: it is not a button (the click only startles it), it has no text, and it is hidden from screen readers.
- With `prefers-reduced-motion`, it stays still.

## 8.1 Color and motion

The page can't feel lifeless, but color comes from a few spots, all using tokens:
- The amber mascot, the amber Currículo button and the olive study folder.
- The project images (his files).
- The Contato box in `brown`, with the text on the front face.

Motion: the mascot; the study folder opening as a portal; entrance on scroll (Felipe's decision on Dec 7, 2026: headings rise out of a slit, lists and text rise in a cascade and the posters are pasted one at a time; it plays once, and what is already on screen doesn't animate); hover on the posters and stacks; and the Trajetória and Conquistas drawings that animate on hover (kept on Dec 7, 2026; Felipe will review them later). Nothing beyond that unless Felipe asks. The Contato box only opens and closes after v1 (it replaced the wave). The CV button never waits for an animation. `prefers-reduced-motion` turns everything off.

## 8.2 Brick background

Decided by Felipe on Dec 5, 2026: **graphite style, hand drawn**, across **the whole site, uniform**, neutral background (not yellowish).
- Rectangular bricks **touching** (no mortar joints), only a thin, uneven pencil outline, with light hatching and a few cracks, low opacity.
- On desktop, text goes up one size from 768px (Sobre, cards, stacks, technologies, background and achievements).
- **Do not** use chubby cartoon bricks, perfect rectangles, filled or strong bricks, or fade the texture behind the text.
- References (direction, not pixel-perfect): `design/referencia/mockup-claro.jpg` and `mockup-escuro.jpg`.
- SVG (`img/tijolos.svg`) used as a CSS mask. Intensity in the `--tijolo-opacidade` variable. Never a stock image.
- Text on top keeps the tokens' contrast. No animation in v1.

## 9. Stack and structure

Felipe's decision on Dec 7, 2026: the site will grow (mostly `/aprendizado`), so the priority is to be **scalable and easy to maintain**, even if it is a bit more complex now. This replaces the Dec 5 decision (plain HTML on Live Server).

- **Astro** (generates a static site), **Tailwind CSS 4**, **TypeScript** in the scripts. UI frameworks (React etc.) are allowed when they are the best choice, only inside a specific part, with the reason written down and Felipe's approval.
- Mascot as a **Web Component** with no library (`cat-snake.js`).
- **Where the text lives:** projects, stacks, study repositories, contacts, background and achievements in data files in `src/content/` (JSON or Markdown, typed); components only build the layout. Fixed interface text (menu, buttons, headings, the Início line, the Sobre paragraphs) lives in `src/i18n/ui.ts`, in both languages. Decided on Dec 7, 2026 and extended on Dec 15, 2026.
- Hosting: **Netlify** (deploy on every push, redirect `/` → `/tecnico`). The domain is felipebsa.com.br (bought). It is still never written in the code: Netlify passes it in at build time.
- Run: `npm install` and `npm run dev`. Publish: `npm run build` (Netlify does it on its own).
- Two languages (decided on Dec 15, 2026): Portuguese at `/tecnico` (the default) and English at `/en/tecnico`, with a PT/EN button in the navbar. Each page has the right `lang` (`pt-BR` or `en`).
- Basic SEO: title and description, favicon.
- Accessibility: semantic HTML, `alt` on images with content, contrast according to the tokens, visible focus, keyboard navigation, `aria-hidden` on what is decorative.
- Responsive: test at 390px and at 1440px, in both themes.

## 10. Out of the first version

- The brick animation and the Contato box closing (the opening went in on Dec 7, 2026)
- Any 3D
- `/aprendizado`, `/clientes` and the home choice screen
- A separate page per project
- Blog, login, admin panel, a form that sends anything, a database

If time gets tight, **animation and 3D go first**.

## 11. Future areas: rules that already apply

- **`/clientes`**: the main action is **messaging Felipe on WhatsApp**, with a pre-filled message. Projects clearly visible right below the top. Layout with images in a zigzag (reference: devonstank.com, only the structure). Demo projects get a visible **"Conceito"** (concept) stamp. The only real client today is Nippon, and it gets the **"Cliente real"** stamp. Never invent a testimonial, client name, number or company logo. At most **one 3D effect per demo**, always with a static fallback for weak phones.
- **`/aprendizado`**: study repositories, PDFs, schedules. It can start almost empty.
- The technical area and the clients area have different page styles (plain and quiet versus zigzag images), but they share the same brand colors, fonts and components.

## 12. Never do

1. Make up text, numbers, projects, clients, testimonials, images, logos or links.
2. Make up the mascot outside Felipe's drawing.
3. Bring in a UI framework (React, Vue etc.) or a new library without a written reason and Felipe's approval.
4. Use cards in Início, Sobre or Contato.
4b. Put a photo of Felipe on the site.
5. Put a line or border under the navbar.
6. Make a wall of logos or technology icons.
7. Hide projects behind a click.
8. Write "estágio", "primeiro ano", "em breve" or "lorem ipsum" (or their English equivalents: "internship", "first year", "coming soon").
9. Use violet as a brand color, sage as text, or amber and peach as text in the light theme.
10. Use emoji, background gradients or stock illustrations.
11. Write the domain directly in the code.
12. Write page text inside Python files.
13. Change a project's status to "no ar" (live) without Felipe saying so.
14. Commit passwords, keys or `.env` files.
15. Mark a demo as a real client.
16. Write "estudando" or "já usei" in the technology list, or add a technology Felipe didn't list.
17. Use blue or any color outside the tokens.
18. Use a highlighter effect.
19. Rewrite or "improve" Felipe's text.
20. Use `peach` in a large block, or a stock brick image.

## 13. Open decisions

- **Trajetória and Conquistas animations**: they stay; Felipe will review them.
- WhatsApp number for `/clientes`: decide before that area.

Closed on Dec 7, 2026: navbar as it is; wheatpaste posters; order Início → Projetos → Tecnologias → Sobre → Contato (the menu follows the page); text in `src/content/`; current text kept (the Início line, split between main and secondary stacks); Netlify. Closed on Dec 15, 2026: domain felipebsa.com.br; Portuguese and English versions.

## 14. Felipe's pending items

- `design/`: brand README, `tokens.json` (already in the design), components, **logo and mascot** (files)
- `files/cv.pdf` (the current CV works)
- Text from the current site at felipebsa.github.io (Sobre, background, achievement descriptions), if he wants to replace what is there
- The site's text, written by Felipe (nobody else rewrites it). Until then, the current site's text and the proposed lines stay
- Update the GitHub profile bio and README (they still say "estágio") along with the new CV

## 15. Visual summary (to generate a reference image)

A page in the dark theme, near-black olive green background with a texture of graphite-drawn bricks, touching, with thin, uneven outlines, very soft. At the top, a transparent navbar with no logo: links Início, Projetos, Tecnologias, Sobre and Contato on the left (the active one in a light olive pill) and, on the right, the amber "Currículo" button with a download icon, the PT/EN button and the theme button. In Início, the name "Felipe Barbosa" very large in Space Grotesk and, on top of it, the mascot's spot (an orange cat with an olive snake tail). Below, a short line in Inter and three buttons ("Currículo" in amber, the others outlined). Then the "projetos" label and four cream wheatpaste posters stuck on the wall, each torn in its own way, with the status as a stamp and stacks as olive tags. Then Tecnologias: on the left, Python, FastAPI, SQL and PostgreSQL large in olive and four small columns with mono titles; on the right, an olive paper folder with a tab on top, "Repositórios de estudo" and an arrow. Then Sobre, without cards or a photo, with a serif drop cap "S" in olive, and Trajetória and Conquistas in two spaced-out columns. Contato closes the page with a giant open cardboard box in brown, in the graphite line style, with the text on the front face. Colors: olive, cream, brown, amber only on the button and the cat's orange. No violet, blue, gradients, emoji, peach in large blocks, photos of people or technology logos.
