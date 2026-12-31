export const profile = {
  name: 'Falgun Kumar Sinha',
  location: 'Munich, Germany',
  openTo: 'Open to AI product roles',
  email: 'falgun.sinha@gmail.com',
  linkedin: 'https://www.linkedin.com/in/falgun-sinha/',
  github: 'https://github.com/falgunsinha',
  cv: 'media/docs/Falgun_cv.pdf',
  
  headlineRoles: ['AI Product Manager', 'GenAI', 'RAG', 'Agents', 'Machine Learning', 'Data & AI'],
 
  tagline: 'I ship AI products people use, and prove their impact.',
  
  summary:
    'AI Product Manager with 15 years of experience in technology, AI, data analytics and automation. Hands-on in delivering business value using Generative AI, LLMs, multi-agents, machine learning and data-driven solutions, such as implementation of a GenAI chatbot. Expert in managing agile development teams.',
};

export type Stat = { value?: number; text?: string; label: string };
export const stats: Stat[] = [
  { value: 15, label: 'Years in Tech, AI & Data' },
  { value: 8, label: 'Years in Product Management' },
  { text: '5+', label: 'Years in AI & ML' },
  { text: 'SAFe', label: 'Certified since 2024' },
];

export const about = {
  lead: 'Beyond the hype of AI, data and the business of tech, I ship AI products people use and prove the impact.',
  paragraphs: [
    "I'm an AI Product Manager with AI and Computer Science background and 15 years of hands-on building software, GenAI, Multi-agents, machine learning and data analytics solutions inside complex organisations.",
    "Most of my work sits between the problem and the shipped system. I scope what's worth building, work with engineering on architecture, get compliance requirements defined early, and stay on the delivery until it holds up in production, not just in a demo. That last part matters more in AI than in most product work, because the gap between a promising POC and something that actually runs is where a lot of projects quietly die.",
    "I have spent most of my career in domains where the stakes were real such as digital commerce and finance. It made me disciplined about problem definition and honest about what AI can and can't do in a given context.",
  ],
  title: 'Built for the hard problems.',
  intro: "I scope and drive AI products inside complex organisations, from problem definition through system design and delivery with engineering teams. Hands-on enough to build and validate POCs. Disciplined enough to scope what's actually worth building.",
  cards: [
    { label: 'Core strength', icon: 'bolt', title: 'AI Product Delivery', text: "Full ownership from problem definition to production. I scope what's worth building, work with engineering on architecture and stay on the delivery until it holds up, not just in a demo.", tags: ['Generative AI', 'LLMs', 'RAG', 'Multi-agent Systems'] },
    { label: 'Differentiator', icon: 'shield', title: 'Built for High Stakes', text: 'Most of my career has been in domains where the stakes were real, such as digital commerce and finance. Compliance requirements get defined early, not patched on at the end.', tags: ['Digital Commerce', 'Finance', 'Compliance by Design'] },
    { label: 'Approach', icon: 'search', title: 'Problem Definition First', text: "Separating the real problem from the assumed one, and staying honest about what AI can and can't do in a given context. The gap between a promising POC and a running system is where many projects quietly die.", tags: ['Product Discovery', 'Roadmaps', 'Backlog Prioritisation', 'Stakeholder Management'] },
    { label: 'Architecture', icon: 'nodes', title: 'Agentic System Design', text: 'Defining what the agent needs to do, where it fails safely, and how quality is measured, then working with engineering to make it production-grade.', tags: ['RAG Pipelines', 'LLM Evaluation', 'Prompt Engineering', 'OpenAI API'] },
  ],
  focus: ['Generative AI', 'LLMs', 'RAG', 'Multi-agent Systems', 'Machine Learning', 'Data Analytics'],
};

export type Job = { company: string; role: string; period: string; place: string; logo: string; skills: string[]; points: string[] };

