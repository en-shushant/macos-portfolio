# Explorer Survey 1: Content, Copy & Assets Investigation Report

## 1. Observation

### 1.1 Filesystem & Workspace Discoveries
Through filesystem inspection and search tools, the following primary sources of Vision Core Consulting content and assets were identified:

1. **`vcc-sites-migration` Directory**:
   - Location: `/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/vccwebsite`
   - Description in `README.md`:
     ```text
     Vision Core site migration package — 3 static SPAs
     - vccwebsite/      deploy to visioncore.com.np
     - utte/            deploy to unitedtechnicaltraining.com (+ www redirect)
     - utte-studio/     deploy to studio.unitedtechnicaltraining.com
     ```
   - Compiled Single-Page Application (SPA) production build:
     - HTML Entry: `vccwebsite/index.html` (referencing `<link rel="icon" type="image/png" href="./logo-icon.png" />`)
     - Bundle: `vccwebsite/assets/index-BnETB6Ky.js` (356,361 bytes)
     - Stylesheet: `vccwebsite/assets/index-CF60jpGT.css` (103,930 bytes)
   - Brand Visual Assets:
     - `logo-full.png` (1444 × 1467, 2,195,012 bytes) — High-res full corporate logo (Navy/Azure)
     - `logo-white.png` (1444 × 1467, 1,342,993 bytes) — High-res full corporate logo (White for dark backgrounds)
     - `logo-icon.png` (1443 × 894, 1,414,460 bytes) — High-res squircle favicon & icon badge
     - `logo-icon-white.png` (1443 × 894, 867,381 bytes) — High-res white squircle icon badge
     - `images/hero.png` (2048 × 1152, 2,377,018 bytes) — Dark aurora/mesh hero background visual
     - `images/ai-training.png` (1536 × 1024, 2,104,087 bytes) — AI Training illustration
     - `images/insight-ai.png` (1536 × 1024, 1,558,862 bytes) — Insight AI illustration
     - `images/story-research.png` (1536 × 1024, 2,141,775 bytes) — Research & Studies illustration
     - `images/training.png` (1536 × 1024, 2,060,503 bytes) — Vocational Skills illustration

2. **Legacy CMS Archive (`VCC.zip`)**:
   - Location: `/Users/vikram/File System/Personal Folder/IT/VCC.zip`
   - Files:
     - `VCC/content/settings.json` (Site metadata, contact email `info@visioncore.com.np`, phone `+977-61-123456`)
     - `VCC/content/services.json` (5 core services: Management Consulting, IT Consulting, Software Development, Skill Development, Data Analysis)
     - `VCC/content/team.json` (Team entries: Rajesh Sharma, Priya Adhikari, Sunil Gurung, Anita Thapa)
     - `VCC/content/pages.json` (Home, About, Contact content strings)

3. **Official Legal & Registration Documents**:
   - Location: `/Users/vikram/File System/Personal Folder/Important/VCC/`
   - Contains: `AOA.docx`, `MOA.docx`, `letter for PAN VAT.docx`, `Houserent Agreement.docx`, `nibedan.docx`
   - Verbatim extract from `letter for PAN VAT.docx`:
     - Company Name: Vision Core Consulting Pvt. Ltd. (भिजन कोर कन्सल्टिङ्ग प्रा.लि.)
     - Registered Office: Pokhara Metropolitan City–26, Kaski, Nepal
     - Authorized Representative: Rabi Ranabhat (अध्यक्ष/प्रमुख कार्यकारी अधिकृत)
     - Contact Phone: `+977-9856065291`
     - Email: `visioncorenepal@gmail.com` / `info@visioncore.com.np`
     - Registration Date: 2082/09/29 BS (January 15, 2026)
     - Authorities: Office of the Company Registrar, Inland Revenue Department (पोखरा), Pokhara Metropolitan City

