// All copy below is taken from the CV (Falgun_cv.pdf) and the LinkedIn profile.

export const profile = {
  name: 'Falgun Kumar Sinha',
  location: 'Munich, Germany',
  openTo: 'Open to AI, Machine Learning & Data Product Management roles',
  email: 'falgun.sinha@gmail.com',
  linkedin: 'https://www.linkedin.com/in/falgun-sinha/',
  github: 'https://github.com/falgunsinha',
  cv: 'Falgun_cv.pdf',
  // LinkedIn headline
  headlineRoles: ['AI Product Manager / Product Owner', 'GenAI', 'RAG', 'Agentic Workflow Automation', 'Machine Learning', 'Data & AI'],
  // From the LinkedIn "About" section
  tagline: 'Helping companies use emerging technologies to build intelligent solutions which are production grade and deliver business value.',
  // CV summary
  summary:
    'AI Product Manager with 15 years of experience in technology, AI, data analytics and software engineering. Hands-on in delivering business value using Generative AI, LLMs, multi agents, machine learning and data-driven solutions, such as implementation of a RAG-enabled GenAI chatbot. Expert in managing agile development teams.',
};

// Years derived from the experience dates on the CV.
export const stats = [
  { value: 15, suffix: '+', label: 'Years in tech, AI & Data' },
  { value: 4, suffix: '+', label: 'Years in Product Management' }, // Capgemini Dec 2018 – Wipro Mar 2023
  { value: 10, suffix: '+', label: 'Years in Data Analytics' }, // Geodesic Aug 2011 – Capgemini Sep 2022
];

// LinkedIn "About"
export const about = {
  lead: 'I work at the juncture of Artificial Intelligence, product development and business transformation.',
  paragraphs: [
    'For over 15 years, I have brought business and technical thinking together to build the use cases that implement AI products in production. My previous work in AI, product management, machine learning and data analytics included solutions for industrial automation, e-commerce, manufacturing and financial services. More recently, I have specialised in LLMs, Generative AI, RAG, multi-agent systems, intelligent automation and robotics.',
    'I am enthusiastic about building a strong connection between business and technology, identifying, and implementing innovative solutions that can generate value with AI, translating business requirements into product ideas, setting vision and strategy and working across teams to develop operational and secure products.',
    'I am currently exploring the impact of LLMs, autonomous AI agents, orchestration and intelligent systems on enterprise applications, digital products, business processes and decision making.',
  ],
  focus: ['Generative AI', 'LLMs', 'RAG', 'Multi-Agent Systems', 'Machine Learning', 'Data Analytics'],
};

export type Job = { company: string; role: string; period: string; place: string; points: string[] };