export const experience: Job[] = [
  {
    company: 'Krones AG',
    logo: 'media/img/logos/krones.png',
    skills: ['Robotics', 'Physical AI', 'LLMs', 'Computer Vision', 'Multi-agent Reinforcement Learning'],
    role: 'AI Research & Development (Internship & Master Thesis)',
    period: '06/2025 – 08/2026',
    place: 'Neutraubling, Germany',
    points: [
      'Development of robotics and AI solutions comprising kinematic modelling, motion planning and obstacle avoidance',
      'Research and evaluation of LLMs, Physical AI, Vision Language Models and Vision Language Action for humanoid robots',
      'Building simulation for industrial automation and robotics using Python, Computer Vision and Multi-agent Reinforcement Learning',
    ],
  },
  {
    company: 'Wipro Limited',
    logo: 'media/img/logos/wipro.png',
    skills: ['Product Roadmaps', 'Go-to-market Strategy', 'LLMs', 'GenAI', 'Conversational AI'],
    role: 'Product Manager',
    period: '09/2022 – 03/2023',
    place: 'Mumbai, India',
    points: [
      'Planning and execution of product roadmap, go-to-market strategy and backlog prioritisation',
      'Owning the development of a GenAI chatbot using GPT, order lookup & Elasticsearch to automate customer support',
      'Driving the adoption of GenAI capabilities in customer experience (CX) practice',
    ],
  },
  {
    company: 'Capgemini',
    logo: 'media/img/logos/capgemini.png',
    skills: ['Product Lifecycle', 'Backlog Prioritisation', 'Machine Learning', 'Recommendation Engines', 'B2C & B2B SaaS'],
    role: 'Product Manager',
    period: '12/2018 – 09/2022',
    place: 'Mumbai, India',
    points: [
      'Leading the product lifecycle and prioritising features for e-commerce and omnichannel data science team',
      'Spearheading the development of AI-driven personalisation and recommendation engine for B2C and B2B SaaS',
      'Enabling machine learning based forecasting for sales, customer acquisition and churn rate',
      'Delivering analytics for tens of thousands of social media interactions, KPIs on customer preferences and trends',
    ],
  },
  {
    company: 'NuFuture Digital (India) Ltd',
    logo: 'media/img/logos/nufuture.png',
    skills: ['Product Roadmaps', 'Backlog Prioritisation', 'User Stories', 'Analytics', 'SAP BI'],
    role: 'Product Owner - Deputy Manager',
    period: '10/2014 – 12/2018',
    place: 'Mumbai, India',
    points: [
      'Defining product roadmaps and prioritising backlog for digital wallet and payments, including writing user stories',
      'Launching analytics for sales and revenue forecasting based on Python, SQL and SAP BI',
      'Automation of SAP BI visualisation and KPIs reporting to management and C-level',
    ],
  },
  {
    company: 'Providian Global Solutions',
    logo: 'media/img/logos/providian.png',
    skills: ['ETL Pipelines', 'Infor ION', 'Infor BI', 'Forecasting'],
    role: 'Senior Software Engineer',
    period: '06/2013 – 09/2014',
    place: 'Mumbai, India',
    points: [
      'Building data ingestion and ETL pipelines in Infor ION for suppliers, products, logistics and CRM data',
      'Creation and visualisation of complex datasets and Infor BI dashboards for product planning and demand forecasting',
    ],
  },
  {
    company: 'Geodesic Limited',
    logo: 'media/img/logos/geodesic.png',
    skills: ['Data Transformation', 'SAP BW', 'SAP BI', 'Dashboards & Reports', 'Forecasting'],
    role: 'Senior Software Engineer',
    period: '08/2011 – 06/2013',
    place: 'Mumbai, India',
    points: [
      'Integration and transformation of customers, accounts, financial transaction and payment data for SAP BW data warehouse',
      'Analysis of datasets and creation of SAP BI dashboards and reports for revenue forecasting and financial products planning',
      'Automation of forecasting reports distribution to hundreds of stakeholders including senior management',
    ],
  },
  {
    company: 'ICICI Bank Limited',
    logo: 'media/img/logos/icici.png',
    skills: ['PeopleSoft HRMS', 'PeopleCode', 'C', 'SQL'],
    role: 'Software Engineer',
    period: '09/2008 – 07/2011',
    place: 'Mumbai, India',
    points: [
      'Development of HR and payroll functionalities in PeopleSoft HRMS using PeopleCode, C and SQL',
      'Automation of salary, leave, loan management & credit reporting for over 79K employees',
    ],
  },
];