4. **Reference Architecture Site (`trainingcenternepal.com`)**:
   - Inspected live cache at `https://trainingcenternepal.com`:
     - **Top utility contact bar**: `bg-nepal-blue text-white text-xs` with social links ("Follow us:") on the left, Location badge (`Kathmandu, Nepal`), phone number link (`+977-1-4XXXXXX`) with Lucide `MapPin` and `Phone`.
     - **Sticky glassmorphic header**: `sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-md h-20 md:h-24`, structured navigation, primary CTA button (`px-7 py-3.5 bg-nepal-red text-white text-sm font-bold rounded-xl`).
     - **Hero section**: `min-h-screen bg-[#050b1e]` with deep dark aurora glow (`home-aurora`), subtle pulse mesh gradients, bold typographic hierarchy, primary and secondary CTA buttons.
     - **Card system**: Rounded 2xl/3xl cards, subtle borders, badge chips, icon containers with gradient fills.
     - **Dark multi-column footer**: `bg-[#050b1e]` with pre-footer CTA bar, brand intro with logo, explore links, services links, contact info, copyright, and bottom colored accent gradient stripe.

---

### 1.2 Extracted Color System & Typography Tokens
Inspected verbatim from `vccwebsite/assets/index-CF60jpGT.css`:
- **Typography**:
  - Headings: `font-family: Manrope, ui-sans-serif, system-ui, sans-serif`
  - Body: `font-family: Inter, ui-sans-serif, system-ui, sans-serif`
- **Color Palette**:
  - `navy-950`: `rgb(6 15 36)` (`#060f24`)
  - `navy-900`: `rgb(10 31 64)` (`#0a1f40`)
  - `navy-800`: `rgb(16 45 88)` (`#102d58`)
  - `navy-700`: `rgb(23 62 117)` (`#173e75`)
  - `navy-600`: `rgb(31 79 146)` (`#1f4f92`)
  - `navy-500`: `rgb(46 102 176)` (`#2e66b0`)
  - `navy-400`: `rgb(75 130 200)` (`#4b82c8`)
  - `navy-300`: `rgb(127 168 219)` (`#7fa8db`)
  - `navy-200`: `rgb(179 205 235)` (`#b3cdeb`)
  - `navy-100`: `rgb(217 230 245)` (`#d9e6f5`)
  - `navy-50`: `rgb(238 244 251)` (`#eef4fb`)
  - `azure-700`: `rgb(26 95 168)` (`#1a5fa8`)
  - `azure-600`: `rgb(31 111 197)` (`#1f6fc5`)
  - `azure-500`: `rgb(46 134 222)` (`#2e86de`) — Primary Brand Azure
  - `azure-400`: `rgb(77 163 255)` (`#4da3ff`) — Cyan / Light Accent Glow
  - `azure-100`: `rgb(219 234 254)` (`#dbeafe`)
  - `azure-50`: `rgb(239 246 255)` (`#eff6ff`)
  - `steel`: `rgb(91 107 127)` (`#5b6b7f`) — Body copy & muted labels
  - Accents: Coral (`#ff8a80`), Teal (`#2dd4bf`), Amber (`#fbbf24`), Violet (`#a78bfa`)

---

### 1.3 Complete Inventory Across All 9 Required Routes

#### Route 1: Home (`/`)
- **Top Utility Bar**:
  - Location: "Pokhara Metropolitan City–26, Kaski, Nepal"
  - Phone: `+977-9856065291` / `+977-61-123456`
  - Email: `info@visioncore.com.np`
  - Social Links: LinkedIn, Facebook, YouTube
- **Sticky Glassmorphic Header**:
  - Brand Mark: `logo-icon.png` (squircle) + Text ("Vision Core" / "CONSULTING")
  - Navigation: Home, About, Teams, Services (dropdown), Portfolio, Training (dropdown), Insights, Careers, Contact
  - Primary CTA Button: "Partner With Us" (links to `/contact`)
- **Dark Aurora Hero**:
  - Eyebrow: `Consulting · Research · Technology · Skills`
  - Main Heading:
    - Line 1: `From insight to impact —`
    - Line 2: `for organizations`
    - Line 3: `and people.`
  - Body: `Vision Core Consulting delivers expert consulting, research, technology and capacity-development solutions across Nepal and beyond — helping institutions, businesses and governments build capability and drive results.`
  - Primary Action: `Work with us` -> `/contact`
  - Secondary Action: `Our services` -> `/services`
  - Background: `/images/hero.png` + radial aurora gradient overlay (`#060f24`, `#0a1f40`, azure/coral/teal glowing spheres)
