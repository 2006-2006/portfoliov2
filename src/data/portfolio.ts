export type ColorTheme = {
  id: string
  label: string
  c1: string
  c2: string
  c3: string
  ink: string
  page: string
  glow1: string
  glow2: string
}

export const THEMES: ColorTheme[] = [
  {
    id: "aurora",
    label: "Aurora",
    c1: "#22d3ee",
    c2: "#a855f7",
    c3: "#f43f8e",
    ink: "#05060f",
    page: "#0c0f24",
    glow1: "rgba(34, 211, 238, 0.22)",
    glow2: "rgba(168, 85, 247, 0.24)",
  },
]

export type PipelineStage = {
  id: string
  step: string
  title: string
  subtitle: string
  accent: string
  tools: string[]
}

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: "ingest",
    step: "01",
    title: "Data & API Ingestion",
    subtitle: "Automated connectors, webhooks & REST streams",
    accent: "#22d3ee",
    tools: ["Airbyte", "REST APIs", "Python", "n8n"],
  },
  {
    id: "store",
    step: "02",
    title: "Schema & Orchestration",
    subtitle: "Relational modeling, validation & scheduled DAGs",
    accent: "#38bdf8",
    tools: ["PostgreSQL", "Supabase", "Apache Airflow", "SQL"],
  },
  {
    id: "reason",
    step: "03",
    title: "ML & GenAI Reasoning",
    subtitle: "Multi-agent workflows, forecasting & anomaly detection",
    accent: "#a855f7",
    tools: ["LangChain", "TensorFlow", "scikit-learn", "Gemini"],
  },
  {
    id: "ship",
    step: "04",
    title: "Apps & Telemetry BI",
    subtitle: "Interactive dashboards, live UIs & KPI monitoring",
    accent: "#f43f8e",
    tools: ["React (Vite)", "Node.js", "Apache Superset", "Power BI"],
  },
]

export type SkillCategory = {
  id: string
  label: string
  accent: string
  count: number
  proficiency: number
  bars: number[]
  skills: string[]
}

export type ProjectCategory = "All" | "Machine Learning" | "Data Analysis" | "Web App"

export type ProjectItem = {
  id: string
  title: string
  categories: Exclude<ProjectCategory, "All">[]
  accent: string
  metric: string
  summary: string
  features: string[]
  stack: string[]
  architecture: { step: string; label: string; detail: string }[]
  codeUrl?: string
  demoUrl?: string
}

export type JourneyItem = {
  id: string
  kind: "Experience" | "Education"
  badge: string
  title: string
  org: string
  location: string
  period: string
  accent: string
  summary: string
  highlights: string[]
  tags: string[]
}

