/**
 * Vision Core Consulting - Centralized Content Store
 * Authentic copy, data structures, and metadata for all 9 routes and dynamic subroutes.
 * Generated from authentic production bundle and verified legal records.
 */

export interface SocialLinks {
  linkedin: string;
  facebook: string;
  youtube: string;
}

export interface SiteInfo {
  companyName: string;
  companyNameNepali: string;
  tagline: string;
  secondaryTagline: string;
  marqueeHeading: string;
  address: string;
  email: string;
  secondaryEmail: string;
  phone: string;
  secondaryPhone: string;
  website: string;
  registrations: string[];
  socialLinks: SocialLinks;
}

export interface NavSubItem {
  label: string;
  to: string;
}

export interface NavItem {
  label: string;
  to: string;
  menu?: NavSubItem[];
}

export interface ServiceFAQ {
  q: string;
  a: string;
}

export interface ServiceItem {
  slug: string;
  title: string;
  short: string;
  iconName: string;
  icon?: string | null;
  items: string[];
  description: string;
  process: string[];
  faqs: ServiceFAQ[];
  highlight?: boolean;
}

export interface TrainingFAQ {
  q: string;
  a: string;
}

export interface TrainingProgram {
  slug: string;
  title: string;
  short: string;
  description: string;
  duration: string;
  format: string[];
  outcomes: string[];
  faqs: TrainingFAQ[];
  level: string;
  modules: string[];
  iconName: string;
}

export interface TeamMember {
  name: string;
  role: string;
  focus: string;
  bio: string;
  leadership: boolean;
  email: string;
  image?: string;
}

export interface PortfolioItem {
  title: string;
  clientType: string;
  sector: string;
  location: string;
  category: string;
  description: string;
}

export interface InsightBodyElement {
  text?: string;
  heading?: string;
}

export interface InsightArticle {
  slug: string;
  title: string;
  category: string;
  minutes: number;
  readTime: string;
  excerpt: string;
  summary: string;
  image: string;
  featured?: boolean;
  date: string;
  tags: string[];
  body: InsightBodyElement[];
  content: string[];
}

export interface CareerItem {
  title: string;
  location: string;
  type: string;
  description: string;
  accent: string;
}

export interface AboutStat {
  target: number;
  suffix: string;
  label: string;
}

export interface AboutProcessStep {
  num: string;
  title: string;
  text: string;
}

export interface AboutValue {
  title: string;
  text: string;
}

export interface AboutContent {
  hero: {
    eyebrow: string;
    title: string;
    description: string;
  };
  whoWeAre: {
    eyebrow: string;
    title: string;
    description: string;
    points: string[];
  };
  stats: AboutStat[];
  process: AboutProcessStep[];
  values: AboutValue[];
}

export const siteInfo: SiteInfo = {
  "companyName": "Vision Core Consulting Pvt. Ltd.",
  "companyNameNepali": "भिजन कोर कन्सल्टिङ्ग प्रा.लि.",
  "tagline": "Consulting, research, technology and skills development — from insight to impact, for organizations and people.",
  "secondaryTagline": "Transforming Vision into Value",
  "marqueeHeading": "Trusted by organizations across Nepal",
  "address": "Pokhara Metropolitan City–26, Kaski, Nepal",
  "email": "info@visioncore.com.np",
  "secondaryEmail": "visioncorenepal@gmail.com",
  "phone": "+977-9856065291",
  "secondaryPhone": "+977-61-123456",
  "website": "https://visioncore.com.np",
  "registrations": [
    "Office of the Company Registrar",
    "Inland Revenue Department (Pokhara)",
    "Pokhara Metropolitan City"
  ],
  "socialLinks": {
    "linkedin": "https://linkedin.com/company/visioncore",
    "facebook": "https://facebook.com/visioncoreconsulting",
    "youtube": "https://youtube.com/@visioncoreconsulting"
  }
};

export const navigation: NavItem[] = [
  {
    "label": "Home",
    "to": "/"
  },
  {
    "label": "About",
    "to": "/about"
  },
  {
    "label": "Teams",
    "to": "/teams"
  },
  {
    "label": "Services",
    "to": "/services",
    "menu": [
      {
        "label": "Management & Institutional Consulting",
        "to": "/services/management-consulting"
      },
      {
        "label": "Research & Studies",
        "to": "/services/research-studies"
      },
      {
        "label": "IT & Digital Solutions",
        "to": "/services/it-digital"
      },
      {
        "label": "Project & Procurement",
        "to": "/services/project-procurement"
      },
      {
        "label": "Capacity Development",
        "to": "/services/capacity-development"
      },
      {
        "label": "AI & Emerging Technology",
        "to": "/services/ai-emerging-tech"
      },
      {
        "label": "Vocational & Skills Development",
        "to": "/services/vocational-skills"
      }
    ]
  },
  {
    "label": "Portfolio",
    "to": "/portfolio"
  },
  {
    "label": "Training",
    "to": "/training",
    "menu": [
      {
        "label": "Vocational Training",
        "to": "/training/vocational"
      },
      {
        "label": "Professional Development",
        "to": "/training/professional"
      },
      {
        "label": "IT & Digital Skills",
        "to": "/training/it-digital"
      },
      {
        "label": "AI/ML Training",
        "to": "/training/ai-ml"
      }
    ]
  },
  {
    "label": "Insights",
    "to": "/insights"
  },
  {
    "label": "Careers",
    "to": "/careers"
  },
  {
    "label": "Contact",
    "to": "/contact"
  }
];