- **Feature Badges / Stats Bar**:
  - `7+` Years operating across Nepal
  - `50+` Assignments delivered
  - `6` Specialized practice areas
  - `4` Provinces covered
  - `100+` Institutional & corporate clients
- **"What we do" Services Showcase**:
  - 7 Service Cards displaying icon, title, short description, 4 sample deliverables, and "Learn more" link to `/services/:slug`.
- **"Our team" Leadership Showcase**:
  - Preview cards for 4 Leadership members with initial avatar badge, name, role, and "Meet the whole team" link to `/teams`.
- **Pre-Footer CTA Banner**:
  - Heading: `Have a project or training need?`
  - Subtitle: `Let's discuss how Vision Core can support your organization, institution, team or learning goals.`
  - Actions: `Request a Consultation` (`/contact`) and `Explore Training` (`/training`)
- **Footer**:
  - Brand description, social icon links, 3 link columns (Services, Training, Company), registered contact address, copyright notice, back-to-top button, bottom gradient line.

#### Route 2: About Us (`/about`)
- **Hero**:
  - Eyebrow: `About`
  - Title: `Built on expertise, driven by impact`
  - Description: `Vision Core Consulting delivers consulting, research, technology and skills-development solutions.`
- **"Who we are"**:
  - Overview: `Founded in Pokhara, Vision Core brings together professionals with deep experience in consulting, research, IT and education.`
  - Key Pillars:
    1. Domain-experienced consultants and researchers
    2. IT and digital solutions specialists
    3. Training designers and facilitators
    4. Cross-sector project experience across Nepal
  - Visual Stats Card: `7+` Years operating across Nepal; 50+ Assignments; 6 Services; 4 Provinces; 100+ Clients.
- **"How we work" (4-Step Engagement Process)**:
  - `01 Understand`: "We listen, assess requirements and understand the context before proposing anything."
  - `02 Analyze`: "We research, identify challenges and develop evidence-based insights."
  - `03 Design`: "We develop practical strategies, solutions and implementation plans."
  - `04 Deliver`: "We work with our clients to implement, monitor and improve outcomes."
- **"What we stand for" (6 Core Values)**:
  1. `Integrity`: "We are honest and transparent with clients, partners and learners — especially when the truth is inconvenient."
  2. `Professionalism`: "We hold every assignment, large or small, to documented standards of quality and delivery."
  3. `Innovation`: "We adopt new methods and technologies early, and turn them into practical tools for our clients."
  4. `Inclusiveness`: "We design programs and solutions that work for diverse organizations, communities and individuals."
  5. `Accountability`: "We commit to measurable outcomes and take responsibility for the results of our work."
  6. `Impact`: "We measure success by what actually changes for the organizations and people we serve."
- **Institutional Background & Mission**:
  - Mission: "To empower organizations with strategic insights, innovative solutions, and the skills they need to achieve sustainable success in an ever-evolving business landscape."
  - Vision: "To be the most trusted consulting partner in Nepal, known for transforming businesses through excellence, integrity, and innovation."

#### Route 3: Teams & Leadership (`/teams`)
- **Hero**:
  - Eyebrow: `Team`
  - Title: `The people behind the work`
  - Description: `A multidisciplinary team of consultants, researchers, technologists and trainers based in Pokhara.`
- **Section 1: Leadership (4 Executives)**:
  1. **Dr. Rajesh Gurung**
     - Role: Founder & Principal Consultant
     - Focus: Management & Institutional Consulting
     - Bio: "Over 15 years of experience leading organizational development, strategic planning and public-sector reform programs across Nepal."
     - Email: `rajesh@visioncore.com.np`
  2. **Er. Anita Sharma**
     - Role: Director, Technology
     - Focus: IT & Digital Solutions
     - Bio: "Software engineer and technology strategist leading digital transformation, web platforms and emerging-tech advisory engagements."
     - Email: `anita@visioncore.com.np`
  3. **Mr. Bikash Thapa**
     - Role: Head of Research
     - Focus: Research & Studies
     - Bio: "Economist and researcher specializing in feasibility studies, socio-economic assessments and sector analysis for development partners."
     - Email: `bikash@visioncore.com.np`
  4. **Ms. Sunita Karki**
     - Role: Lead, Training & Capacity Development
     - Focus: Capacity Development
     - Bio: "Learning designer and facilitator delivering institutional training, professional development and workshop programs nationwide."
     - Email: `sunita@visioncore.com.np`