// CV "Professional experience"
export const experience: Job[] = [
  {
    company: 'Krones AG',
    role: 'AI Research & Development (Internship & Master Thesis)',
    period: '06/2025 – 08/2026',
    place: 'Neutraubling, Germany',
    points: [
      'Development of robotics and AI solutions for robots comprising kinematic modelling, motion planning and obstacle avoidance',
      'Research and evaluation of LLMs, VLM, VLA and Multi-agent reinforcement learning models for humanoid robots',
      'Building simulation for industrial automation and robotics using NVIDIA Isaac Sim and Isaac Lab',
    ],
  },
  {
    company: 'Wipro Limited',
    role: 'Product Manager',
    period: '09/2022 – 03/2023',
    place: 'Mumbai, India',
    points: [
      'Creation and execution of product roadmap, go-to-market strategy and backlog prioritisation, including writing user stories',
      'Owning the development of RAG based Generative AI chatbot to automate order support',
      'Driving the adoption of GenAI capabilities in customer experience (CX) practice',
    ],
  },
  {
    company: 'Capgemini',
    role: 'Product Manager',
    period: '12/2018 – 09/2022',
    place: 'Mumbai, India',
    points: [
      'Managing the product lifecycle and prioritising features for the Data Science team',
      'Coordinating the development of AI driven personalisation and recommendation engine for e-commerce',
      'Enabling machine learning based forecasting for sales, customer acquisition and churn rate',
      'Implementation of analytics for tens of thousands of social media interactions, KPIs on customer preferences and trends',
    ],
  },
  {
    company: 'NuFuture Digital (India) Ltd',
    role: 'Team Lead',
    period: '10/2014 – 12/2018',
    place: 'Mumbai, India',
    points: [
      'Leading a team of 11 software developers and QA engineers, defining and executing project plans',
      'Design of ELT processes in SAP HANA for marketing, CRM and sales data to enable sales and demand forecasting',
      'Automation of SAP BI visualisation and KPIs reporting such as Revenue Growth Rate, Customer Lifetime Value',
    ],
  },
  {
    company: 'Providian Global Solutions',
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
    role: 'Software Engineer',
    period: '08/2011 – 06/2013',
    place: 'Mumbai, India',
    points: [
      'Integration and processing of customers, accounts, financial transaction and payment data from enterprise data sources',
      'Analysis of datasets and creation of SAP BI dashboards and reports for revenue forecasting and financial products planning',
      'Automation of forecasting reports distribution to management and C-level',
    ],
  },
  {
    company: 'ICICI Bank Limited',
    role: 'Software Engineer',
    period: '09/2008 – 07/2011',
    place: 'Mumbai, India',
    points: [
      'Development of HR and payroll functionalities in PeopleSoft HRMS using PeopleCode, C and SQL',
      'Automation of salary, leave, loan management & credit reporting for over 79K employees',
    ],
  },
];

// CV "Projects" (repos linked where they exist on GitHub)
export type Project = { title: string; period: string; points: string[]; repo?: string };

export const thesis: Project = {
  title: 'Master Thesis: Multi-agent Reinforcement Learning',
  period: '09/2025 – 02/2026',
  points: [
    'Design and development of a heterogeneous multiagent model for pick and place by robots',
    'Implementation of Double Deep Q-Networks (DDQN) for optimal pick sequencing',
    'Algorithm development to replace QMIX & MLP architecture with GAT & CVD for reshuffling with 88.2% pick success',
  ],
  repo: 'https://github.com/falgunsinha/multiagent-reinforcement-learning-for-robotic-manipulation',
};

export const projects: Project[] = [
  {
    title: 'Document and Email RAG',
    period: '08/2024 – 10/2024',
    points: [
      'Building a RAG system using Ollama, Llama 3 and vector embeddings for semantic search',
      'Extracting relevant information from documents as well as emails',
    ],
    repo: 'https://github.com/falgunsinha/document-email-rag',
  },
  {
    title: 'AI Personal Trainer',
    period: '04/2024 – 07/2024',
    points: [
      'Development of an AI personal trainer using computer vision, OpenCV and MediaPipe',
      'Processing video frames, pose and landmark detection on the body while working out',
      'Analysis of joint angle, posture correction and tracking number of repetitions',
    ],
    repo: 'https://github.com/falgunsinha/AIPersonalTrainer',
  },
  {
    title: 'Brain Tumour Detection',
    period: '10/2023 – 12/2023',
    points: [
      'Implementation of CNN based MRI classification model to detect brain tumour',
      'Used TensorFlow, Keras, OpenCV, Scikit-learn and Imutils reaching an F1 score of 0.88',
    ],
    repo: 'https://github.com/falgunsinha/Classification-Brain-Tumor-using-CNN',
  },
];

// LinkedIn "Education"
export const education = [
  {
    school: 'Deggendorf Institute of Technology, Germany & University of South Bohemia, Czech Republic',
    degree: "Master's degree, Artificial Intelligence and Data Science (Joint degree)",
    period: '2023 – 2026',
    lines: [
      'Relevant coursework: Machine Learning, Deep Learning, Neural Networks, Computer Vision, LLM, Generative AI, Data Analytics',
      'Master Thesis: Multi-Agent Reinforcement Learning for Robotic Manipulation',
    ],
  },
  {
    school: 'SRM University, India',
    degree: 'Bachelor of Technology, Computer Science & Engineering',
    period: '2004 – 2008',
    lines: [
      'Relevant coursework: Data Structures, Programming in C, C++, Java, Artificial Intelligence, Artificial Neural Networks, Probabilistic Theory, Linear Algebra, Numerical Methods, Database Management Systems',
    ],
  },
];