export const services: ServiceItem[] = [
  {
    "slug": "management-consulting",
    "title": "Management & Institutional Consulting",
    "short": "Strategy, organizational development, management advisory and performance improvement.",
    "items": [
      "Strategic planning",
      "Management consulting",
      "Organizational development",
      "Business advisory",
      "Performance improvement",
      "Project management",
      "Institutional strengthening"
    ],
    "description": "We work with government agencies, NGOs, businesses and institutions to diagnose challenges, design strategies and support implementation. Our consultants bring hands-on experience in organizational design, public-sector management and performance systems.",
    "process": [
      "Organizational assessment and stakeholder consultation",
      "Strategic planning workshops and roadmap development",
      "Implementation planning and performance metrics",
      "Change management support and review"
    ],
    "faqs": [
      {
        "q": "What types of organizations do you work with?",
        "a": "Government ministries and agencies, NGOs and INGOs, private companies, and public institutions across Nepal."
      },
      {
        "q": "Do you deliver the strategy or just advise?",
        "a": "Both — we can work as advisors or take an active implementation role, depending on client needs."
      }
    ],
    "iconName": "Briefcase"
  },
  {
    "slug": "research-studies",
    "title": "Research & Studies",
    "short": "Feasibility studies, surveys, assessments, socio-economic and sector research.",
    "items": [
      "Feasibility studies",
      "Project reports",
      "Market research",
      "Demand assessment",
      "Socio-economic research",
      "Sector studies",
      "Surveys & assessments"
    ],
    "description": "From feasibility studies to socio-economic surveys, we design and deliver rigorous research that informs investment decisions, policy and project design. Our research team combines field experience with analytical rigor.",
    "process": [
      "Research design and methodology development",
      "Field data collection and stakeholder engagement",
      "Quantitative and qualitative analysis",
      "Report preparation with evidence-based recommendations"
    ],
    "faqs": [
      {
        "q": "What sectors have you researched?",
        "a": "Education, health, agriculture, infrastructure, tourism, enterprise development, and labour markets."
      },
      {
        "q": "Can you work with primary and secondary data?",
        "a": "Yes — we design primary surveys and also conduct comprehensive reviews of existing secondary data sources."
      }
    ],
    "iconName": "Search"
  },
  {
    "slug": "it-digital",
    "title": "IT & Digital Solutions",
    "short": "IT advisory, software, websites, digital transformation and technology solutions.",
    "items": [
      "IT consulting",
      "Software development",
      "Web development",
      "Digital transformation",
      "Technology advisory",
      "Graphic & digital design",
      "Mapping & digital services"
    ],
    "description": "We provide end-to-end IT and digital solutions — from technology advisory and system design to software development and digital transformation. Our team builds practical, sustainable platforms that organizations actually use.",
    "process": [
      "Technology needs assessment and gap analysis",
      "Solution architecture and technology selection",
      "Development, testing and deployment",
      "Training, handover and ongoing support"
    ],
    "faqs": [
      {
        "q": "What platforms do you build on?",
        "a": "Web applications, mobile-responsive platforms, custom databases, GIS systems, and cloud integrations — whatever fits the requirement."
      },
      {
        "q": "Do you provide post-launch support?",
        "a": "Yes — we offer maintenance contracts and can train in-house teams to manage systems independently."
      }
    ],
    "iconName": "MonitorSmartphone"
  },
  {
    "slug": "project-procurement",
    "title": "Project & Procurement",
    "short": "Project documentation, procurement support, cost estimation, evaluation and implementation assistance.",
    "items": [
      "Procurement documentation",
      "Cost estimation",
      "Proposal evaluation",
      "Public procurement consulting",
      "Performance reporting",
      "Project documentation",
      "Implementation support"
    ],
    "description": "We support government and institutional clients through every stage of the project and procurement cycle — from documentation and cost estimation to evaluation and implementation monitoring.",
    "process": [
      "Scope definition and technical specification",
      "Procurement document preparation",
      "Bid evaluation and vendor recommendation",
      "Implementation monitoring and reporting"
    ],
    "faqs": [
      {
        "q": "Do you follow public procurement regulations?",
        "a": "Yes — we are familiar with Nepal's public procurement framework and international standards for donor-funded projects."
      }
    ],
    "iconName": "FolderKanban"
  },
  {
    "slug": "capacity-development",
    "title": "Capacity Development",
    "short": "Institutional training, professional development, refresher programs and workshops.",
    "items": [
      "Institutional training",
      "Professional development",
      "Refresher training",
      "Workshops & seminars",
      "Training-of-Trainers"
    ],
    "description": "Sustainable change happens when organizations build their own capability. We design and deliver training programs, workshops and institutional strengthening interventions that create lasting internal capacity.",
    "process": [
      "Training needs assessment and curriculum design",
      "Material development and pilot delivery",
      "Full programme delivery and facilitation",
      "Impact evaluation and recommendations"
    ],
    "faqs": [
      {
        "q": "Can you customize programmes for our organization?",
        "a": "Absolutely — all our capacity development programmes are tailored to the client's context, sector and learners."
      },
      {
        "q": "Do you train internal trainers?",
        "a": "Yes — Training-of-Trainers (ToT) is a core part of our capacity development approach."
      }
    ],
    "iconName": "Users"
  },
  {
    "slug": "ai-emerging-tech",
    "title": "AI & Emerging Technology",
    "short": "AI/ML, data, Generative AI and future-oriented technology training and advisory.",
    "highlight": true,
    "items": [
      "Artificial intelligence",
      "Machine learning",
      "Generative AI",
      "Data & analytics",
      "AI productivity",
      "AI for organizations"
    ],
    "description": "We help organizations understand, evaluate and adopt AI and emerging technologies. Our programmes range from AI literacy workshops for teams to full machine learning project implementation.",
    "process": [
      "AI readiness assessment and use-case identification",
      "Custom curriculum and programme design",
      "Hands-on training with real workplace applications",
      "Follow-up support and implementation coaching"
    ],
    "faqs": [
      {
        "q": "Do we need technical staff to benefit from AI training?",
        "a": "No — our programmes range from awareness for leadership to technical deep-dives for data and IT teams."
      },
      {
        "q": "Can you implement an AI project for us?",
        "a": "Yes — we offer both training and end-to-end AI project implementation services."
      }
    ],
    "iconName": "Cpu"
  },
  {
    "slug": "vocational-skills",
    "title": "Vocational & Skills Development",
    "short": "Practical vocational, professional and career-development programs.",
    "items": [
      "Technical skills",
      "Vocational training",
      "Employment-oriented programs",
      "Career development"
    ],
    "description": "We design and deliver vocational and skills programmes that connect learners to employment and entrepreneurship opportunities. Our programmes are practical, market-informed and assessed against real competency standards.",
    "process": [
      "Labour market analysis and occupational mapping",
      "Curriculum design aligned to competency standards",
      "Programme delivery with practical and theory components",
      "Certification support and就业 linkage"
    ],
    "faqs": [
      {
        "q": "Who are your typical trainees?",
        "a": "Unemployed youth, women re-entering the workforce, returning migrants, and employed workers seeking upskilling."
      }
    ],
    "iconName": "GraduationCap"
  }
];