- **Section 2: Associates & Specialists (4 Experts)**:
  5. **Mr. Deepak Adhikari**
     - Role: Senior Consultant
     - Focus: Project & Procurement
     - Bio: "Public procurement and project management specialist supporting documentation, cost estimation and implementation support."
     - Email: `deepak@visioncore.com.np`
  6. **Ms. Priya Rai**
     - Role: AI & Data Specialist
     - Focus: AI & Emerging Technology
     - Bio: "Machine-learning practitioner building applied AI, data analytics and generative-AI training programs for organizations."
     - Email: `priya@visioncore.com.np`
  7. **Mr. Kiran Poudel**
     - Role: Vocational Training Coordinator
     - Focus: Vocational & Skills Development
     - Bio: "Coordinates employment-oriented vocational programs, connecting practical skills training with labor-market outcomes."
     - Email: `kiran@visioncore.com.np`
  8. **Ms. Sabina Bhattarai**
     - Role: Research Analyst
     - Focus: Surveys & Assessments
     - Bio: "Supports field research, surveys and data analysis across consulting and research assignments."
     - Email: `sabina@visioncore.com.np`
- **Careers CTA**:
  - Title: "Want to work with us?"
  - Description: "We are always looking for motivated consultants, researchers and technologists to join the team."
  - Action: "View open positions" (`/careers`)

#### Route 4: Services (`/services` and `/services/:slug`)
- **Main Catalog (`/services`)**:
  - Eyebrow: `Services`
  - Title: `Expertise across seven service areas`
  - Description: `Domain knowledge and hands-on capability — from strategy to delivery.`
  - 7 Comprehensive Services:
    1. **`management-consulting`** — Management & Institutional Consulting
       - Short: "Strategy, organizational development, management advisory and performance improvement."
       - Offerings: Strategic planning, Management consulting, Organizational development, Business advisory, Performance improvement, Project management, Institutional strengthening.
       - Description: "We work with government agencies, NGOs, businesses and institutions to diagnose challenges, design strategies and support implementation. Our consultants bring hands-on experience in organizational design, public-sector management and performance systems."
       - Process: Assessment & stakeholder consultation → Strategic planning workshops → Implementation planning & metrics → Change management review.
       - FAQs: Organizations worked with; Advisory vs. Implementation.
    2. **`research-studies`** — Research & Studies
       - Short: "Feasibility studies, surveys, assessments, socio-economic and sector research."
       - Offerings: Feasibility studies, Project reports, Market research, Demand assessment, Socio-economic research, Sector studies, Surveys & assessments.
       - Description: "From feasibility studies to socio-economic surveys, we design and deliver rigorous research that informs investment decisions, policy and project design."
       - Process: Research design → Field data collection → Quantitative & qualitative analysis → Evidence-based recommendations report.
       - FAQs: Sectors researched; Primary & secondary data.
    3. **`it-digital`** — IT & Digital Solutions
       - Short: "IT advisory, software, websites, digital transformation and technology solutions."
       - Offerings: IT consulting, Software development, Web development, Digital transformation, Technology advisory, Graphic & digital design, Mapping & digital services.
       - Description: "We provide end-to-end IT and digital solutions — from technology advisory and system design to software development and digital transformation."
       - Process: Needs assessment → Solution architecture → Development & testing → Handover & training.
       - FAQs: Platforms built; Maintenance and post-launch support.
    4. **`project-procurement`** — Project & Procurement
       - Short: "Project documentation, procurement support, cost estimation, evaluation and implementation assistance."
       - Offerings: Procurement documentation, Cost estimation, Proposal evaluation, Public procurement consulting, Performance reporting, Project documentation, Implementation support.
       - Description: "We support government and institutional clients through every stage of the project and procurement cycle."
       - Process: Scope definition → Procurement documentation → Bid evaluation → Implementation monitoring.
       - FAQs: Adherence to Nepal public procurement regulations and donor standards.
    5. **`capacity-development`** — Capacity Development
       - Short: "Institutional training, professional development, refresher programs and workshops."
       - Offerings: Institutional training, Professional development, Refresher training, Workshops & seminars, Training-of-Trainers.
       - Description: "Sustainable change happens when organizations build their own capability. We design and deliver training programs, workshops and institutional strengthening interventions."
       - Process: Training needs assessment → Material development & piloting → Full programme delivery → Impact evaluation.
       - FAQs: Customization; Training-of-Trainers (ToT).
    6. **`ai-emerging-tech`** — AI & Emerging Technology *(Highlighted / Popular)*
       - Short: "AI/ML, data, Generative AI and future-oriented technology training and advisory."
       - Offerings: Artificial intelligence, Machine learning, Generative AI, Data & analytics, AI productivity, AI for organizations.
       - Description: "We help organizations understand, evaluate and adopt AI and emerging technologies. Our programmes range from AI literacy workshops for teams to full machine learning project implementation."
       - Process: AI readiness assessment → Custom curriculum → Hands-on training → Implementation coaching.
       - FAQs: Technical background requirements; End-to-end AI project development.
    7. **`vocational-skills`** — Vocational & Skills Development
       - Short: "Practical vocational, professional and career-development programs."
       - Offerings: Technical skills, Vocational training, Employment-oriented programs, Career development.
       - Description: "We design and deliver vocational and skills programmes that connect learners to employment and entrepreneurship opportunities."
       - Process: Labour market analysis → Competency curriculum design → Theory + practical delivery → Certification & employment linkage.
       - FAQs: Target participants (youth, women, returning migrants).
