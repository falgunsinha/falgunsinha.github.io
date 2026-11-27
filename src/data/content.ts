export const profile = {
  name: 'Falgun Kumar Sinha',
  short: 'Falgun Sinha',
  location: 'Munich, Germany',
  email: 'falgun.sinha@gmail.com',
  linkedin: 'https://www.linkedin.com/in/falgun-sinha/',
  github: 'https://github.com/falgunsinha',
  roles: ['AI Product Manager', 'GenAI · RAG · Agents', 'Robotics & Physical AI'],
  headline: 'AI products that make it to production.',
  intro:
    'AI Product Manager with 15 years across technology, AI, data analytics and software engineering — turning LLMs, RAG, multi-agent systems and machine learning into products that deliver business value.',
  about: [
    'I work where artificial intelligence, product development and business transformation meet, helping companies use emerging technology to build intelligent solutions that are production grade and pay their way.',
    'Over 15 years I have brought business and technical thinking together across industrial automation, e-commerce, manufacturing and financial services. Recently I have specialised in LLMs, Generative AI, RAG, multi-agent systems, intelligent automation and robotics.',
    'I am exploring how LLMs, autonomous agents and orchestration reshape enterprise applications, digital products and decision making.',
  ],
};

export const stats = [
  { value: 15, suffix: '+', label: 'Years in tech, data & AI' },
  { value: 7, suffix: '', label: 'Companies shipped for' },
  { value: 88.2, suffix: '%', label: 'Pick success, MARL thesis', decimals: 1 },
  { value: 79, suffix: 'K', label: 'Employees on automated payroll' },
];

export const companies = ['Krones', 'Wipro', 'Capgemini', 'nuFuture Digital', 'Providian', 'Geodesic', 'ICICI Bank'];

export type Job = {
  company: string;
  role: string;
  period: string;
  place: string;
  points: string[];
  result: string;
  tags: string[];
};

export const experience: Job[] = [
  {
    company: 'Krones AG',
    role: 'AI Research & Development (Internship & Master Thesis)',
    period: 'Jun 2025 — Aug 2026',
    place: 'Neutraubling, Germany',
    points: [
      'Developed robotics and AI solutions comprising kinematic modelling, motion planning and obstacle avoidance.',
      'Researched and evaluated LLMs, VLMs, VLAs and multi-agent reinforcement learning models for humanoid robots.',
      'Built simulation for industrial automation and robotics in NVIDIA Isaac Sim and Isaac Lab.',
    ],
    result: 'Heterogeneous multi-agent pick-and-place reached 88.2% pick success with GAT + CVD.',
    tags: ['Isaac Sim', 'Isaac Lab', 'MARL', 'VLA', 'Motion planning'],
  },
  {
    company: 'Wipro',
    role: 'Product Manager',
    period: 'Sep 2022 — Mar 2023',
    place: 'Mumbai, India',
    points: [
      'Created and executed the product roadmap, go-to-market strategy and backlog prioritisation, including user stories.',
      'Owned development of a RAG-based Generative AI chatbot to automate order support.',
      'Drove adoption of GenAI capabilities across the customer experience (CX) practice.',
    ],
    result: 'Shipped a RAG GenAI chatbot automating order support.',
    tags: ['GenAI', 'RAG', 'Roadmap', 'GTM'],
  },
  {
    company: 'Capgemini',
    role: 'Product Manager',
    period: 'Dec 2018 — Sep 2022',
    place: 'Mumbai, India',
    points: [
      'Managed the product lifecycle and prioritised features for the Data Science team.',
      'Coordinated an AI-driven personalisation and recommendation engine for e-commerce.',
      'Enabled ML forecasting for sales, customer acquisition and churn.',
      'Implemented analytics over tens of thousands of social media interactions with KPIs on preferences and trends.',
    ],
    result: '“Virtual Try-on” idea implemented by a renowned French beauty client.',
    tags: ['Recommenders', 'Forecasting', 'E-commerce', 'Analytics'],
  },
  {
    company: 'nuFuture Digital',
    role: 'Team Lead',
    period: 'Oct 2014 — Dec 2018',
    place: 'Mumbai, India',
    points: [
      'Led a team of 11 software developers and QA engineers, defining and executing project plans.',
      'Designed ELT processes in SAP HANA for marketing, CRM and sales data to enable demand forecasting.',
      'Automated SAP BI visualisation and KPI reporting such as Revenue Growth Rate and Customer Lifetime Value.',
    ],
    result: 'Led an 11-person engineering & QA team.',
    tags: ['SAP HANA', 'ELT', 'BI', 'Leadership'],
  },
  {
    company: 'Providian Global Solutions',
    role: 'Senior Software Engineer',
    period: 'Jun 2013 — Sep 2014',
    place: 'Mumbai, India',
    points: [
      'Built data ingestion and ETL pipelines in Infor ION for supplier, product, logistics and CRM data.',
      'Created Infor BI dashboards for product planning and demand forecasting.',
    ],
    result: 'Unified supply-chain data for demand planning.',
    tags: ['ETL', 'Infor ION', 'BI'],
  },
  {
    company: 'Geodesic',
    role: 'Senior Software Engineer',
    period: 'Aug 2011 — Jun 2013',
    place: 'Mumbai, India',
    points: [
      'Integrated customer, account, financial transaction and payment data from enterprise sources.',
      'Built SAP BI dashboards for revenue forecasting and financial products planning.',
      'Automated forecasting report distribution to management and C-level.',
    ],
    result: 'Automated forecasting reports for the C-suite.',
    tags: ['FinTech data', 'SAP BI', 'Automation'],
  },
  {
    company: 'ICICI Bank',
    role: 'Software Engineer',
    period: 'Sep 2008 — Jul 2011',
    place: 'Mumbai, India',
    points: [
      'Developed HR and payroll functionality in PeopleSoft HRMS using PeopleCode, C and SQL.',
      'Automated salary, leave, loan management and credit reporting.',
    ],
    result: 'Payroll automation for 79K+ employees.',
    tags: ['PeopleSoft', 'C', 'SQL'],
  },
];