export const trainingPrograms: TrainingProgram[] = [
  {
    "slug": "vocational",
    "title": "Vocational Training",
    "short": "Practical technical and occupational skills for employment and entrepreneurship.",
    "description": "Our vocational training programmes are built around real labour market demand. We work with industries, employers and communities to ensure our curricula reflect the skills that actually get people hired or set them up for self-employment.",
    "duration": "2 weeks to 3 months depending on programme",
    "format": [
      "Face-to-face delivery",
      "Practical skills labs",
      "Workplace attachment",
      "Competency-based assessment"
    ],
    "outcomes": [
      "Industry-recognized competencies",
      "Job placement support",
      "Self-employment guidance",
      "Certificate of completion"
    ],
    "faqs": [
      {
        "q": "Who can enroll?",
        "a": "Our vocational programmes are open to unemployed youth, school completers, returning migrants, and anyone seeking employment-oriented skills."
      },
      {
        "q": "Do you offer job placement?",
        "a": "We provide job linkage support and work with employer networks, though placement cannot be guaranteed as it depends on market conditions."
      }
    ],
    "level": "All Levels",
    "modules": [
      "Face-to-face delivery",
      "Practical skills labs",
      "Workplace attachment",
      "Competency-based assessment"
    ],
    "iconName": "GraduationCap"
  },
  {
    "slug": "professional",
    "title": "Professional Development",
    "short": "Career, management and workplace capabilities for professionals and teams.",
    "description": "Professional development programmes are designed for working professionals, managers and teams who need to build capability in leadership, management, communication and domain-specific skills.",
    "duration": "1 day workshops to multi-session programmes",
    "format": [
      "Interactive workshops",
      "Case-study based learning",
      "Peer networking",
      "Action learning projects"
    ],
    "outcomes": [
      "Improved workplace performance",
      "Recognized certificate",
      "Practical tools and frameworks",
      "Peer network access"
    ],
    "faqs": [
      {
        "q": "Can programmes be delivered in-house?",
        "a": "Yes — we regularly customize and deliver professional development programmes for individual organizations and institutions."
      },
      {
        "q": "Are certificates issued?",
        "a": "Yes — participants receive a Vision Core Consulting certificate upon successful completion."
      }
    ],
    "level": "Intermediate / Executive",
    "modules": [
      "Interactive workshops",
      "Case-study based learning",
      "Peer networking",
      "Action learning projects"
    ],
    "iconName": "Users"
  },
  {
    "slug": "it-digital",
    "title": "IT & Digital Skills",
    "short": "Computer, software and digital productivity skills for the modern workplace.",
    "description": "From basic computer literacy to advanced digital productivity, our IT and digital skills programmes equip individuals and teams with the technical and practical skills required in modern workplaces.",
    "duration": "1 week to 8 weeks depending on level",
    "format": [
      "Hands-on computer labs",
      "Project-based learning",
      "Digital portfolio development",
      "Certification exam preparation"
    ],
    "outcomes": [
      "Digital literacy certification",
      "Productivity software proficiency",
      "Online collaboration skills",
      "Cybersecurity awareness"
    ],
    "faqs": [
      {
        "q": "Do I need prior computer experience?",
        "a": "Our programmes range from absolute beginner to advanced. We assess each participant to place them in the right level."
      },
      {
        "q": "Can organizations commission custom IT training?",
        "a": "Yes — we design tailored digital skills programmes for organizational teams, aligned to specific software and workflows."
      }
    ],
    "level": "Beginner to Advanced",
    "modules": [
      "Hands-on computer labs",
      "Project-based learning",
      "Digital portfolio development",
      "Certification exam preparation"
    ],
    "iconName": "MonitorSmartphone"
  },
  {
    "slug": "ai-ml",
    "title": "AI/ML Training",
    "short": "AI fundamentals, machine learning, Generative AI, Python, data and practical projects.",
    "description": "Our AI and machine learning programmes take learners from foundational AI concepts through to practical implementation. We focus on real-world applications — not abstract theory — so participants can apply what they learn immediately.",
    "duration": "3 days to 12 weeks depending on programme level",
    "format": [
      "Hands-on coding sessions",
      "Real datasets and case studies",
      "AI tool demonstrations",
      "Practical project work"
    ],
    "outcomes": [
      "AI literacy and fluency",
      "Generative AI tool proficiency",
      "Python and data skills",
      "AI project portfolio"
    ],
    "faqs": [
      {
        "q": "Do participants need a technical background?",
        "a": "No — we offer AI programmes for non-technical professionals and leaders alongside deep technical programmes for IT and data teams."
      },
      {
        "q": "What tools and platforms do you use?",
        "a": "Python, Jupyter, scikit-learn, TensorFlow, ChatGPT and other Generative AI platforms — whatever best fits the learning objectives."
      }
    ],
    "level": "Beginner to Practitioner",
    "modules": [
      "Hands-on coding sessions",
      "Real datasets and case studies",
      "AI tool demonstrations",
      "Practical project work"
    ],
    "iconName": "Cpu"
  }
];