export const PROFILE = {
  monogram: "YV",
  name: "Yogeshwaran V",
  shortName: "Yogesh",
  headline: "HI, I'M YOGESH",
  role: "AI & Data Science Student",
  status: "Final Year · B.Tech AI & DS",
  college: "RMKCET, Chennai",
  location: "Chennai, Tamil Nadu, India",
  timeZone: "Asia/Kolkata",
  email: "yogeshwaranv0007@gmail.com",
  github: "https://github.com/2006-2006",
  linkedin: "https://linkedin.com/in/yogeshwaran-v-362802274",
  resumeUrl: "https://drive.google.com/file/d/1D1eb0zj6Y1xDHkXJBwXpMRf0V6CIaMk8/view?usp=drive_link",
  certificationsUrl: "https://drive.google.com/drive/folders/1fL0WCmSf1wrxXHJOhSoA232HMKktMUOL",
  bio: "I'm an AI & Data Science undergraduate focused on AI Engineering, Generative AI, automation, and backend integrations. I have hands-on experience building AI-powered applications, RESTful APIs, automated data pipelines, and data-driven systems.",
  learning: "Advanced Machine Learning Algorithms, Deep Neural Networks, and Computer Vision",
  certifications: [
    "Power BI Data Analyst",
    "Fabric Analytics Engineer",
    "Fabric Data Engineer",
    "SQL AI Development",
  ],
  focusAreas: [
    {
      id: "ml",
      title: "Machine Learning & AI",
      note: "Developing models & workflows that learn from data and make intelligent decisions.",
      color: "#a855f7",
    },
    {
      id: "data",
      title: "Data Analysis & Visualization",
      note: "Extracting insights from complex datasets and building interactive BI dashboards.",
      color: "#22d3ee",
    },
    {
      id: "dl",
      title: "Deep Learning",
      note: "Building neural networks for computer vision, natural language processing, and inference.",
      color: "#f43f8e",
    },
  ],
  stats: [
    { id: "projects", value: "6", label: "Projects Built", sub: "AI · ML · Data Systems", accent: "#22d3ee" },
    { id: "skills", value: "44+", label: "Tools & Technologies", sub: "Across 7 domains", accent: "#a855f7" },
    { id: "dsa", value: "1,100+", label: "DSA Problems Solved", sub: "Algorithms & System Design", accent: "#34d399" },
    { id: "certs", value: "7", label: "Global Certifications", sub: "Including Microsoft ×4", accent: "#fb923c" },
  ],
} as const

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "genai",
    label: "AI & GenAI",
    accent: "#a855f7",
    count: 8,
    proficiency: 88,
    bars: [7, 8, 8, 9, 8, 8, 9, 8],
    skills: ["Generative AI", "LLM Applications", "AI Agents", "LangChain", "Prompt Engineering", "ChatGPT", "Claude", "Gemini"],
  },
  {
    id: "data-eng",
    label: "Data Eng",
    accent: "#22d3ee",
    count: 9,
    proficiency: 86,
    bars: [8, 7, 8, 7, 9, 8, 8, 7, 8],
    skills: ["Data Pipelines", "Data Integration", "Data Transformation", "Data Validation", "Power BI", "Apache Superset", "Pandas", "NumPy", "DAX"],
  },
  {
    id: "automation",
    label: "Automation",
    accent: "#34d399",
    count: 7,
    proficiency: 84,
    bars: [7, 6, 6, 8, 8, 9, 8],
    skills: ["n8n", "Make", "Zapier", "Airflow", "Airbyte", "ETL Automation", "API Automation"],
  },
  {
    id: "backend",
    label: "Backend",
    accent: "#38bdf8",
    count: 5,
    proficiency: 85,
    bars: [8, 7, 9, 8, 8],
    skills: ["Node.js", "Express.js", "REST APIs", "Backend Integration", "Supabase"],
  },
  {
    id: "databases",
    label: "Databases",
    accent: "#fb923c",
    count: 5,
    proficiency: 84,
    bars: [8, 8, 7, 8, 7],
    skills: ["PostgreSQL", "Supabase", "Database Design", "Schema Design", "ER Modeling"],
  },
  {
    id: "programming",
    label: "Programming",
    accent: "#f43f8e",
    count: 4,
    proficiency: 88,
    bars: [9, 8, 9, 7],
    skills: ["Python", "JavaScript", "SQL", "Java"],
  },
  {
    id: "analytics",
    label: "Analytics & BI",
    accent: "#c084fc",
    count: 6,
    proficiency: 85,
    bars: [9, 8, 8, 7, 8, 9],
    skills: ["Power BI", "Apache Superset", "Pandas", "NumPy", "DAX", "Data Visualization"],
  },
]

export const ECOSYSTEM_CATEGORIES: SkillCategory[] = [
  ...SKILL_CATEGORIES,
  {
    id: "credentials",
    label: "Certs & Core CS",
    accent: "#facc15",
    count: 6,
    proficiency: 90,
    bars: [9, 9, 8, 9, 9, 9],
    skills: ["DSA (1,100+)", "System Design", "Power BI Analyst", "Fabric Analytics", "Fabric Data Eng", "SQL AI Dev"],
  },
]