export type FlowNode = { x: number; y: number; kicker: string; title: string; sub: string[]; tone?: 'sky' | 'amber'; dashed?: boolean; w?: number };
export type FlowEdge = { d: string; label?: string; lx?: number; ly?: number };
export type Flow = { title: string; height: number; nodes: FlowNode[]; edges: FlowEdge[] };

// Diagram grid: x 18/174/330/486, y 48/196; boxes 136×96
const ragFlow: Flow = {
  title: 'How a question moves through Document & Email RAG',
  height: 306,
  nodes: [
    { x: 18, y: 48, kicker: 'PDF · TXT · IMAP', title: 'Sources', sub: ['PDFs, text files', 'and emails'] },
    { x: 174, y: 48, kicker: 'PYTHON', title: 'Chunk', sub: ['split by sentence,', '≤ 1,000 characters'] },
    { x: 330, y: 48, kicker: 'OLLAMA', title: 'Embed', sub: ['mxbai-embed-large,', 'cached as JSON'] },
    { x: 486, y: 48, kicker: 'RUNS LOCALLY', title: '100% local', sub: ['on your machine,', 'no cloud API'], tone: 'amber', dashed: true },
    { x: 18, y: 196, kicker: 'CHAT', title: 'Ask', sub: ['question in the', 'terminal'] },
    { x: 174, y: 196, kicker: 'LLAMA 3', title: 'Rewrite', sub: ['follow-ups use the', 'chat history'] },
    { x: 330, y: 196, kicker: 'PYTORCH', title: 'Retrieve', sub: ['cosine similarity,', 'top-k chunks'] },
    { x: 486, y: 196, kicker: 'LLAMA 3', title: 'Answer', sub: ['grounded in the', 'retrieved context'], tone: 'amber' },
  ],
  edges: [
    { d: 'M156 96H170' },
    { d: 'M312 96H326' },
    { d: 'M398 146V192', label: 'vault embeddings', lx: 446, ly: 174 },
    { d: 'M156 244H170' },
    { d: 'M312 244H326' },
    { d: 'M468 244H482' },
  ],
};

const trainerFlow: Flow = {
  title: 'How each webcam frame moves through the AI Personal Trainer',
  height: 306,
  nodes: [
    { x: 18, y: 48, kicker: 'OPENCV', title: 'Capture', sub: ['live webcam frames,', 'BGR → RGB'] },
    { x: 174, y: 48, kicker: 'MEDIAPIPE', title: 'Detect pose', sub: ['33 body landmarks', 'per frame'] },
    { x: 330, y: 48, kicker: 'NUMPY', title: 'Joint angles', sub: ['shoulder·elbow·wrist', 'hip·knee·ankle'] },
    { x: 486, y: 48, kicker: 'RULES', title: 'Exercise', sub: ['shoulder angle tells', 'press from curl'] },
    { x: 18, y: 196, w: 292, kicker: '3 EXERCISES', title: 'Curl · Press · Squat', sub: ['each with its own stage and rep counter'], tone: 'amber', dashed: true },
    { x: 330, y: 196, kicker: 'OPENCV', title: 'Overlay', sub: ['angles and reps', 'drawn on the video'], tone: 'amber' },
    { x: 486, y: 196, kicker: 'STAGE LOGIC', title: 'Count reps', sub: ['each down → up', 'stage change'] },
  ],
  edges: [
    { d: 'M156 96H170' },
    { d: 'M312 96H326' },
    { d: 'M468 96H482' },
    { d: 'M554 146V192' },
    { d: 'M484 244H470' },
  ],
};

