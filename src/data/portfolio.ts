export type WorkDomain = 'Robotics' | 'Vision & ML' | 'Automation';

export interface ProjectEntry {
  index: string;
  id: string;
  title: string;
  summary: string;
  domain: WorkDomain;
  year: string;
  problemStatement: string;
  architecture: string[];
  stack: string[];
  outcomes: string[];
  repoUrl: string;
  demoUrl?: string;
  demoLabel?: string;
  linkNote: string;
}

export interface DisciplinePillar {
  title: string;
  prose: string;
  terms: string;
}

export interface CredentialRow {
  date: string;
  title: string;
  detail: string;
  credentialUrl?: string;
}

export interface PortfolioData {
  identity: {
    fullName: string;
    shortName: string;
    monogram: string;
    domain: string;
    canonicalUrl: string;
    locationLabel: string;
    coordinates: string;
    timezone: string;
    degree: string;
    headline: string;
    subcopy: string;
  };
  links: {
    resumePdf: string;
    email: string;
    github: string;
    linkedin: string;
  };
  projects: ProjectEntry[];
  disciplines: DisciplinePillar[];
  credentials: CredentialRow[];
  contact: {
    closingStatement: string;
  };
}

export const PORTFOLIO_DATA: PortfolioData = {
  identity: {
    fullName: 'Shameet Ajay Damle',
    shortName: 'Shameet Damle',
    monogram: 'SD',
    domain: 'shameetdamle.github.io',
    canonicalUrl: 'https://shameetdamle.github.io',
    locationLabel: 'PUNE, IN — AUTOMATION & ROBOTICS',
    coordinates: '18.52°N 73.85°E',
    timezone: 'Asia/Kolkata',
    degree: 'B.E. in Automation & Robotics Engineering — MES Wadia College of Engineering, SPPU Pune',
    headline:
      'Automation & Robotics engineer focused on kinematics, machine perception, and applied intelligence.',
    subcopy:
      'Undergraduate in Automation & Robotics at MES Wadia College of Engineering (SPPU), Pune. Working at the intersection of robotic kinematics, computer vision pipelines, industrial PLC control, and machine learning systems.',
  },
  links: {
    resumePdf: `${import.meta.env.BASE_URL}Shameet_Damle_Resume.pdf`,
    email: 'shameetdamle@gmail.com',
    github: 'https://github.com/shameetdamle',
    linkedin: 'https://www.linkedin.com/in/shameet-damle', // [UPDATE_URL] Replace with exact LinkedIn URL
  },
  projects: [
    {
      index: '01',
      id: 'robotic-vision-pipeline',
      title: 'Robotic Vision Perception & Feature Pipeline',
      summary:
        'Deterministic image preprocessing, contour localization, and OCR inference pipeline for pick-and-inspect robotics.',
      domain: 'Vision & ML',
      year: '2025',
      problemStatement:
        'Raw camera feeds in laboratory pick-and-place setups exhibit uneven illumination, sensor noise, and perspective skew, preventing reliable coordinate handoff to downstream kinematic controllers.',
      architecture: [
        'Calibration and morphological filtering stage in OpenCV to isolate target silhouettes from textured backgrounds.',
        'Contour moments and bounding-box orientation estimation extracting 2D centroid coordinates and grasp angle.',
        'Modular OCR and object detection pass packaged inside reproducible Python and Google Colab notebooks.',
        'Normalized JSON coordinate output decoupled from the inference backend for solver consumption.',
      ],
      stack: ['Python', 'OpenCV', 'NumPy', 'Google Colab', 'OCR', 'Object Detection'],
      outcomes: [
        'Achieved repeatable centroid and principal-axis extraction across controlled lighting variations.',
        'Established a clean separation between visual perception and motion-planning coordinate frames.',
      ],
      repoUrl: 'https://github.com/shameetdamle',
      demoUrl: 'https://colab.research.google.com/',
      demoLabel: 'Colab Notebook',
      linkNote: '[UPDATE_URL] Point repoUrl and demoUrl to the exact GitHub repository and Colab notebook.',
    },
    {
      index: '02',
      id: 'planar-kinematics-solver',
      title: '2-DOF Planar Manipulator Kinematics & Trajectory Solver',
      summary:
        'Closed-form inverse kinematics engine with workspace boundary clamping and critically-damped joint interpolation.',
      domain: 'Robotics',
      year: '2025',
      problemStatement:
        'Visualizing multi-branch inverse kinematics solutions (elbow-up vs. elbow-down) and boundary singularities requires immediate interactive feedback rather than static textbook plots.',
      architecture: [
        'Analytical closed-form 2-DOF IK solver derived via the Law of Cosines in unit-safe TypeScript.',
        'Automatic radial clamping onto the reachable annulus [|L1 - L2|, L1 + L2] to prevent domain errors.',
        'Frame-rate-independent exponential damping for smooth physical inertia during pointer tracking.',
        'High-DPI HTML5 Canvas drafting viewport with IntersectionObserver pause control.',
      ],
      stack: ['TypeScript', 'Robot Kinematics & Dynamics', 'HTML5 Canvas', 'React 19'],
      outcomes: [
        'Embedded directly on this site as the live Kinematics Instrument.',
        'Maintains exact forward-kinematics round-trip accuracy inside the reachable workspace.',
      ],
      repoUrl: 'https://github.com/shameetdamle',
      demoUrl: '#kinematics',
      demoLabel: 'Open Live Instrument',
      linkNote: '[UPDATE_URL] Update repoUrl with the standalone kinematics solver repository.',
    },
    {
      index: '03',
      id: 'industrial-plc-control',
      title: 'Industrial PLC Sequential Control & Automation Logic',
      summary:
        'Interlocked ladder logic routines, hardware I/O mapping, and fault-safe state machines for industrial sequencing.',
      domain: 'Automation',
      year: '2025',
      problemStatement:
        'Discrete multi-actuator manufacturing cells require deterministic scan-cycle execution and fail-safe interlocks so emergency stops or sensor faults never leave actuators energized.',
      architecture: [
        'Structured I/O allocation separating proximity sensors, limit switches, E-stop lines, and solenoid outputs.',
        'Latched start/stop rungs paired with TON/TOF timers and CTU counters for repeatable cycle staging.',
        'Fault-reset state gating ensuring deterministic recovery before re-enabling actuator outputs.',
      ],
      stack: ['PLC Ladder Logic', 'Industrial Automation', 'I/O Interlocking', 'Timers & Counters'],
      outcomes: [
        'Implemented and verified during the August 2025 Hands-on PLC Workshop at MES Wadia College of Engineering.',
        'Produced documented ladder diagrams and state transition tables for multi-stage sorting logic.',
      ],
      repoUrl: 'https://github.com/shameetdamle',
      linkNote: '[UPDATE_URL] Attach PLC ladder documentation or simulation repository URL.',
    },
    {
      index: '04',
      id: 'applied-ml-cloud-suite',
      title: 'Applied Machine Learning & Cloud AI Lab Suite',
      summary:
        'Supervised/unsupervised ML experiments, neural architectures, and OCI Vision/Language/Document workflows.',
      domain: 'Vision & ML',
      year: '2025',
      problemStatement:
        'Translating foundational ML theory and Oracle Cloud AI services into repeatable engineering workflows requires standardized dataset preparation, evaluation benchmarks, and prompt structures.',
      architecture: [
        'Clean preprocessing pipelines covering normalization, feature engineering, and cross-validation in Python.',
        'Neural network and NLP classification experiments executed in Google Colab with tracked metrics.',
        'Architectural mapping across OCI Vision, OCI Language, Document Understanding, and GenAI services.',
        'Structured prompt engineering templates for deterministic agentic task decomposition.',
      ],
      stack: ['Python', 'Machine Learning', 'Neural Networks', 'NLP', 'OCI AI Stack', 'Prompt Engineering'],
      outcomes: [
        'Consolidated undergraduate ML coursework and OCI AI Foundations Associate competencies.',
        'Created reusable evaluation templates for vision, tabular, and language inference tasks.',
      ],
      repoUrl: 'https://github.com/shameetdamle',
      demoUrl: 'https://colab.research.google.com/',
      demoLabel: 'Colab Suite',
      linkNote: '[UPDATE_URL] Link your ML & OCI experiment notebooks repository URL.',
    },
  ],
  disciplines: [
    {
      title: 'Robotics & Control',
      prose:
        'Modeling mechanical linkages, closed-form kinematic chains, and deterministic industrial control sequences grounded in electromechanical fundamentals.',
      terms:
        'Robot Kinematics & Dynamics, Kinematics of Machinery, Industrial Automation & PLC Systems, Electromechanical Fundamentals',
    },
    {
      title: 'Perception & Machine Learning',
      prose:
        'Building visual perception pipelines and applied ML experiments that turn raw sensory data into structured, actionable telemetry.',
      terms:
        'Robotic Vision Systems, Computer Vision (OCR & Object Detection), Supervised & Unsupervised ML, Neural Networks, Python & Google Colab',
    },
    {
      title: 'Cloud AI & Modern Tooling',
      prose:
        'Integrating managed cloud AI APIs and agentic workflows alongside disciplined version control and cross-platform development environments.',
      terms:
        'OCI AI Stack (Vision, Language, Document Understanding, GenAI), Agentic AI Workflows, Git & GitHub, Linux & Windows Environments',
    },
  ],
  credentials: [
    {
      date: '2026.09',
      title: 'NASSCOM Certified Summer & Job Bridge Drive',
      detail: 'Shortlisted Candidate',
    },
    {
      date: '2025.10',
      title: 'Oracle Cloud Infrastructure (OCI) AI Foundations',
      detail: 'Cloud AI, Vision, Language & GenAI Architecture',
      credentialUrl: 'https://education.oracle.com/', // [UPDATE_URL] Replace with verified credential badge URL
    },
    {
      date: '2025.08',
      title: 'Industrial PLC Hands-on Workshop',
      detail: 'Automation & Robotics Dept., MES Wadia College of Engineering',
    },
    {
      date: 'Ongoing',
      title: 'B.E. Automation & Robotics Engineering',
      detail: 'MES Wadia College of Engineering, SPPU Pune',
    },
  ],
  contact: {
    closingStatement:
      'Open to robotics engineering internships, computer vision research, and applied AI roles.',
  },
};