export const PROJECTS: ProjectItem[] = [
  {
    id: "cognify",
    title: "Cognify",
    categories: ["Machine Learning"],
    accent: "#a855f7",
    metric: "Multi-Agent XAI",
    summary: "Autonomous multi-agent workflow system combining predictive modeling, anomaly detection, and explainable AI for complex data analysis.",
    features: [
      "Autonomous multi-agent workflow orchestration",
      "Real-time data ingestion and cleaning",
      "Predictive modeling & Isolation Forest anomaly detection",
    ],
    stack: ["Python", "Node.js", "Random Forest", "Isolation Forest", "Explainable AI"],
    architecture: [
      { step: "01", label: "Stream Ingest", detail: "Real-time cleaning & schema validation" },
      { step: "02", label: "Agent Router", detail: "Autonomous multi-agent task dispatch" },
      { step: "03", label: "ML & Anomaly", detail: "Random Forest + Isolation Forest" },
      { step: "04", label: "Explainable AI", detail: "Feature attribution & insight output" },
    ],
    codeUrl: "https://github.com/2006-2006/cognify",
  },
  {
    id: "cashly",
    title: "Cashly",
    categories: ["Web App", "Data Analysis"],
    accent: "#22d3ee",
    metric: "Live Production",
    summary: "AI-powered financial intelligence platform for cash-flow forecasting, financial health monitoring, and automated insights using Node.js, Express, and LangChain.",
    features: [
      "AI-powered cash-flow forecasting & health monitoring",
      "LangChain/LLM workflows for natural-language insights",
      "Statistical forecasting & threshold-based anomaly detection",
    ],
    stack: ["React (Vite)", "Node.js", "Express", "Supabase", "LangChain"],
    architecture: [
      { step: "01", label: "React Client", detail: "Interactive financial & KPI UI" },
      { step: "02", label: "Express APIs", detail: "RESTful transaction & auth pipelines" },
      { step: "03", label: "Supabase DB", detail: "Structured ledger & time-series store" },
      { step: "04", label: "LangChain AI", detail: "Cash-flow forecast & anomaly alerts" },
    ],
    codeUrl: "https://github.com/2006-2006/Cashly",
    demoUrl: "https://cashlyai.vercel.app/",
  },
  {
    id: "peer-learning",
    title: "AI Peer Learning Platform",
    categories: ["Machine Learning"],
    accent: "#f43f8e",
    metric: "ML Clustering",
    summary: "AI-powered student grouping platform that forms skill-balanced teams and provides mentor-mentee matching using clustering algorithms.",
    features: [
      "Knowledge-based student grouping",
      "AI-powered peer & study partner recommendations",
      "Skill-balanced mentor-mentee team formation",
    ],
    stack: ["Python", "scikit-learn", "React", "AI Recommender", "Data Visualization"],
    architecture: [
      { step: "01", label: "Skill Profile", detail: "Vectorize learner strengths & topics" },
      { step: "02", label: "ML Clustering", detail: "scikit-learn balanced group solver" },
      { step: "03", label: "Mentor Match", detail: "Similarity & recommender scoring" },
      { step: "04", label: "Cohort UI", detail: "Visual team & progress dashboard" },
    ],
    codeUrl: "https://github.com/2006-2006/spiritacademy",
  },
  {
    id: "medical-chatbot",
    title: "Medical Chatbot Assistant",
    categories: ["Machine Learning"],
    accent: "#34d399",
    metric: "NLP + TensorFlow",
    summary: "Intelligent healthcare chatbot providing medical information, symptom analysis, and preliminary health guidance using NLP and machine learning.",
    features: [
      "Natural Language Processing for symptom analysis",
      "Machine Learning models for diagnosis prediction",
      "Interactive chat interface with real-time responses",
    ],
    stack: ["Python", "TensorFlow", "NLTK", "Flask"],
    architecture: [
      { step: "01", label: "Query Input", detail: "User symptom text capture" },
      { step: "02", label: "NLTK Pipeline", detail: "Tokenize, lemmatize & intent extract" },
      { step: "03", label: "TensorFlow Net", detail: "Condition & response classification" },
      { step: "04", label: "Flask Stream", detail: "Low-latency interactive guidance" },
    ],
    codeUrl: "https://github.com/2006-2006/Medical_Chatbot",
  },
  {
    id: "financial-viz",
    title: "Financial Data Visualization Dashboard",
    categories: ["Data Analysis"],
    accent: "#38bdf8",
    metric: "Real-Time Stock Viz",
    summary: "Interactive dashboard for visualizing and analyzing stock market data with predictive indicators and real-time updates.",
    features: [
      "Real-time stock market data visualization",
      "Interactive Plotly & Dash analytical charts",
      "Predictive indicators & trend analysis",
    ],
    stack: ["Python", "Plotly", "Dash", "Pandas", "NumPy"],
    architecture: [
      { step: "01", label: "Market Feed", detail: "Live & historical OHLC series" },
      { step: "02", label: "NumPy / Pandas", detail: "Rolling averages & volatility math" },
      { step: "03", label: "Trend Signals", detail: "Predictive momentum indicators" },
      { step: "04", label: "Plotly Dash", detail: "Interactive multi-chart web canvas" },
    ],
    codeUrl: "https://github.com/2006-2006/Financial-Data-Visualization-Dashboard-in-Python-",
  },
  {
    id: "powerbi-sales",
    title: "Power BI Sales & Business Performance",
    categories: ["Data Analysis"],
    accent: "#fb923c",
    metric: "DAX + Drill-Through",
    summary: "Interactive BI dashboard analyzing sales, profitability, customer behavior, and operational KPIs using SQL, Power Query, and DAX measures.",
    features: [
      "Data cleaning, ETL, and relational modeling",
      "DAX measures, calculated columns & drill-through reports",
      "Customer segmentation & category performance KPIs",
    ],
    stack: ["Power BI", "SQL", "Power Query", "DAX", "Excel"],
    architecture: [
      { step: "01", label: "SQL & Excel", detail: "Extract raw sales & customer logs" },
      { step: "02", label: "Power Query", detail: "Clean, normalize & ETL transforms" },
      { step: "03", label: "DAX Engine", detail: "Calculated KPIs & cohort measures" },
      { step: "04", label: "BI Reports", detail: "Drill-through executive visuals" },
    ],
  },
]