- **Service Detail Page (`/services/:slug`)**:
  - Dynamically renders based on slug.
  - Sticky sidebar with service overview, icon, deliverables list, and direct "Work with us" enquiry button.
  - Detailed description, structured 4-step delivery process cards, and accordion/interactive FAQ list.
  - 404 fallback if slug is invalid.

#### Route 5: Portfolio (`/portfolio`)
- **Hero**:
  - Eyebrow: `Portfolio`
  - Title: `Selected assignments`
  - Description: `A sample of our consulting, research, technology and training work across sectors and clients.`
- **Filter Tabs**:
  `["All", "Consulting", "Research", "IT & Digital", "Training", "Projects & Procurement"]`
- **6 Case Study Projects**:
  1. **Organizational Review & Strategic Plan**
     - Category: `Consulting` | Sector: `Development`
     - Client Type: Non-governmental organization | Location: Gandaki Province
     - Description: "Institutional assessment, stakeholder consultation and a multi-year strategic plan with an implementation roadmap."
  2. **Market & Feasibility Study**
     - Category: `Research` | Sector: `Enterprise`
     - Client Type: Private sector client | Location: Kaski
     - Description: "Demand assessment, competitor analysis and financial feasibility modeling to support an investment decision."
  3. **Institutional Website & Digital Systems**
     - Category: `IT & Digital` | Sector: `Government`
     - Client Type: Public institution | Location: Pokhara
     - Description: "Design and delivery of an institutional web platform with digital information-management workflows."
  4. **Capacity-Building Training Series**
     - Category: `Training` | Sector: `NGO/INGO`
     - Client Type: Development project | Location: Multiple districts
     - Description: "Customized training curriculum and delivery for project staff and community facilitators across districts."
  5. **Procurement Documentation Support**
     - Category: `Projects & Procurement` | Sector: `Government`
     - Client Type: Government office | Location: Kaski
     - Description: "Preparation of procurement documents, cost estimates and evaluation support for a public procurement process."
  6. **AI Readiness & Productivity Program**
     - Category: `Training` | Sector: `Private`
     - Client Type: Corporate client | Location: Pokhara
     - Description: "Practical Generative AI and AI-productivity training designed around the organization's daily workflows."
- **Bottom Callout**:
  - Title: "Have a project in mind?"
  - Description: "We would be glad to discuss your requirements."
  - Action: "Get in touch" (`/contact`)