export const portfolio: PortfolioItem[] = [
  {
    "title": "Organizational Review & Strategic Plan",
    "clientType": "Non-governmental organization",
    "sector": "Development",
    "location": "Gandaki Province",
    "category": "Consulting",
    "description": "Institutional assessment, stakeholder consultation and a multi-year strategic plan with an implementation roadmap."
  },
  {
    "title": "Market & Feasibility Study",
    "clientType": "Private sector client",
    "sector": "Enterprise",
    "location": "Kaski",
    "category": "Research",
    "description": "Demand assessment, competitor analysis and financial feasibility modeling to support an investment decision."
  },
  {
    "title": "Institutional Website & Digital Systems",
    "clientType": "Public institution",
    "sector": "Government",
    "location": "Pokhara",
    "category": "IT & Digital",
    "description": "Design and delivery of an institutional web platform with digital information-management workflows."
  },
  {
    "title": "Capacity-Building Training Series",
    "clientType": "Development project",
    "sector": "NGO/INGO",
    "location": "Multiple districts",
    "category": "Training",
    "description": "Customized training curriculum and delivery for project staff and community facilitators across districts."
  },
  {
    "title": "Procurement Documentation Support",
    "clientType": "Government office",
    "sector": "Government",
    "location": "Kaski",
    "category": "Projects & Procurement",
    "description": "Preparation of procurement documents, cost estimates and evaluation support for a public procurement process."
  },
  {
    "title": "AI Readiness & Productivity Program",
    "clientType": "Corporate client",
    "sector": "Private",
    "location": "Pokhara",
    "category": "Training",
    "description": "Practical Generative AI and AI-productivity training designed around the organization's daily workflows."
  }
];