// LinkedIn "Licenses & certifications"
export const certifications = [
  { name: 'Certified SAFe® 6 Product Owner/Product Manager', by: 'Scaled Agile, Inc.', date: 'Mar 2024', url: 'https://www.credly.com/badges/12241525-eecb-4772-9c33-4f77a76689e6/linked_in_profile' },
  { name: 'Agile Software Development', by: 'Coursera', date: 'Dec 2021', url: 'https://www.coursera.org/account/accomplishments/certificate/MSJAER4FJYHW' },
  { name: 'Agile with Atlassian Jira', by: 'Coursera', date: 'Nov 2020', url: 'https://coursera.org/verify/YUGM84WR2CV9' },
  { name: 'SAP Commerce Cloud Business User', by: 'SAP', date: 'Oct 2020', url: 'https://www.credly.com/badges/6702a876-5e30-4837-87d4-f95282ed4a87/' },
  { name: 'Derivatives Market - Dealers Module', by: 'NSE India', date: 'Jun 2010' },
];

// LinkedIn "Courses"
export const courses = [
  { name: 'AWS Machine Learning', by: 'Associated with Wipro' },
  { name: 'Fundamentals of Banking and Finance', by: 'Associated with ICICI Bank' },
];

// CV "Achievements" / LinkedIn "Honors & awards"
export const achievements = [
  { title: 'Virtual Try-on', year: '2022', text: '“Virtual Try-on” suggested by me got implemented by one of the renowned French clients in Beauty and Personal care' },
  { title: 'Capgemini Ideathon', year: '2021', text: 'AI-powered “Smart Catalogue” idea proposed by me got shortlisted in top 15 ideas among 115 during Capgemini’s Ideathon – 2021' },
  { title: 'IIT-JEE 2004', year: '2004', text: 'Qualified in screening test of IIT-JEE 2004 (Indian Institute of Technology – Joint Entrance Exam)' },
  { title: 'AIEEE 2004', year: '2004', text: 'Qualified AIEEE 2004 (All India Engineering Entrance Examination)' },
];

// CV "Skills"
export const capabilities = [
  { title: 'Product Management', items: ['Product Vision, Product Roadmaps', 'Backlog Management & Prioritisation', 'Stakeholder Management', 'Go-to-market strategy', 'User Stories & Acceptance Criteria', 'Zero-to-one Development, KPIs'] },
  { title: 'AI & Machine Learning', items: ['Large Language Models (LLMs)', 'Retrieval-Augmented Generation (RAG)', 'Model Training and Evaluation', 'Conversational AI, MCP', 'Multi-Agent Systems, Fine-tuning'] },
  { title: 'Programming & Data', items: ['Python, C, C++, TypeScript', 'SQL, PostgreSQL', 'NumPy, Pandas, scikit-learn, TensorFlow, PyTorch, PySpark', 'LangChain, LlamaIndex, HuggingFace'] },
  { title: 'Tools & Methods', items: ['Git, Docker, Azure, Fast API, n8n, Claude Code, Power BI', 'Jira, Figma, Agile, SAFe'] },
  { title: 'Languages', items: ['English: C1', 'German: A2', 'Hindi: C2'] },
];

// Robotics media from github.com/falgunsinha/robotics-and-ai — titles are the original file names.
export type Media = { file: string; title: string; group: 'Humanoid' | 'Manipulator'; type: 'video' | 'image' };
const m = (group: Media['group'], file: string, title: string): Media => ({ group, file, title, type: file.endsWith('.mp4') ? 'video' : 'image' });