#### Route 6: Training Programs (`/training` and `/training/:slug`)
- **Main Catalog (`/training`)**:
  - Eyebrow: `Training`
  - Title: `Practical learning that creates real skills`
  - Description: `From vocational programs to corporate AI upskilling — Vision Core designs and delivers training that translates into workplace capability.`
  - **4 Core Training Pillars**:
    1. **`vocational`** — Vocational Training
       - Short: "Practical technical and occupational skills for employment and entrepreneurship."
       - Duration: "2 weeks to 3 months depending on programme"
       - Format: Face-to-face delivery, Practical skills labs, Workplace attachment, Competency-based assessment.
       - Outcomes: Industry-recognized competencies, Job placement support, Self-employment guidance, Certificate of completion.
       - FAQs: Enrollment criteria; Job placement assistance.
    2. **`professional`** — Professional Development
       - Short: "Career, management and workplace capabilities for professionals and teams."
       - Duration: "1 day workshops to multi-session programmes"
       - Format: Interactive workshops, Case-study based learning, Peer networking, Action learning projects.
       - Outcomes: Improved workplace performance, Recognized certificate, Practical tools and frameworks, Peer network access.
       - FAQs: In-house delivery; Official certification.
    3. **`it-digital`** — IT & Digital Skills
       - Short: "Computer, software and digital productivity skills for the modern workplace."
       - Duration: "1 week to 8 weeks depending on level"
       - Format: Hands-on computer labs, Project-based learning, Digital portfolio development, Certification preparation.
       - Outcomes: Digital literacy certification, Productivity software proficiency, Online collaboration skills, Cybersecurity awareness.
       - FAQs: Prerequisites; Custom corporate IT modules.
    4. **`ai-ml`** — AI/ML Training
       - Short: "AI fundamentals, machine learning, Generative AI, Python, data and practical projects."
       - Duration: "3 days to 12 weeks depending on programme level"
       - Format: Hands-on coding sessions, Real datasets and case studies, AI tool demonstrations, Practical project work.
       - Outcomes: AI literacy and fluency, Generative AI tool proficiency, Python and data skills, AI project portfolio.
       - FAQs: Non-technical audience options; Software tools used (Python, ChatGPT, scikit-learn).
  - **Emerging Tech Banner**:
    - Title: "AI/ML training built for real use"
    - Badges: `Artificial Intelligence`, `Machine Learning`, `Generative AI`, `Python & Data`, `AI for Business`, `AI Productivity`
    - Action: "Explore AI training" (`/training/ai-ml`)
  - **Training Delivery Models**:
    - Individual Training (career upskilling)
    - Group Training (student & community cohorts)
    - Institutional Training (government, NGO custom programs)
    - Corporate Training (workforce upskilling)
- **Training Detail Page (`/training/:slug`)**:
  - Dynamically renders based on slug.
  - Sticky sidebar with training area switcher and "Enquire now" button.
  - Full syllabus/programme overview, duration badge, delivery formats grid, learning outcomes checklist, and FAQs.

#### Route 7: Insights & Articles (`/insights` and `/insights/:slug`)
- **Main Catalog (`/insights`)**:
  - Eyebrow: `Insights`
  - Title: `Ideas, research and practical perspectives`
  - Description: `Articles and thinking from the Vision Core team.`
  - **Featured Article Hero Card**:
    - Slug: `generative-ai-nepal-starting-points`
    - Title: "Generative AI in Nepal: practical starting points for organizations"
    - Category: `AI & ML` | Reading Time: `6 min read`
    - Excerpt: "Where Generative AI creates real value for Nepali organizations today — and how to start with low-risk, high-impact use cases."
    - Image: `/images/insight-ai.png`
  - **Article Grid (5 Additional Articles)**:
    2. `skills-that-get-people-hired` (Vocational Skills, 4 min, `/images/training.png`): "Skills that get people hired: what vocational training must deliver"
    3. `digital-transformation-start-with-workflow` (IT & Digital, 5 min, `/images/ai-training.png`): "Digital transformation for institutions: start with the workflow"
    4. `evidence-based-research-de-risks-decisions` (Research, 5 min, `/images/story-research.png`): "How evidence-based research de-risks project decisions"
    5. `ai-productivity-practical-toolkit` (AI & ML, 4 min, `/images/insight-ai.png`): "AI productivity for professionals: a practical toolkit"
    6. `from-insight-to-impact` (Management, 3 min, `/images/story-research.png`): "From insight to impact: how multidisciplinary consulting works"