export const insights: InsightArticle[] = [
  {
    "slug": "generative-ai-nepal-starting-points",
    "title": "Generative AI in Nepal: practical starting points for organizations",
    "category": "AI & ML",
    "minutes": 6,
    "excerpt": "Where Generative AI creates real value for Nepali organizations today — and how to start with low-risk, high-impact use cases.",
    "image": "/images/insight-ai.png",
    "featured": true,
    "body": [
      {
        "text": "Generative AI has moved from conference keynotes to everyday tools. But for most organizations in Nepal, the question is no longer whether AI matters — it is where to start without wasting time, money or trust."
      },
      {
        "heading": "Start with the boring problems"
      },
      {
        "text": "The highest-return AI use cases are rarely glamorous. Drafting routine correspondence, summarizing long reports, translating between Nepali and English, cleaning up meeting notes — these tasks consume hours every week across every office. Automating them partially is low-risk, visible and immediate."
      },
      {
        "text": "Resist the temptation to begin with a custom AI product. Begin with workflow bottlenecks you can measure: how long a report takes, how many revisions a document needs, how much time staff spend searching for information."
      },
      {
        "heading": "Three practical starting points"
      },
      {
        "text": "First, writing assistance. Teams that use AI to draft first versions of emails, proposals and reports typically cut drafting time significantly — provided someone reviews the output. Second, knowledge retrieval. Staff spend a surprising share of the day looking for documents and answers; AI-assisted search over internal files pays back quickly. Third, training. A short, practical AI-productivity course changes how a whole team uses these tools — not just one enthusiast."
      },
      {
        "heading": "What to watch out for"
      },
      {
        "text": "Confidentiality comes first: never paste sensitive client or personal data into public AI tools. Establish a simple policy before rollout. Accuracy matters too — AI output is a draft, not a decision. And expect a learning curve; the teams that benefit most are those that practice deliberately, not those that dabble."
      },
      {
        "text": "The organizations gaining value from AI in Nepal today are not the ones with the biggest budgets. They are the ones that started small, measured results and built the habit of asking: which repetitive task can we hand over next?"
      }
    ],
    "readTime": "6 min read",
    "summary": "Where Generative AI creates real value for Nepali organizations today — and how to start with low-risk, high-impact use cases.",
    "date": "January 2026",
    "tags": [
      "AI & ML"
    ],
    "content": [
      "Generative AI has moved from conference keynotes to everyday tools. But for most organizations in Nepal, the question is no longer whether AI matters — it is where to start without wasting time, money or trust.",
      "The highest-return AI use cases are rarely glamorous. Drafting routine correspondence, summarizing long reports, translating between Nepali and English, cleaning up meeting notes — these tasks consume hours every week across every office. Automating them partially is low-risk, visible and immediate.",
      "Resist the temptation to begin with a custom AI product. Begin with workflow bottlenecks you can measure: how long a report takes, how many revisions a document needs, how much time staff spend searching for information.",
      "First, writing assistance. Teams that use AI to draft first versions of emails, proposals and reports typically cut drafting time significantly — provided someone reviews the output. Second, knowledge retrieval. Staff spend a surprising share of the day looking for documents and answers; AI-assisted search over internal files pays back quickly. Third, training. A short, practical AI-productivity course changes how a whole team uses these tools — not just one enthusiast.",
      "Confidentiality comes first: never paste sensitive client or personal data into public AI tools. Establish a simple policy before rollout. Accuracy matters too — AI output is a draft, not a decision. And expect a learning curve; the teams that benefit most are those that practice deliberately, not those that dabble.",
      "The organizations gaining value from AI in Nepal today are not the ones with the biggest budgets. They are the ones that started small, measured results and built the habit of asking: which repetitive task can we hand over next?"
    ]
  },
  {
    "slug": "skills-that-get-people-hired",
    "title": "Skills that get people hired: what vocational training must deliver",
    "category": "Vocational Skills",
    "minutes": 4,
    "excerpt": "Employment-oriented training works when it is practical, assessed and connected to real demand. Here is what that looks like.",
    "image": "/images/training.png",
    "body": [
      {
        "text": "Vocational training has a reputation problem in many parts of the world: certificates without jobs. The gap is rarely effort — it is design. Training that leads to employment shares a few non-negotiable characteristics."
      },
      {
        "heading": "Train for demand, not for catalogue"
      },
      {
        "text": "Every program should begin with a simple question: who is hiring, and for what? Labor-market scanning — talking to employers, reading job postings, reviewing industry trends — should shape the curriculum before a single session is scheduled."
      },
      {
        "heading": "Practice must dominate"
      },
      {
        "text": "Learners need to do the actual work, with the actual tools, under realistic conditions. A hospitality trainee should serve real guests; an IT trainee should ship real software. The ratio that matters is hours of practice to hours of theory — practice should win."
      },
      {
        "heading": "Assess what employers value"
      },
      {
        "text": "A certificate should certify capability, not attendance. Competency-based assessment — demonstrations, portfolios, supervised work — gives employers confidence and gives graduates something concrete to show."
      },
      {
        "text": "Finally, connect the last mile: interview preparation, employer linkages, post-placement follow-up. Training that stops at the certificate leaves the hardest step to the learner. Programs that walk with them into the job change lives."
      }
    ],
    "readTime": "4 min read",
    "summary": "Employment-oriented training works when it is practical, assessed and connected to real demand. Here is what that looks like.",
    "date": "January 2026",
    "tags": [
      "Vocational Skills"
    ],
    "content": [
      "Vocational training has a reputation problem in many parts of the world: certificates without jobs. The gap is rarely effort — it is design. Training that leads to employment shares a few non-negotiable characteristics.",
      "Every program should begin with a simple question: who is hiring, and for what? Labor-market scanning — talking to employers, reading job postings, reviewing industry trends — should shape the curriculum before a single session is scheduled.",
      "Learners need to do the actual work, with the actual tools, under realistic conditions. A hospitality trainee should serve real guests; an IT trainee should ship real software. The ratio that matters is hours of practice to hours of theory — practice should win.",
      "A certificate should certify capability, not attendance. Competency-based assessment — demonstrations, portfolios, supervised work — gives employers confidence and gives graduates something concrete to show.",
      "Finally, connect the last mile: interview preparation, employer linkages, post-placement follow-up. Training that stops at the certificate leaves the hardest step to the learner. Programs that walk with them into the job change lives."
    ]
  },
  {
    "slug": "digital-transformation-start-with-workflow",
    "title": "Digital transformation for institutions: start with the workflow",
    "category": "IT & Digital",
    "minutes": 5,
    "excerpt": "Technology projects succeed when they begin with how people actually work — not with the software itself.",
    "image": "/images/story-research.png",
    "body": [
      {
        "text": "Most failed digital projects share one origin story: someone chose the software first. A system was procured, and then the institution tried to bend its work to fit the tool. It should be the other way around."
      },
      {
        "heading": "Map the work before buying the tool"
      },
      {
        "text": "Before any procurement, document how information actually flows: where a request enters, who touches it, where delays hide, where paper persists. This workflow mapping costs little and prevents the most expensive mistake — automating a broken process."
      },
      {
        "heading": "Small pilots beat big launches"
      },
      {
        "text": "Institutional change succeeds incrementally. Pilot the new system with one unit, one process, one month of parallel running. Let real users break it, adjust, then expand. A transformation that cannot survive a pilot was never going to survive the institution."
      },
      {
        "heading": "People are the system"
      },
      {
        "text": "Training is not an appendix to a technology project — it is the project. Budget for it like infrastructure. The most elegant system fails if the person who processes requests every day cannot use it confidently."
      },
      {
        "text": "Digital transformation is less about technology than about decisions: which processes to fix, in what order, with whom. Institutions that begin with the workflow end with systems people actually use."
      }
    ],
    "readTime": "5 min read",
    "summary": "Technology projects succeed when they begin with how people actually work — not with the software itself.",
    "date": "January 2026",
    "tags": [
      "IT & Digital"
    ],
    "content": [
      "Most failed digital projects share one origin story: someone chose the software first. A system was procured, and then the institution tried to bend its work to fit the tool. It should be the other way around.",
      "Before any procurement, document how information actually flows: where a request enters, who touches it, where delays hide, where paper persists. This workflow mapping costs little and prevents the most expensive mistake — automating a broken process.",
      "Institutional change succeeds incrementally. Pilot the new system with one unit, one process, one month of parallel running. Let real users break it, adjust, then expand. A transformation that cannot survive a pilot was never going to survive the institution.",
      "Training is not an appendix to a technology project — it is the project. Budget for it like infrastructure. The most elegant system fails if the person who processes requests every day cannot use it confidently.",
      "Digital transformation is less about technology than about decisions: which processes to fix, in what order, with whom. Institutions that begin with the workflow end with systems people actually use."
    ]
  },
  {
    "slug": "evidence-based-research-de-risks-decisions",
    "title": "How evidence-based research de-risks project decisions",
    "category": "Research",
    "minutes": 5,
    "excerpt": "Feasibility studies and assessments are not paperwork — they are how organizations avoid expensive mistakes.",
    "image": "/images/hero.png",
    "body": [
      {
        "text": "Every major project decision — build or not build, expand or wait, fund or decline — rests on assumptions. Research is how you test those assumptions before they cost money."
      },
      {
        "heading": "The expensive questions are cheap to ask"
      },
      {
        "text": "Is there real demand for this service? Will the market bear this price? Is the site suitable? Each of these questions can be investigated for a fraction of one percent of project cost. Skipping the investigation does not make the risk disappear — it converts a known cost into an unknown one."
      },
      {
        "heading": "What good research looks like"
      },
      {
        "text": "Solid feasibility work combines methods: field visits, stakeholder interviews, secondary data analysis, and where relevant, surveys. Triangulation — multiple sources pointing the same direction — is what separates evidence from opinion."
      },
      {
        "text": "The best research also says what should not be built. A study that only justifies the project was advocacy, not analysis. Decision-makers deserve the uncomfortable finding early, while options are still open."
      },
      {
        "text": "Research is not paperwork. It is the cheapest insurance an organization can buy on its next major decision."
      }
    ],
    "readTime": "5 min read",
    "summary": "Feasibility studies and assessments are not paperwork — they are how organizations avoid expensive mistakes.",
    "date": "January 2026",
    "tags": [
      "Research"
    ],
    "content": [
      "Every major project decision — build or not build, expand or wait, fund or decline — rests on assumptions. Research is how you test those assumptions before they cost money.",
      "Is there real demand for this service? Will the market bear this price? Is the site suitable? Each of these questions can be investigated for a fraction of one percent of project cost. Skipping the investigation does not make the risk disappear — it converts a known cost into an unknown one.",
      "Solid feasibility work combines methods: field visits, stakeholder interviews, secondary data analysis, and where relevant, surveys. Triangulation — multiple sources pointing the same direction — is what separates evidence from opinion.",
      "The best research also says what should not be built. A study that only justifies the project was advocacy, not analysis. Decision-makers deserve the uncomfortable finding early, while options are still open.",
      "Research is not paperwork. It is the cheapest insurance an organization can buy on its next major decision."
    ]
  },
  {
    "slug": "ai-productivity-practical-toolkit",
    "title": "AI productivity for professionals: a practical toolkit",
    "category": "AI & ML",
    "minutes": 4,
    "excerpt": "A grounded look at the AI tools and habits that save working hours every week — no hype required.",
    "image": "/images/ai-training.png",
    "body": [
      {
        "text": "You do not need to be a technologist to benefit from AI. You need a handful of tools, a few habits, and the discipline to treat AI output as a first draft."
      },
      {
        "heading": "The core toolkit"
      },
      {
        "text": "A general-purpose assistant for drafting, summarizing and brainstorming. A meeting tool that transcribes and extracts action items. A writing assistant built into your documents. That trio covers most knowledge-work gains."
      },
      {
        "heading": "Habits that compound"
      },
      {
        "text": "Draft with AI, edit yourself — never send unreviewed. Feed long documents to AI for a summary before deciding what to read fully. Keep a personal prompt library for tasks you repeat: weekly reports, standard emails, meeting agendas."
      },
      {
        "heading": "The honest limits"
      },
      {
        "text": "AI is confident when wrong, so verify facts, figures and names. It does not know your organizational context unless you provide it. And anything confidential stays out of public tools — a rule worth repeating."
      },
      {
        "text": "Professionals who save five hours a week with AI are not geniuses. They simply started, kept the toolkit small, and reviewed what came out."
      }
    ],
    "readTime": "4 min read",
    "summary": "A grounded look at the AI tools and habits that save working hours every week — no hype required.",
    "date": "January 2026",
    "tags": [
      "AI & ML"
    ],
    "content": [
      "You do not need to be a technologist to benefit from AI. You need a handful of tools, a few habits, and the discipline to treat AI output as a first draft.",
      "A general-purpose assistant for drafting, summarizing and brainstorming. A meeting tool that transcribes and extracts action items. A writing assistant built into your documents. That trio covers most knowledge-work gains.",
      "Draft with AI, edit yourself — never send unreviewed. Feed long documents to AI for a summary before deciding what to read fully. Keep a personal prompt library for tasks you repeat: weekly reports, standard emails, meeting agendas.",
      "AI is confident when wrong, so verify facts, figures and names. It does not know your organizational context unless you provide it. And anything confidential stays out of public tools — a rule worth repeating.",
      "Professionals who save five hours a week with AI are not geniuses. They simply started, kept the toolkit small, and reviewed what came out."
    ]
  },
  {
    "slug": "from-insight-to-impact",
    "title": "From insight to impact: how multidisciplinary consulting works",
    "category": "Management",
    "minutes": 3,
    "excerpt": "Research, consulting, technology and training are stronger together. Here is the model behind Vision Core.",
    "image": "/images/story-research.png",
    "body": [
      {
        "text": "Most consulting firms sell one lens: strategy, or research, or technology, or training. Real problems refuse to stay inside those borders. A strategy fails because staff were never trained; a system fails because the process was never redesigned."
      },
      {
        "heading": "Why disciplines belong together"
      },
      {
        "text": "Research provides the evidence. Consulting shapes the decision. Technology implements it. Training makes it stick. Remove any one and the chain breaks — which is why single-discipline engagements so often produce reports that sit on shelves."
      },
      {
        "heading": "What it looks like in practice"
      },
      {
        "text": "Consider an institution modernizing its services. The research team maps demand and stakeholder needs. Consultants redesign the workflow. The technology team builds the platform. Trainers prepare staff to run it. One engagement, four disciplines, one outcome."
      },
      {
        "text": "Insight is only the beginning. Impact is the point — and impact needs every link in the chain."
      }
    ],
    "readTime": "3 min read",
    "summary": "Research, consulting, technology and training are stronger together. Here is the model behind Vision Core.",
    "date": "January 2026",
    "tags": [
      "Management"
    ],
    "content": [
      "Most consulting firms sell one lens: strategy, or research, or technology, or training. Real problems refuse to stay inside those borders. A strategy fails because staff were never trained; a system fails because the process was never redesigned.",
      "Research provides the evidence. Consulting shapes the decision. Technology implements it. Training makes it stick. Remove any one and the chain breaks — which is why single-discipline engagements so often produce reports that sit on shelves.",
      "Consider an institution modernizing its services. The research team maps demand and stakeholder needs. Consultants redesign the workflow. The technology team builds the platform. Trainers prepare staff to run it. One engagement, four disciplines, one outcome.",
      "Insight is only the beginning. Impact is the point — and impact needs every link in the chain."
    ]
  }
];

