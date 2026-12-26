/**
 * Central Content Store & Feature Flags
 * NOTE: Replace placeholder profile, domain, experience, and project details with real data.
 */

export const CONTENT = {
  seo: {
    title: "Alex Carter | Lead Software Engineer & Systems Architect",
    description: "Portfolio of Alex Carter, Lead Software Engineer & Systems Architect specializing in Python, JavaScript, Frappe/ERPNext, and scalable backend infrastructure.",
    canonicalUrl: "https://alexcarter.dev/"
  },

  profile: {
    name: "Alex Carter",
    title: "Lead Software Engineer & Systems Architect",
    roleTag: "Lead Software Engineer & Systems Architect",
    location: "San Francisco, CA / Remote",
    availability: "Available for Staff / Lead Roles",
    email: "alex.carter.dev@example.com",
    github: "https://github.com",
    linkedin: "https://linkedin.com",
    resumeUrl: "assets/resume.pdf",
    photo: "assets/images/profile.jpg"
  },

  hero: {
    greetingLeft: "Hey,",
    greetingRight: "there",
    kicker: "I AM",
    photo: "assets/images/hero-placeholder.svg",
    valueProp: "I design and ship scalable ERP, backend, and cloud infrastructure.",
    projectsCtaText: "View Projects",
    contactCtaText: "Contact Me",
    resumeCtaText: "Resume"
  },

  sections: {
    about: { label: "About", title: "Background & Focus" },
    experience: { label: "Experience", title: "Work History" },
    projects: { label: "Projects", title: "Selected Systems" },
    skills: { label: "Skills", title: "Technical Stack" },
    contact: { label: "Contact", title: "Get in Touch" }
  },

  about: {
    paragraphs: [
      "Over the past 8+ years, I have built and deployed production systems across ERP platforms, distributed databases, and cloud infrastructure that stay predictable under heavy transactional load.",
      "I specialize in Frappe/ERPNext customization, Python/Go backends, and automated Kubernetes orchestration, focusing on clean abstractions, observability, and long-term maintainability."
    ],
    chips: ["Python", "Frappe", "ERPNext", "JavaScript"]
  },

  experience: [
    {
      visible: true,
      period: "2023 — Present",
      role: "Lead Systems Architect",
      company: "Apex Tech",
      location: "San Francisco, CA",
      bullets: [
        "Architected high-throughput Frappe/ERPNext sync engine, cutting MariaDB lock contention by 85% and saving $120k/yr in infrastructure costs.",
        "Built multi-cluster Kubernetes deployment pipelines on AWS EKS, reducing engineering release cycle time by 70%.",
        "Designed real-time event streaming middleware connecting 100+ retail branches with centralized accounting.",
        "Mentored a cross-functional engineering team of 12 engineers across backend, frontend, and DevOps."
      ],
      skills: ["Frappe / ERPNext", "Python", "MariaDB", "AWS EKS", "Redis", "Docker"]
    },
    {
      visible: true,
      period: "2021 — 2023",
      role: "Senior Software Engineer",
      company: "CloudScale Systems",
      location: "Austin, TX (Remote)",
      bullets: [
        "Designed and deployed distributed Go microservices handling 50,000 requests/minute with sub-10ms p99 latency.",
        "Migrated legacy monolithic backend services to containerized Docker workflows managed by Helm and ArgoCD.",
        "Engineered automated database partitioning and caching strategies with Redis, decreasing average query times by 60%."
      ],
      skills: ["Go (Golang)", "Kubernetes", "PostgreSQL", "Redis", "gRPC", "ArgoCD"]
    },
    {
      visible: true,
      period: "2018 — 2021",
      role: "Backend & Systems Developer",
      company: "DevCore Solutions",
      location: "Denver, CO",
      bullets: [
        "Developed custom Python/Django REST APIs integrating external payment gateways and third-party logistics APIs.",
        "Reduced API response latency from 320ms to 45ms by eliminating N+1 query patterns and offloading heavy tasks to Celery.",
        "Implemented automated CI/CD pipelines, unit/integration test suites, and Sentry error tracking."
      ],
      skills: ["Python", "Django / DRF", "Celery", "PostgreSQL", "Docker", "CI/CD"]
    }
  ],

  projects: [
    {
      id: "nexis-erp",
      visible: true,
      title: "Nexis ERP Custom Integration",
      category: "ERP / Frappe",
      summary: "High-throughput API sync engine for ERPNext that optimizes MariaDB query execution and reduces sync time by 85% for large-scale retail systems.",
      role: "Lead Systems Architect",
      outcome: "Cut sync time from 45s to 1.8s; saved $120k/year in cloud hosting",
      thumbnail: "assets/images/nexis_erp_thumbnail.png",
      github: "https://github.com",
      tags: ["Frappe Framework", "ERPNext", "Python", "MariaDB", "Redis", "Docker"],
      caseStudy: {
        problem: "Over 100 retail outlets were syncing inventory to a centralized ERPNext instance. MariaDB lock contention and unindexed ORM lookups caused 45-second sync delays, request timeouts, and duplicate transactions.",
        solution: "Bypassed standard ORM loops for bulk writes using a custom PyPika query builder pipeline combined with Redis Queue (RQ) background workers and optimistic inventory locking.",
        architecture: "Vite/Tailwind frontend -> Frappe v15 Whitelisted API -> PyPika Bulk Query Builder -> MariaDB with Redis Cache -> Docker on AWS ECS.",
        results: [
          "Sync latency reduced by 85% (from 45s to 1.8s)",
          "MariaDB CPU utilization decreased from 94% to 22% under peak load",
          "Zero duplicate synchronization records over 12 months in production"
        ]
      }
    },
    {
      id: "aether-db",
      visible: true,
      title: "AetherDB: Distributed Key-Value Store",
      category: "Distributed Systems",
      summary: "Lightweight, highly available distributed key-value store utilizing the Raft consensus protocol for guaranteed state consistency across distributed clusters.",
      role: "Creator & Core Maintainer",
      outcome: "50,000 writes/sec with zero split-brain partition failures",
      thumbnail: "assets/images/aether_db_thumbnail.png",
      github: "https://github.com",
      tags: ["Go (Golang)", "Raft Consensus", "gRPC", "Protobuf", "LSM-Tree", "Kubernetes"],
      caseStudy: {
        problem: "Distributed systems frequently suffer from split-brain scenarios or require heavyweight coordination daemons like ZooKeeper that increase operational overhead.",
        solution: "Built a zero-dependency Raft consensus engine in Go with asynchronous log compaction, copy-on-write snapshotting, and Protobuf TCP communication.",
        architecture: "Go Raft Core Engine -> Dynamic Quorum Election -> LSM-Tree Storage Engine -> Kubernetes StatefulSet deployment.",
        results: [
          "Sustained 50k write operations/sec on commodity nodes",
          "Quorum leader election established in < 150ms",
          "Zero data loss across simulated network partition chaos tests"
        ]
      }
    },
    {
      id: "opsflow",
      visible: true,
      title: "OpsFlow: Kubernetes Automation Platform",
      category: "DevOps & Cloud",
      summary: "Infrastructure-as-code automation platform orchestrating dynamic sandbox staging environments and ephemeral branch deployments.",
      role: "Senior Infrastructure Engineer",
      outcome: "Reduced staging setup from 4 hours to 90 seconds; cut cloud spend by 40%",
      thumbnail: "assets/images/opsflow_thumbnail.png",
      github: "https://github.com",
      tags: ["Kubernetes Operator", "Go", "Terraform", "AWS EKS", "ArgoCD", "HashiCorp Vault"],
      caseStudy: {
        problem: "Engineers waited up to 4 hours for staging environments to be provisioned manually, while orphaned staging instances inflated AWS bills by 40%.",
        solution: "Developed a custom Kubernetes controller in Go that monitors git branch webhooks, provisions isolated k3s clusters via Terraform, and injects Vault secrets.",
        architecture: "Git Webhook -> Go K8s Controller -> Terraform Runner -> AWS EC2 / EKS Sandbox -> Automatic TTL Teardown.",
        results: [
          "Automated sandbox creation time reduced to < 90 seconds",
          "Automatic idle cleanup cut monthly AWS cloud spend by $8,500",
          "Adopted across 18 development teams with zero security leaks"
        ]
      }
    },
    {
      id: "synthanalyze",
      visible: true,
      title: "SynthAnalytics SaaS Dashboard",
      category: "Web Applications",
      summary: "Real-time analytics engine and dashboard visualizing user conversion funnels, event stream latency, and live server health metrics via WebSockets.",
      role: "Full Stack Engineer",
      outcome: "Sub-50ms live updates rendered at 60fps; 14% conversion lift",
      thumbnail: "assets/images/synthanalyze_thumbnail.png",
      github: "https://github.com",
      tags: ["React", "TypeScript", "TimescaleDB", "WebSockets", "Node.js", "Docker"],
      caseStudy: {
        problem: "High-volume metric pipelines caused browser UI freezes when plotting over 100k data points, and standard polling delayed metrics by 5 minutes.",
        solution: "Built a hardware-accelerated canvas chart renderer with WebSockets using exponential backoff and TimescaleDB analytical rollups.",
        architecture: "React Canvas UI -> Socket.io Server -> TimescaleDB Time-Series Engine -> Google Cloud GKE.",
        results: [
          "Rendered 100k+ points at continuous 60fps without thread blocking",
          "Sub-50 millisecond event-to-screen emission latency",
          "Boosted SaaS user conversion rate by 14%"
        ]
      }
    }
  ],

  skills: {
    "ERP & Business Systems": [
      "Frappe Framework", "ERPNext Customization", "DocType Controllers",
      "PyPika Query Builder", "Bench CLI", "Server Scripts", "MariaDB Query Optimization"
    ],
    "Backend & Architecture": [
      "Python", "Go (Golang)", "Django / DRF", "FastAPI",
      "Node.js", "gRPC & Protobuf", "PostgreSQL", "Redis Caching"
    ],
    "Cloud & DevOps": [
      "Kubernetes (K8s)", "Docker", "Terraform", "AWS (ECS, EKS, RDS)",
      "CI/CD (GitHub Actions)", "Helm", "Prometheus & Grafana"
    ],
    "Frontend & UI": [
      "React", "TypeScript", "Next.js", "JavaScript",
      "HTML5 / CSS3", "WebSockets"
    ]
  },

  contact: {
    heading: "Get in Touch",
    description: "Open to Staff/Lead engineering roles, systems architecture consulting, and Frappe/ERPNext optimization projects.",
    ctaText: "Email Me",
    email: "alex.carter.dev@example.com",
    location: "San Francisco, CA / Remote"
  },

  footer: {
    copyright: "© 2026 Alex Carter."
  }
};

