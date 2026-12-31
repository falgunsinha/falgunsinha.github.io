export type Card = { icon: string; title: string; sub: string; lines: string[]; pills?: [string, string][]; tool?: string; foot?: [string, string] };

export type Case = {
  slug: string;
  title: string;
  kind: string;
  status: string;
  lede: string;
  tech: string[];
  type: string;
  role: string;
  year: string;
  repo: string;
  art?: 'rag' | 'genome' | 'brain';
  image?: string;
  slides?: string;
  problem: { title: string; paras: string[]; user: string; build: string };
  decisions: { title: string; text: string }[];
  cut: string;
  refused: string;
  built: string[];
  cutList: string[];
  deferred: string[];
  evals?: { title: string; lead: string; shots: { src: string; alt: string; caption: string }[]; findings: string[][]; caveat: string };
  how: { title: string; paras: string[] };
  arch?: {
    left: { label: string; items: [string, string][] };
    steps: { t: string; s: string; llm?: boolean }[];
    below: { at: number; t: string; s: string };
    right: { label: string; items: [string, string][] };
    note: string;
  };
  flow?: { label: string; input: Card; steps: Card[]; review: Card; output: Card; caption: string };
  outcomes: { title: string; stats: [string, string][]; shipped: [string, string][]; claimed: [string, string][] };
  reflection: { title: string; items: [string, string][] };
};