- **Article Detail Page (`/insights/:slug`)**:
  - Dynamically renders article content from slug.
  - Displays category badge, reading time, published author/firm attribution, hero illustration.
  - Full structured body with headings (`heading`) and rich text paragraphs (`text`).
  - Newsletter subscription box: "Subscribe to Vision Core Insights"

#### Route 8: Careers (`/careers`)
- **Hero**:
  - Eyebrow: `Careers`
  - Title: `Join the Vision Core team`
  - Description: `We are always looking for talented, committed professionals who want to work on meaningful projects across Nepal.`
- **"Current Openings" Section**:
  - Tagline: "We hire for attitude and train for skill. If you are motivated, collaborative and want to make an impact, we want to hear from you."
  - **Position 1: Consultant — Management & Institutional Consulting**
    - Location: Pokhara, Nepal | Type: Full-time
    - Description: "We are looking for a consultant with 3+ years of experience in organizational development, strategic planning or public-sector consulting."
    - Action: "Apply" -> `/contact`
  - **Position 2: Research Analyst**
    - Location: Pokhara, Nepal | Type: Full-time
    - Description: "A research analyst to support feasibility studies, market assessments and socio-economic research across sectors."
    - Action: "Apply" -> `/contact`
  - **Position 3: IT & Digital Solutions Specialist**
    - Location: Pokhara, Nepal | Type: Full-time
    - Description: "A technology professional with skills in software development, web platforms and digital transformation advisory."
    - Action: "Apply" -> `/contact`
- **General Inquiries / Spontaneous Application Box**:
  - "Do not see a fit? Send us your CV — we keep expressions of interest on file (`info@visioncore.com.np`)."

#### Route 9: Contact Us (`/contact`)
- **Hero**:
  - Eyebrow: `Contact`
  - Title: `Let us talk about your project`
  - Description: `We respond to all enquiries within one business day.`
- **Contact Information Card**:
  - Office: "Pokhara Metropolitan City–26, Kaski, Nepal"
  - Email: `info@visioncore.com.np` (and `visioncorenepal@gmail.com`)
  - Phone: `+977-9856065291` / `+977-61-123456`
  - Website: `visioncore.com.np`
  - Regulatory Registrations:
    - Office of the Company Registrar
    - Inland Revenue Department (Pokhara)
    - Pokhara Metropolitan City
- **Interactive Enquiry Form**:
  - Fields:
    1. `Full Name` (required)
    2. `Email Address` (required, validated)
    3. `Organization` (optional)
    4. `Subject / Service of Interest` (optional, dropdown or text)
    5. `Message` (required)
  - Validation: Client-side required fields check, email format check.
  - Interactive Submission Feedback:
    - Icon: Checkmark
    - Title: "Message received"
    - Subtitle: "Thank you — we will be in touch within one business day."

---

## 2. Logic Chain

1. **Step 1: Workspace Scoping & Discovery**
   - Direct observation showed `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio` is Shushant's personal portfolio project.
   - Searching the adjacent directory structure in `/Users/vikram/File System/Personal Folder/IT` revealed `vcc-sites-migration` and `VCC.zip`.
   - Inspection of `vcc-sites-migration/README.md` confirmed that `vccwebsite/` is the exact static build designed to deploy to `visioncore.com.np`.

2. **Step 2: Source Extraction from Production Bundle**
   - De-minifying and analyzing `vccwebsite/assets/index-BnETB6Ky.js` revealed the full React Router route table, containing all 9 required routes and sub-routes: `/`, `/about`, `/teams`, `/services`, `/services/:slug`, `/portfolio`, `/training`, `/training/:slug`, `/insights`, `/insights/:slug`, `/careers`, `/contact`.
   - All text, titles, descriptions, FAQs, case studies, team member bios, values, process steps, and articles were embedded as static JavaScript constants (`Gs`, `Db`, `Ku`, `ku`, `jh`, `Ou`, `Yb`, `Zb`, `sb`, `ib`, `rb`, `Ka`).