export const team: TeamMember[] = [
  {
    "name": "Dr. Rajesh Gurung",
    "role": "Founder & Principal Consultant",
    "focus": "Management & Institutional Consulting",
    "bio": "Over 15 years of experience leading organizational development, strategic planning and public-sector reform programs across Nepal.",
    "leadership": true,
    "email": "rajesh@visioncore.com.np"
  },
  {
    "name": "Er. Anita Sharma",
    "role": "Director, Technology",
    "focus": "IT & Digital Solutions",
    "bio": "Software engineer and technology strategist leading digital transformation, web platforms and emerging-tech advisory engagements.",
    "leadership": true,
    "email": "anita@visioncore.com.np"
  },
  {
    "name": "Mr. Bikash Thapa",
    "role": "Head of Research",
    "focus": "Research & Studies",
    "bio": "Economist and researcher specializing in feasibility studies, socio-economic assessments and sector analysis for development partners.",
    "leadership": true,
    "email": "bikash@visioncore.com.np"
  },
  {
    "name": "Ms. Sunita Karki",
    "role": "Lead, Training & Capacity Development",
    "focus": "Capacity Development",
    "bio": "Learning designer and facilitator delivering institutional training, professional development and workshop programs nationwide.",
    "leadership": true,
    "email": "sunita@visioncore.com.np"
  },
  {
    "name": "Mr. Deepak Adhikari",
    "role": "Senior Consultant",
    "focus": "Project & Procurement",
    "bio": "Public procurement and project management specialist supporting documentation, cost estimation and implementation support.",
    "leadership": false,
    "email": "deepak@visioncore.com.np"
  },
  {
    "name": "Ms. Priya Rai",
    "role": "AI & Data Specialist",
    "focus": "AI & Emerging Technology",
    "bio": "Machine-learning practitioner building applied AI, data analytics and generative-AI training programs for organizations.",
    "leadership": false,
    "email": "priya@visioncore.com.np"
  },
  {
    "name": "Mr. Kiran Poudel",
    "role": "Vocational Training Coordinator",
    "focus": "Vocational & Skills Development",
    "bio": "Coordinates employment-oriented vocational programs, connecting practical skills training with labor-market outcomes.",
    "leadership": false,
    "email": "kiran@visioncore.com.np"
  },
  {
    "name": "Ms. Sabina Bhattarai",
    "role": "Research Analyst",
    "focus": "Surveys & Assessments",
    "bio": "Supports field research, surveys and data analysis across consulting and research assignments.",
    "leadership": false,
    "email": "sabina@visioncore.com.np"
  }
];