export type Media = { src: string; title: string; caption: string; group: 'Humanoid' | 'Manipulator'; type: 'video' | 'image' };

const v = (file: string, title: string, caption: string, group: Media['group']): Media => ({
  src: `media/${file}`,
  title,
  caption,
  group,
  type: file.endsWith('.mp4') ? 'video' : 'image',
});

export const robotics: Media[] = [
  v('manipulator_videos_ddqn_mgat_decision_making_reshuffling.mp4', 'DDQN + mGAT reshuffling', 'Multi-agent decision making for pick sequencing and reshuffling', 'Manipulator'),
  v('humanoid_videos_gr00t_pick_and_place.mp4', 'GR00T pick & place', 'NVIDIA Isaac GR00T foundation model on a humanoid', 'Humanoid'),
  v('manipulator_videos_lidar_depthcamera_rrt_dynamicobstacleavoidance.mp4', 'Dynamic obstacle avoidance', 'LiDAR + depth camera fused with RRT planning', 'Manipulator'),
  v('humanoid_videos_walk_depth_camera_avoid_obstacle.mp4', 'Perceptive walking', 'Humanoid walking with depth-camera obstacle avoidance', 'Humanoid'),
  v('manipulator_videos_curobo_path_planning_obstacle_avoidance.mp4', 'cuRobo path planning', 'GPU-accelerated motion generation around obstacles', 'Manipulator'),
  v('humanoid_videos_wbc_pink_ik.mp4', 'Whole-body control', 'Whole-body control with Pink inverse kinematics', 'Humanoid'),
  v('manipulator_videos_isaacsim_ddqn_object_selection.mp4', 'DDQN object selection', 'Deep Q-learning picks the optimal next object in Isaac Sim', 'Manipulator'),
  v('humanoid_videos_isaac-gr00t-nut-pouring.mp4', 'GR00T nut pouring', 'Dexterous humanoid manipulation task', 'Humanoid'),
  v('manipulator_videos_ddqn_rrt_decision_making_path_planning.mp4', 'DDQN + RRT', 'Learned decision making combined with sampling-based planning', 'Manipulator'),
  v('humanoid_videos_walk_pick_place_humanoid.mp4', 'Walk, pick & place', 'Loco-manipulation: walking to a target and placing an object', 'Humanoid'),
  v('manipulator_videos_picknplace_ur10_surface_gripper.mp4', 'UR10 surface gripper', 'Pick and place with a suction gripper on a UR10', 'Manipulator'),
  v('humanoid_videos_ik_fk_pinocchio.mp4', 'IK / FK with Pinocchio', 'Kinematic modelling for humanoid arms', 'Humanoid'),
  v('manipulator_videos_ros2_integration.mp4', 'ROS 2 integration', 'Bridging Isaac Sim and ROS 2', 'Manipulator'),
  v('humanoid_videos_mpc_crocoddyl.mp4', 'MPC with Crocoddyl', 'Model predictive control for optimal trajectories', 'Humanoid'),
  v('manipulator_videos_pickandplace_obstacle_avoidance.mp4', 'Pick & place, obstacles', 'Collision-free pick and place in a cluttered cell', 'Manipulator'),
  v('humanoid_videos_run.mp4', 'Running gait', 'RL-trained locomotion policy', 'Humanoid'),
  v('manipulator_videos_rgbd_depth_camera_view.mp4', 'RGB-D perception', 'Depth camera view used for scene understanding', 'Manipulator'),
  v('humanoid_videos_backflip.mp4', 'Backflip', 'Highly dynamic humanoid motion', 'Humanoid'),
  v('humanoid_videos_walk_pointa_b.mp4', 'Point A → B', 'Goal-directed humanoid navigation', 'Humanoid'),
  v('manipulator_videos_lidar.mp4', 'LiDAR sensing', 'LiDAR point cloud in simulation', 'Manipulator'),
  v('humanoid_img_sam2_masks_overlay.jpg', 'SAM 2 segmentation', 'Segment Anything 2 masks for object perception', 'Humanoid'),
  v('humanoid_img_foundation_pose.jpg', 'FoundationPose', '6-DoF object pose estimation', 'Humanoid'),
  v('humanoid_img_depth_vis.jpg', 'Depth visualisation', 'Depth estimation for grasp planning', 'Humanoid'),
  v('manipulator_img_saugripper.jpg', 'Suction gripper', 'End-effector design for the manipulator', 'Manipulator'),
];

