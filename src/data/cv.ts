// Content of the CV PDF (public/media/docs/Falgun_cv.pdf), kept in the same order.
export const cv = {
  name: 'Falgun Kumar Sinha',
  summary:
    'AI product manager and builder with 15 years in enterprise AI and software. Designs and ships AI systems inside complex organisations, from problem discovery to architecture, implementation, and production deployment. Specialises in enterprise AI transformation and agentic AI systems, with a background in e-commerce and finance where the cost of getting it wrong is real.',
  skills: [
    'Product Strategy', '0-to-1 Product Development', 'Backlog Management', 'Stakeholder Management', 'Go-to-Market, A/B Testing', 'SAFe, Jira, Figma',
    'LLMs, RAG, Vector Databases, MCP', 'Agentic Workflows, Prompt Engineering', 'Model Evaluation, EU AI Act', 'TensorFlow, scikit-learn, PyTorch',
    'PySpark, LangChain, LangGraph', 'Python, FastAPI, PostgreSQL', 'TypeScript, React', 'Docker, Azure, MLOps, n8n, Claude Code',
    'Robotics, Physical AI, ROS 2', 'WBC, MPC, SAM 2', 'English: C1, German: A2, Hindi: C2',
  ],
  education: [
    { school: 'Deggendorf Institute of Technology, Germany', school2: 'University of South Bohemia, Czech Republic', period: '2023 - 2026', degree: 'Master of Science', field: 'Artificial Intelligence and Data Science (Joint Degree)' },
    { school: 'Institute for Technology and Management, India', period: '2014 - 2015', degree: 'Master of Business Administration', field: 'General Management (Part-time)' },
    { school: 'SRM University, India', period: '2004 - 2008', degree: 'Bachelor of Technology', field: 'Computer Science and Engineering' },
  ],
  certifications: [
    ['SAFe 6 Product Owner/Product Manager', 'Scaled Agile Inc. · Mar 2024'],
    ['Agile Software Development', 'Coursera · Dec 2021'],
    ['Agile with Atlassian Jira', 'Coursera · Nov 2020'],
    ['SAP Commerce Cloud Business User', 'SAP · Oct 2020'],
    ['Derivatives Market - Dealers Module', 'NSE India · Jun 2010'],
  ],
  achievements: [
    'AI-powered “Smart Catalogue” idea proposed by me got shortlisted in top 15 ideas among 115 during Capgemini’s Ideathon – 2021',
    '“Virtual Try-on” suggested by me got implemented by one of the renowned French clients in Beauty and Personal care',
    'Qualified in screening test of IIT – JEE 2004 (Indian Institute of Technology, Joint Entrance Exam)',
    'Qualified AIEEE – 2004 (All India Engineering Entrance Examination)',
  ],
  personal: {
    address: 'Fallmerayerstrasse 29, 80796 Munich, Germany',
    phone: '015210774083',
    email: 'falgun.sinha@gmail.com',
    linkedin: 'linkedin.com/in/falgun-sinha',
    web: 'falgunsinha.github.io',
  },
  experience: [
    { company: 'Krones AG, Neutraubling, Germany', period: '06/2025 - 08/2026', role: 'AI Research & Development (Internship & Master Thesis)', points: [
      'Development of robotics and AI solutions comprising kinematic modelling, motion planning and obstacle avoidance',
      'Research and evaluation of LLMs, Physical AI, Vision Language Models and Vision Language Action for humanoid robots',
      'Building simulation for industrial automation and robotics using Python, Computer Vision and Multi-agent Reinforcement Learning',
    ] },
    { company: 'Wipro Limited, Mumbai, India', period: '09/2022 - 03/2023', role: 'Product Manager', points: [
      'Planning and execution of product roadmap, go-to-market strategy and backlog prioritisation',
      'Owning the development of a GenAI chatbot using GPT, order lookup & Elasticsearch to automate customer support',
      'Driving the adoption of GenAI capabilities in customer experience (CX) practice',
    ] },
    { company: 'Capgemini, Mumbai, India', period: '12/2018 - 09/2022', role: 'Product Manager', points: [
      'Leading the product lifecycle and prioritising features for e-commerce and omnichannel data science team',
      'Spearheading the development of AI-driven personalisation and recommendation engine for B2C and B2B SaaS',
      'Enabling machine learning based forecasting for sales, customer acquisition and churn rate',
      'Delivering analytics for tens of thousands of social media interactions, KPIs on customer preferences and trends',
    ] },
    { company: 'NuFuture Digital (India) Ltd, Mumbai, India', period: '10/2014 - 12/2018', role: 'Product Owner - Deputy Manager', points: [
      'Defining product roadmaps and prioritising backlog for digital wallet and payments, including writing user stories',
      'Launching analytics for sales and revenue forecasting based on Python, SQL and SAP BI',
      'Automation of SAP BI visualisation and KPIs reporting to management and C-level',
    ] },
    { company: 'Providian Global Solutions, Mumbai, India', period: '06/2013 - 09/2014', role: 'Senior Software Engineer', points: [
      'Building data ingestion and ETL pipelines in Infor ION for suppliers, products, logistics and CRM data',
      'Creation and visualisation of complex datasets and Infor BI dashboards for product planning and demand forecasting',
    ] },
    { company: 'Geodesic Limited, Mumbai, India', period: '08/2011 - 06/2013', role: 'Senior Software Engineer', points: [
      'Integration and transformation of customers, accounts, financial transaction and payment data for SAP BW data warehouse',
      'Analysis of datasets and creation of SAP BI dashboards and reports for revenue forecasting and financial products planning',
      'Automation of forecasting reports distribution to hundreds of stakeholders including senior management',
    ] },
    { company: 'ICICI Bank Limited, Mumbai, India', period: '09/2008 - 07/2011', role: 'Software Engineer', points: [
      'Development of HR and payroll functionalities in PeopleSoft HRMS using PeopleCode, C and SQL',
      'Automation of salary, leave, loan management & credit reporting for over 79K employees',
    ] },
  ],
  projects: [
    { title: 'Document and Email RAG', period: '08/2024 - 10/2024', points: [
      'Building a RAG system using Ollama, Llama 3 and vector embeddings for semantic search',
      'Extracting relevant information from documents as well as emails',
    ] },
    { title: 'AI Personal Trainer', period: '04/2024 - 07/2024', points: [
      'Development of an AI personal trainer using computer vision, OpenCV and MediaPipe',
      'Processing video frames, pose and landmark detection on the body while working out',
      'Analysis of joint angle, posture correction and tracking number of repetitions',
    ] },
    { title: 'Genome Sequence Decoding', period: '02/2024 - 03/2024', points: [
      'Conversion of FASTA files of 25 organisms to CSV for genomic sequence analysis',
      'Using Biopython for sequence parsing and calculating codon position-specific GC content and effective number of codons (ENc)',
      'Applying standardisation, dimensionality reduction and clustering using scikit-learn, StandardScaler, PCA and K-Means',
    ] },
    { title: 'Brain Tumour Detection', period: '10/2023 - 12/2023', points: [
      'Implementation of CNN based MRI classification model to detect brain tumour',
      'Using TensorFlow, Keras, OpenCV, scikit-learn and Imutils reaching an F1 score of 0.88',
    ] },
  ],
};