const genomeFlow: Flow = {
  title: 'From raw genomes to clusters in Genome Sequence Decoding',
  height: 306,
  nodes: [
    { x: 18, y: 48, kicker: 'ENSEMBL', title: 'FASTA files', sub: ['coding sequences', 'of 25 organisms'] },
    { x: 174, y: 48, kicker: 'BIOPYTHON', title: 'Parse', sub: ['one CSV row per', 'coding sequence'] },
    { x: 330, y: 48, kicker: 'CODON STATS', title: 'GC & ENc', sub: ['GC%, GC1, GC2,', 'GC3 and ENc'] },
    { x: 486, y: 48, kicker: 'PANDAS', title: 'Combine', sub: ['25 CSVs into', 'one table'] },
    { x: 18, y: 196, kicker: '5 GROUPS', title: 'Organisms', sub: ['mammals, birds, fish,', 'molluscs, crustaceans'], tone: 'amber', dashed: true },
    { x: 174, y: 196, kicker: 'MATPLOTLIB', title: 'Plot', sub: ['2D, 3D scatter and', 'correlation heatmap'], tone: 'amber' },
    { x: 330, y: 196, kicker: 'SCIKIT-LEARN', title: 'K-Means · PCA', sub: ['5 clusters,', '3 components'] },
    { x: 486, y: 196, kicker: 'SCIKIT-LEARN', title: 'Scale', sub: ['StandardScaler on', 'GC and ENc'] },
  ],
  edges: [
    { d: 'M156 96H170' },
    { d: 'M312 96H326' },
    { d: 'M468 96H482' },
    { d: 'M554 146V192' },
    { d: 'M484 244H470' },
    { d: 'M328 244H314' },
  ],
};

export type Project = {
  title: string;
  context: string;
  sector: string;
  impact: string;
  period: string;
  description: string;
  blurb: string;
  art?: 'rag' | 'genome' | 'brain';
  study?: string;
  tech: string[];
  flow?: Flow;
  repo?: string;
  video?: string;
  image?: string;
  imageFit?: 'cover' | 'contain';
  backdrop?: boolean; // blurred copy behind a contained image
  slides?: string;
};

export const thesis: Project = {
  title: 'Master Thesis: Multi-agent Reinforcement Learning',
  context: 'Master thesis · Krones AG',
  sector: 'Robotics',
  impact: '88.2% pick success in NVIDIA Isaac Sim',
  video: 'media/videos/robotics/manipulator_videos_ddqn_mgat_decision_making_reshuffling.mp4', // robotics-and-ai repo
  slides: 'media/docs/multiagent-rl-thesis.pdf',
  period: '09/2025 – 02/2026',
  blurb: 'A multi-agent model for robotic pick and place. DDQN chooses the pick order and a graph-attention algorithm handles reshuffling, reaching 88.2% pick success in NVIDIA Isaac Sim.',
  description:
    'A heterogeneous multi-agent model for pick and place by robots, using Double Deep Q-Networks (DDQN) for optimal pick sequencing. A new algorithm replaces the GRU & Qmix architecture with GAT & CVD for reshuffling, reaching 88.2% pick success.',
  tech: ['Multi-agent', 'Reinforcement Learning', 'PyTorch', 'Gymnasium', 'NVIDIA Isaac Sim'],
  repo: 'https://github.com/falgunsinha/multiagent-reinforcement-learning-for-robotic-manipulation',
};

