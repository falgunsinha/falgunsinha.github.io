export const profile = {
  name: 'Falgun Kumar Sinha',
  location: 'Munich, Germany',
  openTo: 'Open to AI product roles',
  email: 'falgun.sinha@gmail.com',
  linkedin: 'https://www.linkedin.com/in/falgun-sinha/',
  github: 'https://github.com/falgunsinha',
  cv: 'Falgun_cv.pdf',
  
  headlineRoles: ['AI Product Manager', 'GenAI', 'RAG', 'Agents', 'Machine Learning', 'Data & AI'],
 
  tagline: 'AI solutions that bring business value and transformation',
  
  summary:
    'AI Product Manager with 15 years of experience in technology, AI, data analytics and software engineering. Hands-on in delivering business value using Generative AI, LLMs, multi agents, machine learning and data-driven solutions, such as implementation of a RAG-enabled GenAI chatbot. Expert in managing agile development teams.',
};

export type Stat = { value?: number; text?: string; label: string };
export const stats: Stat[] = [
  { value: 15, label: 'Years in Tech, AI & Data' },
  { value: 5, label: 'Years in Product Management' },
  { value: 7, label: 'Years in Data Analytics' },
  { text: 'SAFe', label: 'Certified since 2024' },
];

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

export type Project = {
  title: string;
  period: string;
  points: string[];
  repo?: string;
  video?: string; // shown muted, playing while in view
  image?: string;
  imageFit?: 'cover' | 'contain';
  backdrop?: boolean; // fill the frame with a blurred copy behind a contained image
  slides?: string; // PDF of the project presentation
};

export const thesis: Project = {
  title: 'Master Thesis: Multi-agent Reinforcement Learning',
  video: 'media/robotics/manipulator_videos_ddqn_mgat_decision_making_reshuffling.mp4', // robotics-and-ai repo
  slides: 'media/slides/multiagent-rl-thesis.pdf',
  period: '09/2025 – 02/2026',
  points: [
    'Design and development of a heterogeneous multiagent model for pick and place by robots',
    'Implementation of Double Deep Q-Networks (DDQN) for optimal pick sequencing',
    'Algorithm development to replace GRU & Qmix architecture with GAT & CVD for reshuffling with 88.2% pick success',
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
    image: 'media/ai-personal-trainer.png', // from the project presentation
    imageFit: 'contain',
    backdrop: true,
    slides: 'media/slides/ai-personal-trainer.pdf',
  },
  {
    title: 'Brain Tumour Detection',
    period: '10/2023 – 12/2023',
    points: [
      'Implementation of CNN based MRI classification model to detect brain tumour',
      'Used TensorFlow, Keras, OpenCV, Scikit-learn and Imutils reaching an F1 score of 0.88',
    ],
    repo: 'https://github.com/falgunsinha/Classification-Brain-Tumor-using-CNN',
    image: 'media/brain-tumour-architecture.jpg', // neural network architecture
    imageFit: 'contain',
  },
];

export const education: { level: string; degree: string; tag?: string; period: string; schools: { name: string; place: string; code: string }[] }[] = [
  {
    level: 'Master',
    degree: 'Master, Artificial Intelligence and Data Science',
    tag: 'Joint degree',
    period: '2023 – 2026',
    schools: [
      { name: 'Deggendorf Institute of Technology', place: 'Germany', code: 'DE' },
      { name: 'University of South Bohemia', place: 'Czech Republic', code: 'CZ' },
    ],
  },
  {
    level: 'Bachelor',
    degree: 'Bachelor, Computer Science and Engineering',
    period: '2004 – 2008',
    schools: [{ name: 'SRM University', place: 'India', code: 'IN' }],
  },
];

export const certifications = [
  { name: 'Certified SAFe® 6 Product Owner/Product Manager', by: 'Scaled Agile, Inc.', date: 'Mar 2024', url: 'https://www.credly.com/badges/12241525-eecb-4772-9c33-4f77a76689e6/linked_in_profile' },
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
  { title: 'Virtual Try-on', year: '2022', text: '“Virtual Try-on” suggested by me got implemented by one of the renowned French clients in Beauty and Personal care' },
  { title: 'Capgemini Ideathon', year: '2021', text: 'AI-powered “Smart Catalogue” idea proposed by me got shortlisted in top 15 ideas among 115 during Capgemini’s Ideathon – 2021' },
  { title: 'IIT-JEE 2004', year: '2004', text: 'Qualified in screening test of IIT-JEE 2004 (Indian Institute of Technology – Joint Entrance Exam)' },
  { title: 'AIEEE 2004', year: '2004', text: 'Qualified AIEEE 2004 (All India Engineering Entrance Examination)' },
];

export const capabilities = [
  { title: 'Product Management', items: ['Product Vision, Product Roadmaps', 'Backlog Management & Prioritisation', 'Stakeholder Management', 'Go-to-market strategy', 'User Stories & Acceptance Criteria', 'Zero-to-one Development, KPIs'] },
  { title: 'AI & Machine Learning', items: ['Large Language Models (LLMs)', 'Retrieval-Augmented Generation (RAG)', 'Model Training and Evaluation', 'Conversational AI, MCP', 'Multi-Agent Systems, Fine-tuning'] },
  { title: 'Programming & Data', items: ['Python, C, C++, TypeScript', 'SQL, PostgreSQL', 'NumPy, Pandas, scikit-learn, TensorFlow, PyTorch, PySpark', 'LangChain, LlamaIndex, HuggingFace'] },
  { title: 'Tools & Methods', items: ['Git, Docker, Azure, Fast API, n8n, Claude Code, Power BI', 'Jira, Figma, Agile, SAFe'] },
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