export const JOURNEY: JourneyItem[] = [
  {
    id: "sify",
    kind: "Experience",
    badge: "Completed Successfully",
    title: "Data Engineering & Analytics Intern",
    org: "Sify Technologies",
    location: "Chennai, Tamil Nadu",
    period: "June – July 2026 · 1 Month",
    accent: "#22d3ee",
    summary: "Led data engineering and analytics initiatives: production-grade ETL pipelines, SQL telemetry optimization, relational data models, and Apache Superset dashboards for AI Gateway monitoring.",
    highlights: [
      "Automated 80% of ETL pipelines with Python, Airflow & Airbyte (~10 hrs/week saved)",
      "Optimized SQL telemetry queries, reducing runtime by 45% across 12 daily & weekly reports",
      "Architected relational schemas supporting 8+ analytics workloads",
      "Built 5 Apache Superset dashboards monitoring API traffic, latency, and RBAC metrics",
    ],
    tags: ["Python", "Apache Airflow", "Airbyte", "SQL", "Apache Superset", "Data Modeling"],
  },
  {
    id: "rmkcet",
    kind: "Education",
    badge: "Final Year",
    title: "B.Tech in Artificial Intelligence & Data Science",
    org: "RMKCET (R.M.K. College of Engineering and Technology)",
    location: "Chennai, Tamil Nadu",
    period: "2023 – 2027",
    accent: "#a855f7",
    summary: "Comprehensive AI & Data Science undergraduate program combining theoretical foundations with applied ML, Computer Vision, NLP, and software engineering.",
    highlights: [
      "Consistent academic performance with 1,100+ coding problems solved",
      "Built projects across Generative AI, Computer Vision, and NLP",
      "Active participant in hackathons, coding competitions, and AI/ML workshops",
    ],
    tags: ["Python", "Machine Learning", "Deep Learning", "Computer Vision", "NLP"],
  },
  {
    id: "school",
    kind: "Education",
    badge: "Completed with Excellence",
    title: "Higher Secondary Education (12th)",
    org: "Sethu Bhaskara Matric.Hr.Sec.School",
    location: "Tamil Nadu",
    period: "2020 – 2022",
    accent: "#34d399",
    summary: "Completed higher secondary education with strong foundations in Computer Science, Physics, and Mathematics.",
    highlights: [
      "Achieved 98% marks in Computer Science",
      "Scored 95% marks in Physics",
      "Active in science exhibitions and inter-school competitions",
    ],
    tags: ["Computer Science (98%)", "Physics (95%)", "Mathematics"],
  },
]