export const thesis = {
  title: 'Multi-Agent Reinforcement Learning for Robotic Manipulation',
  period: 'Sep 2025 — Feb 2026',
  where: 'Master thesis · Krones AG',
  video: 'media/manipulator_videos_ddqn_mgat_decision_making_reshuffling.mp4',
  repo: 'https://github.com/falgunsinha/multiagent-reinforcement-learning-for-robotic-manipulation',
  points: [
    'Designed and developed a heterogeneous multi-agent model for robot pick and place.',
    'Implemented Double Deep Q-Networks (DDQN) for optimal pick sequencing.',
    'Replaced the QMIX & MLP architecture with GAT & CVD for reshuffling.',
  ],
  metric: { value: '88.2%', label: 'pick success' },
};

export const education = [
  {
    school: 'Deggendorf Institute of Technology × University of South Bohemia',
    degree: 'M.Sc. Artificial Intelligence and Data Science (joint degree)',
    period: '2023 — 2026',
    note: 'Machine Learning, Deep Learning, Neural Networks, Computer Vision, LLMs, Generative AI, Data Analytics. Thesis: Multi-Agent RL for Robotic Manipulation.',
  },
  {
    school: 'SRM University',
    degree: 'B.Tech. Computer Science and Engineering',
    period: '2004 — 2008',
    note: 'Data Structures, C, C++, Java, Artificial Intelligence, Neural Networks, Probability, Linear Algebra, DBMS.',
  },
];

export const certifications = [
  { name: 'Certified SAFe® 6 Product Owner / Product Manager', by: 'Scaled Agile, Inc.', year: '2024', url: 'https://www.credly.com/badges/12241525-eecb-4772-9c33-4f77a76689e6/linked_in_profile' },
  { name: 'Agile Software Development', by: 'Coursera', year: '2021', url: 'https://www.coursera.org/account/accomplishments/certificate/MSJAER4FJYHW' },
  { name: 'Agile with Atlassian Jira', by: 'Coursera', year: '2020' },
  { name: 'SAP Certified Application Associate — Commerce Cloud Business User', by: 'SAP', year: '2020', url: 'https://www.credly.com/badges/6702a876-5e30-4837-87d4-f95282ed4a87/' },
  { name: 'AWS Machine Learning', by: 'Course · Wipro', year: '2022' },
  { name: 'Derivatives Market — Dealers Module', by: 'NSE India', year: '2010' },
];

export const awards = [
  { title: 'Virtual Try-on', text: 'My proposal was implemented by a renowned French client in Beauty & Personal Care.', year: '2022' },
  { title: 'Capgemini Ideathon', text: 'AI-powered “Smart Catalogue” idea shortlisted in the top 15 of 115.', year: '2021' },
  { title: 'IIT-JEE & AIEEE', text: 'Qualified the IIT-JEE screening test and AIEEE.', year: '2004' },
];