export const cases: Case[] = [
  {
    slug: 'document-email-rag',
    title: 'Document and Email RAG',
    kind: 'Personal project',
    status: 'Runs 100% locally',
    lede: 'A question-answering tool for your own files and mailboxes, built so that nothing leaves your machine: not the documents, not the emails, not the questions.',
    tech: ['RAG', 'Vector Database', 'Ollama', 'Llama 3', 'mxbai-embed-large', 'PyTorch', 'PyPDF2', 'IMAP'],
    type: 'Personal project · Local GenAI tool',
    role: 'Solo build: ingestion, retrieval, prompting, email collector',
    year: '2024',
    repo: 'https://github.com/falgunsinha/document-email-rag',
    art: 'rag',
    problem: {
      title: 'Answers from your own files, not from a model\'s memory.',
      paras: [
        'A general chatbot has never seen your contracts, bank letters or email threads. Asked about them it guesses, and sounds sure: that is hallucination. What it does know is frozen at its training date, so it is out of date by default. Keyword search, on the other side, misses the meaning.',
        'Retrieval fixes both by answering only from passages found in your current files. But most RAG demos send those files to a hosted LLM and a hosted vector database, which is a problem for private content, and they ignore that "and the second one?" means nothing without the conversation before it.',
      ],
      user: 'Point it at a PDF, a text file or a few months of email. Ask in plain language what the landlord said about the deposit, and get an answer from the matching passages, on your own laptop.',
      build: 'Show that a useful RAG assistant can run end to end on one machine: local embeddings, local retrieval, local generation. Every choice follows from keeping the data at home.',
    },
    built: ['Upload for PDF, TXT and JSON files', 'Sentence-aware chunking, under 1,000 characters', 'Local embeddings with mxbai-embed-large', 'Cosine-similarity retrieval on a PyTorch tensor', 'Query rewriting from chat history (document chat)', 'Embedding cache with a clear-cache flag (email chat)', 'Gmail and Outlook collector over IMAP', 'Email cleaning: quote marks, links, dividers, HTML', 'YAML config for model, top-k and file paths (email chat)'],
    cutList: ['Cloud LLM or embedding API', 'Hosted vector database', 'Web or desktop chat interface', 'Re-ranker and hybrid search'],
    deferred: ['Source citations inside the answer', 'Retrieval evaluation set', 'Incremental indexing', 'Sender and date filters at query time'],
    evals: {
      title: 'Does retrieval help the answer?',
      lead: 'Eval was run on public datasets: SQuAD for documents and EnronQA for emails.',
      shots: [
        { src: 'media/img/case/rag-eval-a.png', alt: 'Radar of answer quality for SQuAD with three passages and with none (closed book)', caption: 'Answer quality on SQuAD, with and without retrieval.' },
        { src: 'media/img/case/rag-eval-b.png', alt: 'Line chart of precision and recall at k for Enron emails', caption: 'Precision and recall on emails, for k from 1 to 10.' },
        { src: 'media/img/case/rag-eval-c.png', alt: 'ROC curves of the top-1 similarity score for SQuAD and Enron', caption: 'ROC of the top-1 similarity score.' },
      ],
      findings: [
        ['Answer quality:', 'with three passages, correctness rises from 26% to 74%, groundedness from 36% to 75% and brevity from 45% to 74%. Relevancy barely moves (83% to 84%).'],
        ['Retrieval:', 'on emails, precision falls from 74% at k=1 to 25% at k=7 while recall rises from 31% to 64%.'],
        ['Confidence:', 'the top-1 similarity score only weakly flags a missed passage (AUROC 0.64 on SQuAD, 0.68 on emails).'],
      ],
      caveat: 'Correctness: share of the gold answer\'s words found in the reply. Groundedness: share of answer words found in the passages. Brevity: 1 minus words/100. Relevancy: question-to-answer embedding similarity. Context recall: the right passage is in the top k. No judge model. 100 questions per series; 3,036 SQuAD and 1,118 email questions for the ROC. Models: nomic-embed-text and Llama 3.2 3B.',
    },
    decisions: [
      { title: 'Keep every step on the machine', text: 'Embeddings and answers both come from models served by Ollama on localhost. The client is the standard OpenAI SDK pointed at that endpoint, so there is no API key, no per-token cost, and the model swaps with one flag.' },
      { title: 'Rewrite follow-ups before searching', text: 'In the document chat, Llama 3 turns a follow-up like "and the second one?" into a standalone query from the last two messages. That rewritten text is what gets embedded. A variant without rewriting sits alongside it.' },
      { title: 'A plain vector store, not a database', text: 'Chunks live one per line in a vault file and the embeddings sit in one PyTorch tensor. Retrieval is a single cosine-similarity call. At personal scale there is nothing to install, run or secure.' },
      { title: 'One vault for documents and email', text: 'Email is pulled over IMAP from Gmail and Outlook, cleaned, and cut into the same sentence-aware chunks as a PDF. After that, retrieval does not care where a passage came from.' },
    ],
    cut: 'A hosted vector database, any cloud LLM, a web interface, re-ranking and hybrid search. The first two would break the local-only promise. The rest were left out to see where plain cosine similarity falls short first.',
    refused: 'Answer faithfulness and any leaderboard score. The only judges I could run locally failed their own check, and the benchmark runs are small. Answers do not cite sources; the retrieved passages are printed above them instead.',
    how: {
      title: 'Two LLM calls. Everything else is plain Python.',
      paras: [
        'Ingestion turns every source into short passages, one per line. PDFs are read with PyPDF2 and split on sentence boundaries into chunks under 1,000 characters. Email goes through a collector that logs in over IMAP, optionally filters by keyword and date, converts HTML to text with BeautifulSoup, and strips quote markers, links and divider lines, keeping only ASCII. Each passage is embedded with mxbai-embed-large through Ollama. The email chat caches the vectors in JSON, and rebuilding the cache is one flag; the document chat embeds the vault again at every start.',
        'Asking is where Llama 3 is used, twice. In the document chat, from the second turn, it first rewrites the question into a standalone one. The question is then embedded and compared with every stored vector by cosine similarity. The top passages (three in the document chat, seven by default in the email chat) go to Llama 3 with the question, and are printed before the answer so you can see what the model was given. Retrieval, cleaning and file handling are deterministic code, so when an answer is wrong, the printed passages show whether retrieval or generation was at fault.',
      ],
    },
    arch: {
      left: { label: 'Data in', items: [['Documents', 'PDF · TXT · JSON'], ['Emails', 'Gmail · Outlook'], ['Chat history', 'Last 2 messages']] },
      steps: [
        { t: 'Prepare', s: 'Clean, chunk, embed' },
        { t: 'Rewrite', s: 'Standalone query', llm: true },
        { t: 'Retrieve', s: 'Cosine, top-k' },
        { t: 'Answer', s: 'Llama 3 on the passages', llm: true },
      ],
      below: { at: 3, t: 'Vector store', s: 'Vault · JSON cache' },
      right: { label: 'Output', items: [['Answer', 'Terminal chat'], ['Context', 'Passages shown']] },
      note: 'Llama 3 is called twice per question: to rewrite it and to answer it. Chunking, embedding, retrieval and file handling are plain Python.\nNothing leaves your machine, and the printed passages show which stage went wrong.',
    },
    outcomes: {
      title: 'A complete, private RAG assistant that runs locally.',
      stats: [['0→1', 'Solo build: ingestion, retrieval, prompting and the email collector'], ['100%', 'Local: embeddings, search and answers, with no cloud API'], ['5', 'Source types: PDF, TXT, JSON, Gmail and Outlook']],
      shipped: [
        ['Document chat', 'over PDFs, text and JSON files, with query rewriting for follow-ups'],
        ['Email chat', 'over Gmail and Outlook with keyword and date filters, an embedding cache and a YAML config'],
        ['Visible context:', 'the retrieved passages are printed before every answer'],
        ['Open source', 'on GitHub, with credentials kept in a local .env file'],
      ],
      claimed: [
        ['Not claiming accuracy.', 'The tests are small and use substitute models. Real quality depends on your files and the size of the local model.'],
        ['Not claiming strict grounding.', "The document chat's prompt lets Llama 3 add outside knowledge, so an answer can go beyond the passages."],
        ['Not claiming speed or scale.', 'The whole vault sits in memory as one tensor, and I have not measured speed on large mailboxes. It is built for personal collections.'],
        ['Not a finished product.', 'It is a single-user command-line tool, and answers do not cite their sources yet.'],
      ],
    },
    reflection: {
      title: "What I'd do differently. What I'd keep. What transfers.",
      items: [
        ['Measure retrieval before tuning prompts.', 'I built it judging results by eye and only measured afterwards. Questions with known answers show whether a failure comes from the chunks or the model, and make top-k a measured choice.'],
        ['Run the pipeline and read what it stores.', 'Reading the stored chunks showed sentences glued together without a space ("2023.Hello"). The email cleaner also keeps only ASCII, which drops umlauts. Both are easy fixes I only found by looking.'],
        ['Rewriting is cheap insurance for chat.', 'One short call turns "and the second one?" into a query that can actually be searched. Any retrieval chat that allows follow-up questions needs a step like this.'],
        ['Local is a trade-off to design for.', 'A small local model is less forgiving than a hosted one, so grounding matters more. The printed context lets the reader judge the answer, and I would tighten the document chat prompt.'],
        ['Treat privacy as a design input.', 'Credentials in a .env file, no outbound calls and visible context were easy to build in from the first script. Added later, they would have meant reworking the pipeline.'],
      ],
    },
  },
  {
    slug: 'ai-personal-trainer',
    title: 'AI Personal Trainer',
    kind: 'Academic project',
    status: 'Runs live on a webcam',
    lede: 'A workout coach that watches you through a webcam, measures your joint angles to judge your posture, and counts a rep only when the movement is fully completed within the angle limits.',
    tech: ['OpenCV', 'MediaPipe', 'NumPy', 'Computer Vision', 'Python'],
    type: 'Academic project · Master\'s in AI and Data Science',
    role: 'Student build: capture, pose detection, angle maths, rep logic, overlay',
    year: '2024',
    repo: 'https://github.com/falgunsinha/AIPersonalTrainer',
    slides: 'media/docs/ai-personal-trainer.pdf',
    image: 'media/img/ai-personal-trainer.png',
    problem: {
      title: 'A trainer who counts for you and watches your joints.',
      paras: [
        'Training alone means nobody checks your posture or counts your reps. A bent back or a half squat goes unnoticed, counting by hand drifts once you get tired, and a video only helps after the set is over.',
        'Modern pose models can already find a body in a video frame. For this master\'s course project the question was how little it takes to turn those body points into a trainer: joint angles that show whether your posture is right, and a rep that counts only when the movement meets the angle criteria from start to finish.',
      ],
      user: 'Stand in front of a webcam and do bicep curls, shoulder presses or squats. The skeleton and the joint angles appear on the video while you move, and a rep is counted only after a full, correct movement.',
      build: 'Show that a pre-trained pose model plus plain geometry is enough for live workout tracking: no data collection, no model training, and everything running on one laptop.',
    },
    decisions: [
      { title: 'Use a pre-trained pose model', text: 'MediaPipe Pose returns 33 body landmarks per frame, so there was nothing to label or train. The project is about what to do with the points, and the model is open source and runs on phones as well as laptops.' },
      { title: 'Use joint angles, not raw coordinates', text: 'The angle between three points, such as shoulder, elbow and wrist, does not change with how far you stand from the camera. One small helper measures the elbow, shoulder and knee alike.' },
      { title: 'Count a rep on a stage change, not a threshold', text: 'Each exercise keeps a stage, up or down. A rep is counted only when the stage flips after a full movement, so a shaky angle near a limit cannot count twice.' },
      { title: 'Tell a press from a curl by the shoulder', text: 'Both bend the elbow. If the angle at the shoulder (elbow, shoulder, hip) is above 60 degrees the arm is raised and the movement counts as a press, otherwise as a curl.' },
    ],
    cut: 'Training my own model, a web or phone app, saved workout history and form scores. A pre-trained model and fixed rules kept the whole project to one small Python program.',
    refused: 'Counting accuracy and spoken or written posture corrections. The repository has no test against hand-counted sets, so I quote no accuracy figure. Posture is judged through the angle limits that gate each rep; the screen shows the angles but sends no message when you leave them.',
    built: ['Live webcam capture with OpenCV', 'Pose detection with MediaPipe, 33 landmarks', 'Angle helper in NumPy', 'Rep counting for curl, press and squat', 'Skeleton, angles and rep boxes drawn on the video', 'One start script and a requirements file'],
    cutList: ['Own trained model', 'Form scoring and correction', 'Saved workout history', 'Phone or web app'],
    deferred: ['Both sides of the body', 'Yoga and pilates poses', 'Landmark visibility checks', 'Accuracy test on hand-counted sets'],
    how: {
      title: 'A pre-trained pose model, three angles and a few rules.',
      paras: [
        'Each frame from the webcam is read with OpenCV, converted from BGR to RGB and passed to MediaPipe Pose, which returns 33 body landmarks. Detection and tracking both need a confidence of 0.5. Only six landmarks on the left side are used: shoulder, elbow, wrist, hip, knee and ankle.',
        'NumPy turns those points into angles. The angle at the middle point comes from the arctangent of the two segments and is folded into the range 0 to 180 degrees. Three are tracked: the elbow, the shoulder and the knee.',
        'A few rules do the counting. For curls and presses the elbow counts as down above 160 degrees and up below 30, and the shoulder angle decides which of the two it is. For squats the knee is up above 160 degrees and down below 90, and a rep is counted when it goes down. OpenCV then draws the skeleton, the angles and a box with the reps and stage of each exercise. Press q to quit; nothing is saved.',
      ],
    },
    flow: {
      label: 'AI pipeline',
      caption: 'Fig. 01: Webcam frame → pose → angles → reps → live overlay',
      input: { icon: 'camera', title: 'Webcam capture', sub: 'You move in front of the camera', lines: ['Live video frames', 'BGR → RGB'], foot: ['Runs locally', 'lime'] },
      steps: [
        { icon: 'pose', title: 'Detect pose', sub: 'MediaPipe Pose', lines: ['33 landmarks per frame', 'Six left-side points used'], tool: 'Pre-trained' },
        { icon: 'angle', title: 'Measure angles', sub: 'NumPy', lines: ['Elbow, shoulder, knee', 'Folded to 0–180°'], tool: 'Angle helper' },
        { icon: 'reps', title: 'Count reps', sub: 'Stage rules', lines: ['Curl: 160° / 30°', 'Shoulder > 60° = press', 'Squat: 160° / 90°'], pills: [['CURL', 'green'], ['PRESS', 'blue'], ['SQUAT', 'amber']], tool: 'Stage logic' },
      ],
      review: { icon: 'screen', title: 'Live overlay', sub: 'OpenCV window', lines: ['Skeleton on video', 'Angles and reps', 'Stage per exercise'], tool: 'OpenCV window' },
      output: { icon: 'check', title: 'Rep counts', sub: 'Per exercise', lines: ['Bicep curls', 'Shoulder presses', 'Squats'], foot: ['Nothing stored', 'lime'] },
    },
    outcomes: {
      title: 'A working live rep counter on a webcam.',
      stats: [['3', 'Exercises counted: bicep curl, shoulder press and squat'], ['6', 'Landmarks used out of the 33 the model returns'], ['0', 'Training data or model training needed']],
      shipped: [
        ['Live rep counter', 'for three exercises, with the up or down stage on screen'],
        ['Skeleton and angle overlay', 'drawn on the webcam feed in real time, so posture can be judged as you move'],
        ['One-step start:', 'a script installs the three packages and launches the app'],
        ['Open source', 'on GitHub, with a 17-slide project presentation'],
      ],
      claimed: [
        ['Not claiming counting accuracy.', 'There is no test against hand-counted sets, and the thresholds were set by eye. A comment in the code notes that 90 degrees for squats is chosen to be lenient.'],
        ['Not claiming full posture correction.', 'The angle limits decide whether a rep counts, and the angles are on screen. It does not yet tell you in words what to fix.'],
        ['Not claiming robustness.', 'It follows the left side of one person, positions its angle labels for a 640 by 480 frame, and shows the plain video when no pose is found. The presentation lists several people in frame as a known weakness.'],
        ['Not a finished product.', 'It is a desktop script with no saved history, no sound and no app.'],
      ],
    },
    reflection: {
      title: "What I'd do differently. What I'd keep. What transfers.",
      items: [
        ['Measure accuracy early.', 'The first slide lists measuring accuracy as a goal, but counting was judged by eye. A few videos with hand-counted reps would show where 160, 90 and 30 degrees fail and turn them into measured choices.'],
        ['A stage beats a threshold.', 'Counting only when the stage flips stops one jittery movement from counting twice. Any repetition counter needs a state, not just a line to cross.'],
        ['Close the loop on posture.', 'Posture correction was the aim, but today the angles only decide whether a rep counts. A next step is a healthy angle range per exercise and a message when you leave it.'],
      ],
    },
  },
];
