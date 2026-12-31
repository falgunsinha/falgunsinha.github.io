// Guided tour steps; `open` expands the target <details> while the step is shown.
export type Step = { title: string; desc: string; target?: string; open?: boolean };

export const steps: Step[] = [
  {
    title: 'Quick tour',
    desc: 'A short walk down the page: who I am, my experience, the projects and how they work, my credentials and how to reach me. Watch it play, or step through at your own pace.',
  },
  {
    title: "Hello, I'm Falgun",
    desc: 'AI Product Manager with 15 years of experience in technology, AI, data analytics and automation, based in Munich and open to AI product roles.',
    target: '#hero',
  },
  {
    title: 'About me',
    desc: 'I work at the juncture of Artificial Intelligence, product development and business transformation, more recently specialising in LLMs, Generative AI, RAG, multi-agent systems and robotics.',
    target: '#about .container-x',
  },
  {
    title: 'Experience',
    desc: 'Diverse roles from ICICI Bank to Krones AG: software engineering, data and analytics, product ownership, AI product management and AI research, each with the skills it used.',
    target: '#experience-list',
  },
  {
    title: 'From idea to results',
    desc: 'Four hands-on projects with their pipelines. A fully local RAG over documents and emails, an AI trainer that counts reps from a webcam, genome sequence clustering and brain tumour detection from MRI scans.',
    target: '#projects article:nth-child(-n+4)',
  },
  {
    title: 'Master thesis',
    desc: 'Multi-agent reinforcement learning for robotic pick and place: DDQN for pick sequencing, and GAT & CVD in place of GRU & Qmix for reshuffling, reaching 88.2% pick success.',
    target: '#projects article:nth-child(5)',
  },
  {
    title: 'Robotics & AI',
    desc: 'Videos and images of humanoid and manipulator robots in simulation, from walking and whole-body control to perception and pick and place.',
    target: '#robotics',
    open: true,
  },
  {
    title: 'Credentials',
    desc: 'A joint Master’s in Artificial Intelligence and Data Science from Germany and the Czech Republic, an MBA in General Management, a Bachelor’s in Computer Science and Engineering, SAFe 6 and Agile certifications, achievements and courses.',
    target: '#credentials .container-x',
  },
  {
    title: 'Capabilities',
    desc: 'Product discovery to delivery, LLMs, RAG and machine learning, Python and TypeScript, MLOps tooling, robotics and Physical AI, and languages.',
    target: '#capabilities .container-x',
  },
  {
    title: "Let's connect",
    desc: 'Send a message right from this page, or reach me by email, LinkedIn or GitHub. Thanks for taking the tour!',
    target: '#contact .container-x',
  },
];