export const projects: Project[] = [
  {
    title: 'Document and Email RAG',
    context: 'Personal project',
    sector: 'GenAI',
    impact: 'Runs 100% locally, no cloud API',
    period: '08/2024 – 10/2024',
    blurb: 'Ask questions about your PDFs, text files and emails. Ollama embeddings sit in a local vector database, cosine similarity finds the best chunks, and Llama 3 answers from them offline.',
    art: 'rag',
    study: 'document-email-rag',
    description:
      'A RAG system built with Ollama, Llama 3 and vector embeddings that uses semantic search to extract relevant information from documents as well as emails.',
    tech: ['RAG', 'Vector Database', 'Ollama', 'PyTorch', 'PyPDF2'],
    flow: ragFlow,
    repo: 'https://github.com/falgunsinha/document-email-rag',
  },
  {
    title: 'AI Personal Trainer',
    context: 'Academic project',
    sector: 'Computer vision',
    impact: 'Counts reps live from a webcam',
    period: '04/2024 – 07/2024',
    blurb: 'A personal trainer that watches you work out through a webcam. OpenCV and MediaPipe detect body landmarks in each frame, joint angles are used to correct your posture, and repetitions are counted live.',
    description:
      'An AI personal trainer using computer vision, OpenCV and MediaPipe that processes video frames to detect pose and body landmarks while working out. It analyses joint angles to correct posture and tracks the number of repetitions.',
    tech: ['OpenCV', 'MediaPipe', 'NumPy', 'Computer Vision'],
    flow: trainerFlow,
    study: 'ai-personal-trainer',
    repo: 'https://github.com/falgunsinha/AIPersonalTrainer',
    image: 'media/img/ai-personal-trainer.png', // from the project presentation
    imageFit: 'contain',
    backdrop: true,
    slides: 'media/docs/ai-personal-trainer.pdf',
  },
  {
    title: 'Genome Sequence Decoding',
    context: 'Personal project',
    sector: 'Bioinformatics',
    impact: 'Clusters 25 organisms by codon usage',
    period: '02/2024 – 03/2024',
    blurb: 'Genomic analysis of 25 organisms. FASTA files are parsed with Biopython to get codon position-specific GC content and the effective number of codons, which PCA and K-Means then use to group the organisms.',
    art: 'genome',
    description:
      'Genomic sequence analysis of 25 organisms. FASTA files are converted to CSV, parsed with Biopython to calculate codon position-specific GC content and the effective number of codons (ENc), then standardised, reduced with PCA and clustered with K-Means.',
    tech: ['Machine Learning', 'Biopython', 'scikit-learn', 'PCA', 'K-Means'],
    flow: genomeFlow,
    repo: 'https://github.com/falgunsinha/GenomeDecoding',
  },
  {
    title: 'Brain Tumour Detection',
    context: 'Personal project',
    sector: 'Healthcare',
    impact: 'F1 score of 0.88 on MRI scans',
    period: '10/2023 – 12/2023',
    blurb: 'A compact CNN that labels 240×240 MRI scans as tumorous or non-tumorous, using a 32-filter convolution with batch norm, two max-pooling layers and a dense output. It reaches an F1 score of 0.88.',
    art: 'brain',
    description:
      'A CNN-based MRI classification model that detects brain tumours, built with TensorFlow, Keras, OpenCV, scikit-learn and imutils and reaching an F1 score of 0.88.',
    tech: ['Deep Learning', 'TensorFlow', 'Keras', 'OpenCV', 'scikit-learn', 'imutils'],
    repo: 'https://github.com/falgunsinha/Classification-Brain-Tumor-using-CNN',
    image: 'media/img/brain-tumour-architecture.jpg', // neural network architecture
    imageFit: 'contain',
  },
];

export const education: { level: string; degree: string; tag?: string; period: string; schools: { name: string; place: string; code: string }[] }[] = [
  {
    level: 'Master',
    degree: 'Masters in AI',
    tag: 'Joint degree',
    period: '2023 – 2026',
    schools: [
      { name: 'Deggendorf Institute of Technology', place: 'Germany', code: 'DE' },
      { name: 'University of South Bohemia', place: 'Czech Republic', code: 'CZ' },
    ],
  },
  {
    level: 'Master',
    degree: 'MBA General Management',
    tag: 'Part-time',
    period: '2014 – 2015',
    schools: [{ name: 'Institute for Technology and Management', place: 'India', code: 'IN' }],
  },
  {
    level: 'Bachelor',
    degree: 'Bachelor in Computer Science',
    period: '2004 – 2008',
    schools: [{ name: 'SRM University', place: 'India', code: 'IN' }],
  },
];

export const certifications = [
  { name: 'SAFe® 6 Product Owner/Product Manager', by: 'Scaled Agile, Inc.', date: 'Mar 2024', url: 'https://www.credly.com/badges/12241525-eecb-4772-9c33-4f77a76689e6/linked_in_profile' },
  { name: 'Agile Software Development', by: 'Coursera', date: 'Dec 2021', url: 'https://www.coursera.org/account/accomplishments/certificate/MSJAER4FJYHW' },
  { name: 'Agile with Atlassian Jira', by: 'Coursera', date: 'Nov 2020', url: 'https://coursera.org/verify/YUGM84WR2CV9' },
  { name: 'SAP Commerce Cloud Business User', by: 'SAP', date: 'Oct 2020', url: 'https://www.credly.com/badges/6702a876-5e30-4837-87d4-f95282ed4a87/' },
  { name: 'Derivatives Market - Dealers Module', by: 'NSE India', date: 'Jun 2010' },
];