export const capabilities = [
  { title: 'Product leadership', icon: 'compass', items: ['Product vision & roadmaps', 'Backlog management & prioritisation', 'Stakeholder management', 'Go-to-market strategy', 'User stories & acceptance criteria', 'Zero-to-one, KPIs'] },
  { title: 'Generative AI', icon: 'spark', items: ['Large Language Models', 'Retrieval-Augmented Generation', 'Conversational AI, MCP', 'Multi-agent systems', 'Fine-tuning', 'LangChain, LlamaIndex, HuggingFace'] },
  { title: 'Machine learning', icon: 'graph', items: ['Model training & evaluation', 'PyTorch, TensorFlow', 'scikit-learn, NumPy, Pandas', 'PySpark', 'Computer vision, OpenCV', 'Forecasting & recommenders'] },
  { title: 'Robotics & Physical AI', icon: 'robot', items: ['NVIDIA Isaac Sim & Isaac Lab', 'Multi-agent RL (DDQN, QMIX, GAT)', 'VLM / VLA, GR00T', 'Kinematics, IK/FK, MPC', 'Motion planning (RRT, cuRobo)', 'ROS 2'] },
  { title: 'Engineering', icon: 'code', items: ['Python, C, C++, TypeScript', 'SQL, PostgreSQL', 'FastAPI, Docker, Git', 'Azure', 'n8n, Claude Code', 'Power BI'] },
  { title: 'Ways of working', icon: 'loop', items: ['Agile, SAFe', 'Jira, Figma', 'English C1', 'German A2', 'Hindi C2'] },
];

// Fallback list for GitHub repos (used if the API is unreachable at build time).
export const repoFallback = [
  { name: 'multiagent-reinforcement-learning-for-robotic-manipulation', description: 'Multi-agent reinforcement learning', language: 'Python' },
  { name: 'robotics-and-ai', description: 'Robotics leveraging AI, Reinforcement Learning, VLM, VLA and Physical AI', language: '' },
  { name: 'document-email-rag', description: 'Local RAG with Ollama + Email RAG', language: 'Python' },
  { name: 'AIPersonalTrainer', description: 'Personal AI Trainer — computer vision with OpenCV and MediaPipe: posture estimation, accuracy and rep counting.', language: 'Python' },
  { name: 'Classification-Brain-Tumor-using-CNN', description: 'Classification of Brain Tumor using CNN', language: 'Jupyter Notebook' },
  { name: 'GenomeDecoding', description: 'Genome sequence decoding', language: 'Python' },
  { name: 'Differential_Genes_Analysis', description: 'Differential genes analysis', language: 'HTML' },
  { name: 'ParallelProgrammingInC', description: 'Parallel Programming in C using MPI and OpenMP', language: 'C' },
  { name: 'StockPricePredictionRNN', description: "Stock price prediction using various RNN's", language: 'Jupyter Notebook' },
  { name: 'SmartTransporation', description: 'Smart transportation with machine learning models and performance comparison', language: 'Python' },
  { name: 'Autoencoder', description: 'Design an autoencoder', language: 'Jupyter Notebook' },
  { name: 'Entropy-MI', description: 'Shannon Entropy and Mutual Information', language: 'Jupyter Notebook' },
  { name: 'FuzzyLogic', description: 'Derive fuzzy logic, membership function and rules', language: 'Jupyter Notebook' },
  { name: 'CNN', description: 'Create a Convolutional Neural Network (CNN)', language: 'Python' },
  { name: 'SimpleNN', description: 'A simple feed-forward neural network using TensorFlow', language: 'Python' },
  { name: 'DroneBatteryVoltage', description: "Monitoring the status of Drone's battery voltage", language: 'Jupyter Notebook' },
  { name: 'IoTSensor', description: 'IoT sensors data processing for smart homes', language: 'Python' },
  { name: 'BlogWithRedis', description: 'Blog with Redis NoSQL Database', language: 'Python' },
];

// Repos highlighted first, with CV context.
export const featuredRepos: Record<string, { title: string; blurb: string; tags: string[] }> = {
  'multiagent-reinforcement-learning-for-robotic-manipulation': { title: 'Multi-Agent RL for Manipulation', blurb: 'Master thesis: heterogeneous multi-agent pick & place with DDQN sequencing and GAT + CVD reshuffling — 88.2% pick success.', tags: ['MARL', 'DDQN', 'GAT', 'Isaac Sim'] },
  'robotics-and-ai': { title: 'Robotics & AI', blurb: 'Humanoid and manipulator experiments: GR00T, whole-body control, MPC, cuRobo, RRT and perception with SAM 2.', tags: ['Physical AI', 'VLA', 'Humanoids'] },
  'document-email-rag': { title: 'Document & Email RAG', blurb: 'Local RAG system with Ollama, Llama 3 and vector embeddings for semantic search across documents and email.', tags: ['RAG', 'Ollama', 'Llama 3'] },
  AIPersonalTrainer: { title: 'AI Personal Trainer', blurb: 'Pose and landmark detection with OpenCV and MediaPipe: joint angles, posture correction and rep counting.', tags: ['Computer vision', 'MediaPipe'] },
  'Classification-Brain-Tumor-using-CNN': { title: 'Brain Tumour Detection', blurb: 'CNN-based MRI classification with TensorFlow, Keras and OpenCV, reaching an F1 score of 0.88.', tags: ['CNN', 'TensorFlow', 'Medical imaging'] },
};