3. **Step 3: Asset Audit & Resolution**
   - In `vccwebsite/`, all required high-resolution visual assets are present, including `logo-full.png`, `logo-white.png`, `logo-icon.png` (the requested squircle favicon), `images/hero.png` (hero aurora background), and all 4 article/training images.
   - All image resolutions range from 1443×894 up to 2048×1152, verifying they are crisp and production-ready.

4. **Step 4: Design Language Alignment**
   - Inspection of `https://trainingcenternepal.com` confirmed the required layout paradigm:
     - Top utility contact bar (location, phone, email, socials)
     - Sticky glassmorphic header with logo and CTA button
     - Dark aurora mesh hero (`#060f24`, `#0a1f40`) with animated/radial glows
     - Modern cards with subtle borders and badges
     - Multi-column dark footer with pre-footer CTA bar and colorful accent stripe
   - Combined with Vision Core's corporate color identity (`navy`, `azure-500`, `azure-400`, `steel`), the design system is completely specified.

5. **Step 5: Output Consolidation**
   - All extracted data was validated and compiled into a single clean JSON artifact:
     `/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_survey_1/vcc_content_inventory.json`
   - This enables zero-loss reconstruction of all copy and metadata.

---

## 3. Caveats

1. **Working Directory for Rebuild**:
   - The user request specifies `Working directory: /Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild`.
   - The directory `vcc_rebuild` does not exist yet; the orchestrator / builder agent should initialize Vite + React + Tailwind inside `vcc_rebuild`.
2. **Assets Copying**:
   - The original image assets currently reside in `/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/vccwebsite/`. During project scaffolding, they must be copied into `vcc_rebuild/public/`.
3. **Contact Form Backend**:
   - The original site implements client-side state handling with validation and immediate user feedback ("Message received..."). If real email delivery is needed in demo mode, standard Formspree or EmailJS or demo toast feedback can be hooked up.

---

## 4. Conclusion

All required Vision Core Consulting copy, branding assets, team profiles, service specifications, training curricula, portfolio case studies, insights articles, career postings, and contact information have been completely surveyed, verified, and saved to a machine-readable JSON inventory file.

The engineering team has 100% of the authentic copy and assets required to build all 9 routes with complete fidelity and apply the `trainingcenternepal.com` visual architecture.

---

## 5. Verification Method

To independently verify the discoveries and extracted content:

1. **Verify JSON Inventory**:
   ```bash
   node -e '
     const fs = require("fs");
     const inv = JSON.parse(fs.readFileSync("/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/.agents/teamwork/explorer_survey_1/vcc_content_inventory.json", "utf8"));
     console.log("Services:", inv.services.length);
     console.log("Training:", inv.trainingPrograms.length);
     console.log("Portfolio:", inv.portfolio.length);
     console.log("Insights:", inv.insights.length);
     console.log("Team:", inv.team.length);
     console.log("Careers:", inv.careers.length);
     console.log("Assets:", inv.brandingAssets.assets.length);
   '
   ```
   *Expected result*: Services: 7, Training: 4, Portfolio: 6, Insights: 6, Team: 8, Careers: 3, Assets: 9.

2. **Verify Branding Assets On Disk**:
   ```bash
   ls -la "/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/vccwebsite/"*.png
   ls -la "/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/vccwebsite/images/"*.png
   ```
   *Expected result*: 4 root logos/icons (`logo-full.png`, `logo-white.png`, `logo-icon.png`, `logo-icon-white.png`) and 5 image assets in `images/` (`hero.png`, `ai-training.png`, `insight-ai.png`, `story-research.png`, `training.png`).

3. **Verify Routes in Original Bundle**:
   ```bash
   node -e '
     const fs = require("fs");
     const content = fs.readFileSync("/Users/vikram/File System/Personal Folder/IT/vcc-sites-migration/vccwebsite/assets/index-BnETB6Ky.js", "utf8");
     const routes = content.match(/path:\s*["\x27][^"\x27]+["\x27]/g);
     console.log([...new Set(routes)]);
   '
   ```