export const courses = [
  { name: 'AWS Machine Learning', by: '@Wipro' },
  { name: 'Fundamentals of Banking and Finance', by: '@ICICI Bank' },
];

export const achievements = [
  { title: 'Virtual Try-on', year: '2022', short: 'Idea suggested went live at a renowned French personal care & beauty client', text: '“Virtual Try-on” suggested by me got implemented by one of the renowned French clients in Beauty and Personal care' },
  { title: 'Capgemini Ideathon', year: '2021', short: 'AI-powered Smart Catalogue idea in the top 15 out of 115', text: 'AI-powered “Smart Catalogue” idea proposed by me got shortlisted in top 15 ideas among 115 during Capgemini’s Ideathon – 2021' },
  { title: 'IIT-JEE 2004', year: '2004', short: 'Qualified the IIT screening test', text: 'Qualified in screening test of IIT-JEE 2004 (Indian Institute of Technology – Joint Entrance Exam)' },
  { title: 'AIEEE 2004', year: '2004', short: 'Qualified the All India engineering entrance exam', text: 'Qualified AIEEE 2004 (All India Engineering Entrance Examination)' },
];

export const capabilities = [
  { title: 'Product Management', items: ['Product Strategy', '0-to-1 Product Development', 'Backlog Management', 'Stakeholder Management', 'Go-to-Market, A/B Testing'] },
  { title: 'AI & Machine Learning', items: ['LLMs, RAG, Vector Databases, MCP', 'Agentic Workflows, Prompt Engineering', 'Model Evaluation, EU AI Act', 'TensorFlow, scikit-learn, PyTorch', 'PySpark, LangChain, LangGraph'] },
  { title: 'Programming & Data', items: ['Python, FastAPI, PostgreSQL', 'TypeScript, React'] },
  { title: 'Tools & Methods', items: ['Docker, Azure, MLOps, n8n, Claude Code', 'SAFe, Jira, Figma'] },
  { title: 'Robotics & Physical AI', items: ['Robotics, Physical AI, ROS 2', 'WBC, MPC, SAM 2'] },
  { title: 'Languages', items: ['English: C1', 'German: A2', 'Hindi: C2'] },
];

export type Media = { file: string; title: string; caption: string; group: 'Humanoid' | 'Manipulator'; type: 'video' | 'image'; fit?: 'contain' };
const m = (group: Media['group'], file: string, title: string, caption: string, fit?: 'contain'): Media => ({
  group, file, title, caption, fit, type: file.endsWith('.mp4') ? 'video' : 'image',
});

export const roboticsIntro = 'Robotics leveraging AI, Reinforcement Learning, VLM, VLA and Physical AI'; // repo description
export const roboticsRepo = 'https://github.com/falgunsinha/robotics-and-ai';