export const DEFAULT_FEATURE_FLAGS = {
  sections: {
    hero: true,
    about: true,
    experience: true,
    projects: true,
    skills: true,
    contact: true
  },
  sectionHeaders: {
    about: { showLabel: true, showTitle: true },
    experience: { showLabel: true, showTitle: true },
    projects: { showLabel: true, showTitle: true },
    skills: { showLabel: true, showTitle: true },
    contact: { showLabel: true, showTitle: true }
  },
  features: {
    availabilityBadge: true,
    heroProjectsBtn: true,
    resumeDownload: true,
    heroSocials: true,
    aboutMeta: true,
    projectThumbnails: true,
    caseStudyModal: true,
    contactSocials: true,
    themeToggle: true,
    footer: true,
    footerSitemap: true,
    footerBackToTop: true
  },
  hiddenSkills: {}
};

function deepMerge(target, source) {
  if (!source || typeof source !== 'object') return target;
  const result = Array.isArray(target) ? [...target] : { ...target };

  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(target[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

export function getActiveContent() {
  try {
    const raw = localStorage.getItem('portfolio_custom_content');
    if (!raw) return CONTENT;
    return deepMerge(CONTENT, JSON.parse(raw));
  } catch (e) {
    console.warn('Failed to parse portfolio_custom_content from localStorage:', e);
    return CONTENT;
  }
}

export function getActiveFeatureFlags() {
  try {
    const raw = localStorage.getItem('portfolio_feature_flags');
    if (!raw) return DEFAULT_FEATURE_FLAGS;
    return deepMerge(DEFAULT_FEATURE_FLAGS, JSON.parse(raw));
  } catch (e) {
    console.warn('Failed to parse portfolio_feature_flags from localStorage:', e);
    return DEFAULT_FEATURE_FLAGS;
  }
}

export function saveActiveContent(content) {
  try {
    localStorage.setItem('portfolio_custom_content', JSON.stringify(content));
    return true;
  } catch (e) {
    console.error('Failed to save content to localStorage:', e);
    return false;
  }
}

export function saveActiveFeatureFlags(flags) {
  try {
    localStorage.setItem('portfolio_feature_flags', JSON.stringify(flags));
    return true;
  } catch (e) {
    console.error('Failed to save feature flags to localStorage:', e);
    return false;
  }
}

export function resetPortfolioStorage() {
  try {
    localStorage.removeItem('portfolio_custom_content');
    localStorage.removeItem('portfolio_feature_flags');
    return true;
  } catch (e) {
    return false;
  }
}