export const roboticsIntro = 'Robotics leveraging AI, Reinforcement Learning, VLM, VLA and Physical AI'; // repo description
export const roboticsRepo = 'https://github.com/falgunsinha/robotics-and-ai';

export const robotics: Media[] = [
  m('Humanoid', 'humanoid_videos_isaac-gr00t-nut-pouring.mp4', 'Isaac GR00T nut pouring'),
  m('Humanoid', 'humanoid_videos_gr00t_pick_and_place.mp4', 'GR00T pick and place'),
  m('Humanoid', 'humanoid_videos_pick_and_place_2.mp4', 'Pick and place'),
  m('Humanoid', 'humanoid_videos_walk_pick_place_humanoid.mp4', 'Walk, pick, place humanoid'),
  m('Humanoid', 'humanoid_videos_walk_depth_camera_avoid_obstacle.mp4', 'Walk, depth camera, avoid obstacle'),
  m('Humanoid', 'humanoid_videos_walk_pointa_b.mp4', 'Walk point A to B'),
  m('Humanoid', 'humanoid_videos_walk_turn_back.mp4', 'Walk, turn back'),
  m('Humanoid', 'humanoid_videos_walking.mp4', 'Walking'),
  m('Humanoid', 'humanoid_videos_run.mp4', 'Run'),
  m('Humanoid', 'humanoid_videos_backflip.mp4', 'Backflip'),
  m('Humanoid', 'humanoid_videos_wbc_pink_ik.mp4', 'WBC Pink IK'),
  m('Humanoid', 'humanoid_videos_ik_fk_pinocchio.mp4', 'IK FK Pinocchio'),
  m('Humanoid', 'humanoid_videos_mpc_crocoddyl.mp4', 'MPC Crocoddyl'),
  m('Humanoid', 'humanoid_videos_humanoid_robot_arm_motion.mp4', 'Humanoid robot arm motion'),
  m('Humanoid', 'humanoid_img_foundation_pose.png', 'Foundation pose'),
  m('Humanoid', 'humanoid_img_sam2_masks_overlay.png', 'SAM2 masks overlay'),
  m('Humanoid', 'humanoid_img_depth_vis.png', 'Depth vis'),
  m('Manipulator', 'manipulator_videos_ddqn_mgat_decision_making_reshuffling.mp4', 'DDQN mGAT decision making reshuffling'),
  m('Manipulator', 'manipulator_videos_ddqn_rrt_decision_making_path_planning.mp4', 'DDQN RRT decision making path planning'),
  m('Manipulator', 'manipulator_videos_isaacsim_ddqn_object_selection.mp4', 'Isaac Sim DDQN object selection'),
  m('Manipulator', 'manipulator_videos_lidar_depthcamera_rrt_dynamicobstacleavoidance.mp4', 'LiDAR, depth camera, RRT dynamic obstacle avoidance'),
  m('Manipulator', 'manipulator_videos_curobo_path_planning_obstacle_avoidance.mp4', 'cuRobo path planning obstacle avoidance'),
  m('Manipulator', 'manipulator_videos_pickandplace_obstacle_avoidance.mp4', 'Pick and place obstacle avoidance'),
  m('Manipulator', 'manipulator_videos_picknplace_ur10_surface_gripper.mp4', 'Pick n place UR10 surface gripper'),
  m('Manipulator', 'manipulator_videos_picknplace.mp4', 'Pick n place'),
  m('Manipulator', 'manipulator_videos_ros2_integration.mp4', 'ROS2 integration'),
  m('Manipulator', 'manipulator_videos_lidar.mp4', 'LiDAR'),
  m('Manipulator', 'manipulator_videos_rgbd_depth_camera_view.mp4', 'RGBD depth camera view'),
  m('Manipulator', 'manipulator_img_saugripper.png', 'Saugripper'),
  m('Manipulator', 'manipulator_img_depth_camera_sensor.png', 'Depth camera sensor'),
  m('Manipulator', 'manipulator_img_lidar_sensor.png', 'LiDAR sensor'),
];