export const robotics: Media[] = [
  m('Humanoid', 'humanoid_videos_gr00t_pick_and_place.mp4', 'GR00T pick & place', 'NVIDIA Isaac GR00T foundation model on a humanoid'),
  m('Humanoid', 'humanoid_videos_walk_depth_camera_avoid_obstacle.mp4', 'Perceptive walking', 'Humanoid walking with depth-camera obstacle avoidance'),
  m('Humanoid', 'humanoid_videos_wbc_pink_ik.mp4', 'Whole-body control', 'Whole-body control with Pink inverse kinematics'),
  m('Humanoid', 'humanoid_videos_isaac-gr00t-nut-pouring.mp4', 'GR00T nut pouring', 'Dexterous humanoid manipulation task'),
  m('Humanoid', 'humanoid_videos_walk_pick_place_humanoid.mp4', 'Walk, pick & place', 'Loco-manipulation: walking to a target and placing an object'),
  m('Humanoid', 'humanoid_videos_pick_and_place_2.mp4', 'Humanoid pick & place', 'Picking up an object and placing it at a target'),
  m('Humanoid', 'humanoid_videos_ik_fk_pinocchio.mp4', 'IK / FK with Pinocchio', 'Kinematic modelling for humanoid arms'),
  m('Humanoid', 'humanoid_videos_humanoid_robot_arm_motion.mp4', 'Arm motion', 'Humanoid arm motion control'),
  m('Humanoid', 'humanoid_videos_mpc_crocoddyl.mp4', 'MPC with Crocoddyl', 'Model predictive control for optimal trajectories'),
  m('Humanoid', 'humanoid_videos_run.mp4', 'Running gait', 'RL-trained locomotion policy'),
  m('Humanoid', 'humanoid_videos_walking.mp4', 'Walking gait', 'Humanoid walking policy'),
  m('Humanoid', 'humanoid_videos_walk_turn_back.mp4', 'Walk & turn back', 'Walking, turning around and returning'),
  m('Humanoid', 'humanoid_videos_backflip.mp4', 'Backflip', 'Highly dynamic humanoid motion'),
  m('Humanoid', 'humanoid_videos_walk_pointa_b.mp4', 'Point A → B', 'Goal-directed humanoid navigation'),
  m('Humanoid', 'humanoid_img_sam2_masks_overlay.png', 'SAM 2 segmentation', 'Segment Anything 2 masks for object perception'),
  m('Humanoid', 'humanoid_img_foundation_pose.png', 'FoundationPose', '6-DoF object pose estimation'),
  m('Humanoid', 'humanoid_img_depth_vis.png', 'Depth visualisation', 'Depth estimation for grasp planning'),
  m('Manipulator', 'manipulator_videos_ddqn_mgat_decision_making_reshuffling.mp4', 'DDQN + mGAT reshuffling', 'Multi-agent decision making for pick sequencing and reshuffling'),
  m('Manipulator', 'manipulator_videos_lidar_depthcamera_rrt_dynamicobstacleavoidance.mp4', 'Dynamic obstacle avoidance', 'LiDAR + depth camera fused with RRT planning'),
  m('Manipulator', 'manipulator_videos_curobo_path_planning_obstacle_avoidance.mp4', 'cuRobo path planning', 'GPU-accelerated motion generation around obstacles'),
  m('Manipulator', 'manipulator_videos_isaacsim_ddqn_object_selection.mp4', 'DDQN object selection', 'Deep Q-learning picks the optimal next object in Isaac Sim'),
  m('Manipulator', 'manipulator_videos_ddqn_rrt_decision_making_path_planning.mp4', 'DDQN + RRT', 'Learned decision making combined with sampling-based planning'),
  m('Manipulator', 'manipulator_videos_picknplace_ur10_surface_gripper.mp4', 'UR10 surface gripper', 'Pick and place with a suction gripper on a UR10'),
  m('Manipulator', 'manipulator_videos_ros2_integration.mp4', 'ROS 2 integration', 'Bridging Isaac Sim and ROS 2'),
  m('Manipulator', 'manipulator_videos_pickandplace_obstacle_avoidance.mp4', 'Pick & place, obstacles', 'Collision-free pick and place in a cluttered cell'),
  m('Manipulator', 'manipulator_videos_picknplace.mp4', 'Pick & place cycle', 'A full manipulator pick-and-place cycle'),
  m('Manipulator', 'manipulator_videos_rgbd_depth_camera_view.mp4', 'RGB-D perception', 'Depth camera view used for scene understanding'),
  m('Manipulator', 'manipulator_videos_lidar.mp4', 'LiDAR sensing', 'LiDAR point cloud in simulation'),
  m('Manipulator', 'manipulator_img_saugripper.png', 'Suction gripper', 'End-effector design for the manipulator', 'contain'),
];

// Web3Forms key from .env or the WEB3FORMS_KEY secret; without it the form opens an email draft.
export const web3formsKey: string = import.meta.env.PUBLIC_WEB3FORMS_KEY ?? '';

export const contactIntro = "Working on an AI product that needs to hold up in the real world?";

export const recommendation = {
  quote: 'Mr. Sinha contributed to several research and development projects in the fields of artificial intelligence, robotics, and intelligent automation. He impressed us with his strong analytical skills, quick comprehension, and ability to develop innovative solutions.',
  name: 'Ahmad Alsheikh',
  role: 'Manager, GRD Analytics and Simulation',
  company: 'Krones AG',
};