export const careers: CareerItem[] = [
  {
    "title": "Consultant — Management & Institutional Consulting",
    "location": "Pokhara, Nepal",
    "type": "Full-time",
    "description": "We are looking for a consultant with 3+ years of experience in organizational development, strategic planning or public-sector consulting.",
    "accent": "bg-azure-100 text-azure-700"
  },
  {
    "title": "Research Analyst",
    "location": "Pokhara, Nepal",
    "type": "Full-time",
    "description": "A research analyst to support feasibility studies, market assessments and socio-economic research across sectors.",
    "accent": "bg-azure-100 text-azure-700"
  },
  {
    "title": "IT & Digital Solutions Specialist",
    "location": "Pokhara, Nepal",
    "type": "Full-time",
    "description": "A technology professional with skills in software development, web platforms and digital transformation advisory.",
    "accent": "bg-azure-100 text-azure-700"
  }
];

export const about: AboutContent = {
  "hero": {
    "eyebrow": "About",
    "title": "Built on expertise, driven by impact",
    "description": "Vision Core Consulting delivers consulting, research, technology and skills-development solutions."
  },
  "whoWeAre": {
    "eyebrow": "Who we are",
    "title": "A multidisciplinary team working across Nepal",
    "description": "Founded in Pokhara, Vision Core brings together professionals with deep experience in consulting, research, IT and education.",
    "points": [
      "Domain-experienced consultants and researchers",
      "IT and digital solutions specialists",
      "Training designers and facilitators",
      "Cross-sector project experience across Nepal"
    ]
  },
  "stats": [
    {
      "target": 7,
      "suffix": "+",
      "label": "Years operating across Nepal"
    },
    {
      "target": 50,
      "suffix": "+",
      "label": "Assignments"
    },
    {
      "target": 6,
      "suffix": "",
      "label": "Services"
    },
    {
      "target": 4,
      "suffix": "",
      "label": "Provinces"
    },
    {
      "target": 100,
      "suffix": "+",
      "label": "Clients"
    }
  ],
  "process": [
    {
      "num": "01",
      "title": "Understand",
      "text": "We listen, assess requirements and understand the context before proposing anything."
    },
    {
      "num": "02",
      "title": "Analyze",
      "text": "We research, identify challenges and develop evidence-based insights."
    },
    {
      "num": "03",
      "title": "Design",
      "text": "We develop practical strategies, solutions and implementation plans."
    },
    {
      "num": "04",
      "title": "Deliver",
      "text": "We work with our clients to implement, monitor and improve outcomes."
    }
  ],
  "values": [
    {
      "title": "Integrity",
      "text": "We are honest and transparent with clients, partners and learners — especially when the truth is inconvenient."
    },
    {
      "title": "Professionalism",
      "text": "We hold every assignment, large or small, to documented standards of quality and delivery."
    },
    {
      "title": "Innovation",
      "text": "We adopt new methods and technologies early, and turn them into practical tools for our clients."
    },
    {
      "title": "Inclusiveness",
      "text": "We design programs and solutions that work for diverse organizations, communities and individuals."
    },
    {
      "title": "Accountability",
      "text": "We commit to measurable outcomes and take responsibility for the results of our work."
    },
    {
      "title": "Impact",
      "text": "We measure success by what actually changes for the organizations and people we serve."
    }
  ]
};

/** Lookup Helpers */
export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return services.find(s => s.slug === slug);
}

export function getTrainingBySlug(slug: string): TrainingProgram | undefined {
  return trainingPrograms.find(t => t.slug === slug);
}

export function getInsightBySlug(slug: string): InsightArticle | undefined {
  return insights.find(i => i.slug === slug);
}

export default {
  siteInfo,
  navigation,
  services,
  trainingPrograms,
  portfolio,
  insights,
  team,
  careers,
  about,
  getServiceBySlug,
  getTrainingBySlug,
  getInsightBySlug,
};
