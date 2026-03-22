import type { DialogueNode, Candidate, LegalEvent, MeetingFact } from "./store";
import { useGameStore } from "./store";

const FIRST_NAMES = ["Avery", "Blake", "Cameron", "Dakota", "Emerson", "Finley", "Gray", "Harper", "Indigo", "Jules", "Kai", "Logan", "Milan", "Nico", "Oakley", "Parker", "Quinn", "Reese", "Sage", "Tatum", "Uma", "Vale", "Wren", "Xander", "Yael", "Zara", "Rowan", "Skyler", "Phoenix", "Eden", "River", "Sloane", "Marlowe", "Lennox", "Drew"];
const LAST_NAMES = ["Sterling", "Volkov", "Okafor", "Tanaka", "Morales", "Lindgren", "Ashworth", "Delacroix", "Nakamura", "Petrov", "Abadi", "Cheng", "Ericsson", "Fontaine", "Gupta", "Holloway", "Ivanova", "Johansson", "Kowalski", "Laurent", "Mercer", "Navarro", "O'Brien", "Patel", "Rossi", "Singh", "Torres", "Ueda", "Voss", "Weber"];

const ROLES = [
  { name: "Senior Frontend Developer", skills: [["React", "TypeScript", "CSS"], ["Vue", "JavaScript", "Tailwind"], ["Angular", "TypeScript", "SCSS"]], salaryRange: [130000, 170000], expRange: [5, 10] },
  { name: "Backend Engineer", skills: [["Python", "Django", "PostgreSQL"], ["Node.js", "Express", "MongoDB"], ["Go", "gRPC", "Redis"]], salaryRange: [120000, 160000], expRange: [3, 8] },
  { name: "Product Designer", skills: [["Figma", "User Research", "Prototyping"], ["Sketch", "Design Systems", "A/B Testing"], ["Adobe XD", "Motion Design", "UX Writing"]], salaryRange: [100000, 150000], expRange: [2, 7] },
  { name: "DevOps Engineer", skills: [["Kubernetes", "Terraform", "CI/CD"], ["Docker", "AWS", "Jenkins"], ["Azure", "Ansible", "Monitoring"]], salaryRange: [140000, 180000], expRange: [4, 10] },
  { name: "Junior Developer", skills: [["JavaScript", "HTML", "CSS"], ["Python", "Flask", "SQL"], ["Java", "Spring", "REST"]], salaryRange: [65000, 90000], expRange: [0, 2] },
  { name: "QA Engineer", skills: [["Selenium", "Jest", "Cypress"], ["Playwright", "TestRail", "API Testing"], ["JUnit", "Appium", "Performance Testing"]], salaryRange: [90000, 130000], expRange: [2, 6] },
  { name: "Data Engineer", skills: [["Python", "Spark", "Airflow"], ["SQL", "dbt", "Snowflake"], ["Kafka", "Flink", "BigQuery"]], salaryRange: [130000, 170000], expRange: [3, 8] },
  { name: "Engineering Manager", skills: [["Leadership", "Agile", "Hiring"], ["OKRs", "1:1s", "Roadmapping"], ["Mentoring", "Cross-functional", "Budgeting"]], salaryRange: [160000, 200000], expRange: [8, 15] },
];

const RED_FLAG_POOL = ["gapInEmployment", "overconfident", "badReferences", "lacksExperience", "jobHopper", "salaryInflated", "liedOnResume", "poorCommunication", "cultureMismatch", "ghostedPrevious"];

const HIGHLIGHT_POOL = [
  "Scaled system to 1M users", "Published 3 tech blog posts", "Open source maintainer", "Conference speaker", "Led team of 12",
  "Built internal tooling platform", "Mentored 5 junior devs", "Zero-bug release streak", "Reduced page load by 60%", "Built CI/CD from scratch",
  "Patent holder", "Ex-FAANG engineer", "Y Combinator alum", "Remote team coordinator", "Implemented A/B testing framework",
  "Built real-time chat system", "Database migration expert", "Security audit specialist", "Startup founder (failed)", "Startup founder (acquired)",
  "Self-taught programmer", "PhD dropout", "Won company hackathon 3x", "Built accessibility-first UI", "Managed $2M budget",
  "Former teacher turned dev", "Contributed to React core", "Built GraphQL gateway", "Event-driven architecture expert", "Bootcamp graduate - top of class",
  "10x engineer (self-proclaimed)", "Part-time DJ", "Writes code poetry", "Has a rescue cat named Webpack", "Makes artisan coffee",
];

let candidateCounter = 100;

export function generateCandidates(count: number, week: number, roleFilter?: string, networkingBonus = false): Candidate[] {
  const actualCount = count + (networkingBonus ? Math.floor(Math.random() * 2) + 1 : 0);
  const candidates: Candidate[] = [];

  for (let i = 0; i < actualCount; i++) {
    candidateCounter++;
    const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
    const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
    const roleData = roleFilter
      ? ROLES.find((r) => r.name === roleFilter) || ROLES[Math.floor(Math.random() * ROLES.length)]
      : ROLES[Math.floor(Math.random() * ROLES.length)];
    const skillSet = roleData.skills[Math.floor(Math.random() * roleData.skills.length)];
    const exp = Math.floor(Math.random() * (roleData.expRange[1] - roleData.expRange[0])) + roleData.expRange[0];
    const salary = Math.floor(Math.random() * (roleData.salaryRange[1] - roleData.salaryRange[0])) + roleData.salaryRange[0];
    const numFlags = Math.random() < 0.3 ? (Math.random() < 0.5 ? 1 : 2) : 0;
    const flags: string[] = [];
    for (let f = 0; f < numFlags; f++) {
      const flag = RED_FLAG_POOL[Math.floor(Math.random() * RED_FLAG_POOL.length)];
      if (!flags.includes(flag)) flags.push(flag);
    }
    const numHighlights = Math.floor(Math.random() * 2) + 2;
    const highlights: string[] = [];
    for (let h = 0; h < numHighlights; h++) {
      const highlight = HIGHLIGHT_POOL[Math.floor(Math.random() * HIGHLIGHT_POOL.length)];
      if (!highlights.includes(highlight)) highlights.push(highlight);
    }
    const baseScore = exp * 8 + (flags.length === 0 ? 20 : -flags.length * 15) + Math.floor(Math.random() * 20);
    const weekPenalty = week > 6 ? (week - 6) * 3 : 0;

    candidates.push({
      id: `c${candidateCounter}`,
      name: `${firstName} ${lastName}`,
      role: roleData.name,
      skills: skillSet,
      salaryAsk: salary,
      experience: exp,
      redFlags: flags,
      hiddenScore: Math.max(10, Math.min(95, baseScore - weekPenalty)),
      status: "new",
      resumeHighlights: highlights,
      inappropriateFlags: 0,
      appliedWeek: week,
    });
  }
  return candidates;
}

export function generateFollowUpEmails(candidates: Candidate[], day: number): { id: string; sender: string; subject: string; body: string; candidateId: string; read: boolean; day: number }[] {
  return candidates
    .filter((c) => c.status === "new" && c.appliedWeek > 0)
    .slice(0, 2)
    .map((c, i) => ({
      id: `fu-${day}-${c.id}-${i}`,
      sender: c.name,
      subject: `Following up on my application`,
      body: `Hi,\n\nI applied for the ${c.role} position and wanted to follow up. I'm very excited about the opportunity at Quiet Valley Tech.\n\nWould love to discuss further!\n\nBest,\n${c.name}`,
      candidateId: c.id,
      read: false,
      day,
    }));
}

export function generateDailyEmails(week: number, day: number): { id: string; sender: string; subject: string; body: string; read: boolean; day: number; replyOptions?: { text: string; effect: string }[] }[] {
  const pool = [
    { sender: "CEO - Dana Whitfield", subject: "Board meeting update", body: "The board is pleased with our progress. Keep up the hiring pace. They want to see 200 by year-end.", replyOptions: [{ text: "We're on track!", effect: "morale+3" }, { text: "It's challenging but we'll get there", effect: "neutral" }] },
    { sender: "VP Engineering - Marcus Chen", subject: "Team morale check", body: "Some of the team is feeling stretched thin. We need quality hires, not just warm bodies. Please prioritize culture fit.", replyOptions: [{ text: "Absolutely, quality first", effect: "morale+5" }, { text: "Speed is also important", effect: "morale-3" }] },
    { sender: "Legal - Pat Morrison", subject: "Compliance reminder", body: "Quick reminder: all interview questions must be job-relevant. Avoid personal questions about age, family status, or health. We've had some close calls.", replyOptions: [{ text: "Understood, will be careful", effect: "neutral" }] },
    { sender: "Head of Product - Priya Sharma", subject: "Urgent hire needed", body: "The product roadmap is slipping. We need at least 2 engineers this week. Any way to speed things up?", replyOptions: [{ text: "I'll prioritize this", effect: "morale+2" }, { text: "Quality takes time", effect: "neutral" }] },
    { sender: "IT Department", subject: "New onboarding system", body: "We've set up automated onboarding for new hires. Just mark them as 'hired' in the system and we'll handle the rest.", },
    { sender: "HR Department", subject: "Diversity report", body: "Our diversity metrics need improvement. Please ensure we're considering a diverse pool of candidates for every role.", },
    { sender: "CEO - Dana Whitfield", subject: "Competitor just raised $50M", body: "TechCorp just raised a massive round. They'll be poaching our people soon. We need to hire fast and keep morale up.", replyOptions: [{ text: "Let's make counter-offers ready", effect: "morale+3" }, { text: "We can't compete on salary", effect: "morale-5" }] },
    { sender: "VP Engineering - Marcus Chen", subject: "Technical assessment results", body: "The take-home tests are coming back mixed. Some candidates are clearly faking their experience. Trust your instincts in interviews.", },
    { sender: "Anonymous (via HR)", subject: "Workplace concern", body: "An employee has raised concerns about interview practices. Please review our guidelines and ensure all interviewers are following proper protocol.", },
    { sender: "Recruiter Network", subject: "Industry salary benchmarks", body: "New salary data is out. Engineering salaries up 12% YoY. Budget accordingly or risk losing candidates to competitors.", },
    { sender: "CEO - Dana Whitfield", subject: "Great quarter!", body: "Revenue is up 30%. I'm increasing the hiring budget by $50K. Use it wisely!", replyOptions: [{ text: "Thank you! Will invest wisely", effect: "morale+5" }] },
    { sender: "Legal - Pat Morrison", subject: "Near-miss alert", body: "We almost got a complaint from a rejected candidate. Their lawyer called but backed down. Please be extra careful with rejection language.", },
  ];

  const emailsPerDay = Math.min(3, Math.floor(Math.random() * 3) + 1);
  const selected: typeof pool = [];
  const indices = new Set<number>();
  while (selected.length < emailsPerDay && indices.size < pool.length) {
    const idx = Math.floor(Math.random() * pool.length);
    if (!indices.has(idx)) {
      indices.add(idx);
      selected.push(pool[idx]);
    }
  }

  return selected.map((e, i) => ({
    id: `daily-w${week}d${day}-${i}`,
    ...e,
    read: false,
    day,
  }));
}

export const LEGAL_EVENTS: LegalEvent[] = [
  { id: "le1", title: "Discrimination Complaint", description: "A rejected candidate claims they were discriminated against based on age. Their lawyer has sent a formal letter.", choices: [{ text: "Settle quietly ($15K)", legalChange: -5, moraleChange: -5, budgetChange: -15000 }, { text: "Fight it (risky)", legalChange: -15, moraleChange: -10, budgetChange: -5000 }, { text: "Internal review and apologize", legalChange: -8, moraleChange: 0, budgetChange: -2000 }], week: 3 },
  { id: "le2", title: "Salary Leak", description: "Internal salary data was leaked to Glassdoor. Candidates are now asking for 10% more.", choices: [{ text: "Adjust budgets upward", legalChange: 0, moraleChange: 5, budgetChange: -20000 }, { text: "Ignore it", legalChange: -5, moraleChange: -10, budgetChange: 0 }], week: 4 },
  { id: "le3", title: "Candidate Walkout", description: "A top candidate walked out of their interview, citing 'hostile questioning'. They're posting about it on Twitter.", choices: [{ text: "Public apology + review process", legalChange: -5, moraleChange: -5, budgetChange: -1000 }, { text: "No comment", legalChange: -10, moraleChange: -15, budgetChange: 0 }, { text: "Reach out privately to apologize", legalChange: -3, moraleChange: -3, budgetChange: 0 }], week: 5 },
  { id: "le4", title: "Reference Check Scandal", description: "One of your recent hires' references turned out to be fabricated. The hire has been underperforming.", choices: [{ text: "Terminate and re-hire", legalChange: -5, moraleChange: -10, budgetChange: -10000 }, { text: "Performance improvement plan", legalChange: 0, moraleChange: -5, budgetChange: -2000 }, { text: "Ignore it", legalChange: -8, moraleChange: -15, budgetChange: 0 }], week: 6 },
  { id: "le5", title: "EEOC Investigation", description: "The Equal Employment Opportunity Commission has opened an investigation based on hiring patterns.", choices: [{ text: "Full cooperation + audit", legalChange: -10, moraleChange: -10, budgetChange: -25000 }, { text: "Hire compliance consultant", legalChange: -5, moraleChange: -5, budgetChange: -15000 }], week: 8 },
  { id: "le6", title: "Non-Compete Dispute", description: "A candidate you hired is being sued by their former employer for violating a non-compete clause.", choices: [{ text: "Cover legal fees ($20K)", legalChange: -3, moraleChange: 5, budgetChange: -20000 }, { text: "Let them handle it alone", legalChange: 0, moraleChange: -10, budgetChange: 0 }, { text: "Rescind the offer", legalChange: -5, moraleChange: -15, budgetChange: 0 }], week: 9 },
  { id: "le7", title: "Whistleblower Report", description: "An anonymous report alleges bias in your interview scoring. HR is investigating.", choices: [{ text: "Transparent review", legalChange: -5, moraleChange: 0, budgetChange: -5000 }, { text: "Deny everything", legalChange: -15, moraleChange: -20, budgetChange: 0 }], week: 10 },
  { id: "le8", title: "Class Action Threat", description: "A group of rejected candidates is threatening a class action lawsuit for systemic bias.", choices: [{ text: "Settle ($50K) and reform", legalChange: -10, moraleChange: -5, budgetChange: -50000 }, { text: "Fight in court", legalChange: -20, moraleChange: -15, budgetChange: -30000 }, { text: "Mediation", legalChange: -8, moraleChange: -3, budgetChange: -15000 }], week: 11 },
];

export const MEETING_SETS: { facts: MeetingFact[]; script: { speaker: number; text: string; factId: string | null }[] }[] = [
  {
    facts: [
      { id: "mf1", text: "We need someone who can lead the React migration", category: "requirement", retained: false, speakerIndex: 1 },
      { id: "mf2", text: "Budget for this role is $130K-$150K", category: "budget", retained: false, speakerIndex: 0 },
      { id: "mf3", text: "They must start within 3 weeks", category: "timeline", retained: false, speakerIndex: 1 },
      { id: "mf4", text: "Team prefers collaborative over lone-wolf types", category: "culture", retained: false, speakerIndex: 2 },
      { id: "mf5", text: "TypeScript experience is a must-have", category: "requirement", retained: false, speakerIndex: 2 },
      { id: "mf6", text: "No budget for relocation assistance", category: "budget", retained: false, speakerIndex: 0 },
    ],
    script: [
      { speaker: 0, text: "Alright team, let's talk about our hiring priorities for this quarter.", factId: null },
      { speaker: 1, text: "We desperately need someone to lead our React migration. The codebase is falling apart.", factId: "mf1" },
      { speaker: 2, text: "And they MUST know TypeScript. No exceptions. Our whole stack depends on it.", factId: "mf5" },
      { speaker: 0, text: "Budget-wise, I've approved $130K to $150K for this role. Don't go over.", factId: "mf2" },
      { speaker: 1, text: "We need them to start within three weeks. The sprint is already planned around the new hire.", factId: "mf3" },
      { speaker: 2, text: "One more thing - the team works closely together. We need a collaborator, not a lone wolf.", factId: "mf4" },
      { speaker: 0, text: "Also, no budget for relocation. They need to be local or remote-ready.", factId: "mf6" },
      { speaker: 1, text: "Let's also talk about Q3 planning... *continues droning on about roadmaps*", factId: null },
    ],
  },
  {
    facts: [
      { id: "mf2-1", text: "Backend scalability is the top priority", category: "requirement", retained: false, speakerIndex: 1 },
      { id: "mf2-2", text: "Budget increased to $140K-$160K for backend roles", category: "budget", retained: false, speakerIndex: 0 },
      { id: "mf2-3", text: "Must have experience with microservices", category: "requirement", retained: false, speakerIndex: 1 },
      { id: "mf2-4", text: "On-call rotation is required", category: "culture", retained: false, speakerIndex: 2 },
      { id: "mf2-5", text: "Cloud certification preferred (AWS/GCP)", category: "requirement", retained: false, speakerIndex: 2 },
      { id: "mf2-6", text: "Previous startup experience is a plus", category: "culture", retained: false, speakerIndex: 0 },
    ],
    script: [
      { speaker: 0, text: "Today we need to discuss the backend team situation.", factId: null },
      { speaker: 1, text: "Our APIs are falling over. Backend scalability is the absolute top priority right now.", factId: "mf2-1" },
      { speaker: 0, text: "I've bumped the budget. $140K to $160K for backend roles. We can't lowball these hires.", factId: "mf2-2" },
      { speaker: 1, text: "Whoever we hire must have real microservices experience. No monolith-only folks.", factId: "mf2-3" },
      { speaker: 2, text: "They'll need to join the on-call rotation immediately. That's non-negotiable.", factId: "mf2-4" },
      { speaker: 2, text: "Cloud certification would be ideal. AWS or GCP. We're multi-cloud now.", factId: "mf2-5" },
      { speaker: 0, text: "And if they've worked at a startup before, even better. We move fast here.", factId: "mf2-6" },
      { speaker: 1, text: "Now, about the infrastructure costs... *pulls up a 40-slide deck*", factId: null },
    ],
  },
  {
    facts: [
      { id: "mf3-1", text: "Design team needs a senior hire urgently", category: "requirement", retained: false, speakerIndex: 2 },
      { id: "mf3-2", text: "Design salary range is $110K-$140K", category: "budget", retained: false, speakerIndex: 0 },
      { id: "mf3-3", text: "Must know Figma and design systems", category: "requirement", retained: false, speakerIndex: 2 },
      { id: "mf3-4", text: "User research experience is critical", category: "requirement", retained: false, speakerIndex: 2 },
      { id: "mf3-5", text: "They'll report to the Head of Product", category: "culture", retained: false, speakerIndex: 0 },
      { id: "mf3-6", text: "Remote candidates are acceptable", category: "timeline", retained: false, speakerIndex: 0 },
    ],
    script: [
      { speaker: 2, text: "Can we talk about the design team? We're drowning.", factId: null },
      { speaker: 2, text: "I need a senior designer yesterday. The product is suffering without one.", factId: "mf3-1" },
      { speaker: 0, text: "Budget for design is $110K to $140K. That should be competitive.", factId: "mf3-2" },
      { speaker: 2, text: "They absolutely must know Figma and have built design systems before.", factId: "mf3-3" },
      { speaker: 2, text: "User research experience is critical. We're flying blind on user needs.", factId: "mf3-4" },
      { speaker: 0, text: "They'll report directly to Priya. Make sure the culture fit is there.", factId: "mf3-5" },
      { speaker: 0, text: "Good news - we're open to remote candidates for this one.", factId: "mf3-6" },
      { speaker: 1, text: "Can we also discuss the new ping pong table for the break room?", factId: null },
    ],
  },
  {
    facts: [
      { id: "mf4-1", text: "Need DevOps to handle our scaling issues", category: "requirement", retained: false, speakerIndex: 1 },
      { id: "mf4-2", text: "DevOps budget is $150K-$175K", category: "budget", retained: false, speakerIndex: 0 },
      { id: "mf4-3", text: "Kubernetes experience is mandatory", category: "requirement", retained: false, speakerIndex: 1 },
      { id: "mf4-4", text: "Security clearance would be a bonus", category: "requirement", retained: false, speakerIndex: 0 },
      { id: "mf4-5", text: "Must be comfortable with 24/7 monitoring", category: "culture", retained: false, speakerIndex: 1 },
      { id: "mf4-6", text: "Immediate start preferred", category: "timeline", retained: false, speakerIndex: 0 },
    ],
    script: [
      { speaker: 0, text: "Our infrastructure is becoming a bottleneck. Let's discuss DevOps hiring.", factId: null },
      { speaker: 1, text: "We need someone who can handle our scaling issues. We're growing too fast for our current setup.", factId: "mf4-1" },
      { speaker: 0, text: "I've allocated $150K to $175K for this. It's expensive but necessary.", factId: "mf4-2" },
      { speaker: 1, text: "Kubernetes experience is mandatory. No negotiation on this one.", factId: "mf4-3" },
      { speaker: 0, text: "If they have security clearance, that opens doors for government contracts.", factId: "mf4-4" },
      { speaker: 1, text: "They need to be comfortable with 24/7 monitoring. Things break at 3 AM.", factId: "mf4-5" },
      { speaker: 0, text: "We need someone who can start immediately. No 4-week notice periods.", factId: "mf4-6" },
      { speaker: 2, text: "Has anyone seen my ergonomic keyboard? I left it in meeting room B...", factId: null },
    ],
  },
  {
    facts: [
      { id: "mf5-1", text: "We need to hire 5 people this week minimum", category: "timeline", retained: false, speakerIndex: 0 },
      { id: "mf5-2", text: "Budget per head reduced to $100K-$130K", category: "budget", retained: false, speakerIndex: 0 },
      { id: "mf5-3", text: "Quality cannot drop below current standards", category: "culture", retained: false, speakerIndex: 1 },
      { id: "mf5-4", text: "Candidates must pass a technical assessment", category: "requirement", retained: false, speakerIndex: 1 },
      { id: "mf5-5", text: "Panel interviews start this week for senior roles", category: "requirement", retained: false, speakerIndex: 2 },
      { id: "mf5-6", text: "Background checks are now mandatory", category: "culture", retained: false, speakerIndex: 0 },
    ],
    script: [
      { speaker: 0, text: "We're behind on our hiring targets. This is a pressure meeting.", factId: null },
      { speaker: 0, text: "I need 5 hires this week minimum. The board is watching closely.", factId: "mf5-1" },
      { speaker: 0, text: "We're tightening budgets. $100K to $130K per head going forward.", factId: "mf5-2" },
      { speaker: 1, text: "I don't care about speed - quality cannot drop below our current standards.", factId: "mf5-3" },
      { speaker: 1, text: "Every candidate must pass a technical assessment. No exceptions.", factId: "mf5-4" },
      { speaker: 2, text: "For senior roles, we're doing panel interviews starting this week.", factId: "mf5-5" },
      { speaker: 0, text: "And background checks are now mandatory. After the reference scandal, we can't take risks.", factId: "mf5-6" },
      { speaker: 1, text: "Also, the coffee machine is broken again. *collective sigh*", factId: null },
    ],
  },
  {
    facts: [
      { id: "mf6-1", text: "Engineering managers are the priority now", category: "requirement", retained: false, speakerIndex: 0 },
      { id: "mf6-2", text: "Manager salary range is $170K-$200K", category: "budget", retained: false, speakerIndex: 0 },
      { id: "mf6-3", text: "Must have managed teams of 8+ people", category: "requirement", retained: false, speakerIndex: 1 },
      { id: "mf6-4", text: "Emotional intelligence is more important than technical skills", category: "culture", retained: false, speakerIndex: 2 },
      { id: "mf6-5", text: "They need to run sprint planning immediately", category: "timeline", retained: false, speakerIndex: 1 },
      { id: "mf6-6", text: "No more than 2 direct reports can be remote", category: "culture", retained: false, speakerIndex: 0 },
    ],
    script: [
      { speaker: 0, text: "We've been hiring ICs but we need leaders now.", factId: null },
      { speaker: 0, text: "Engineering managers are the top priority. We have teams without leads.", factId: "mf6-1" },
      { speaker: 0, text: "Budget is $170K to $200K. Managers are expensive but we need them.", factId: "mf6-2" },
      { speaker: 1, text: "They must have managed teams of 8 or more. No first-time managers.", factId: "mf6-3" },
      { speaker: 2, text: "Emotional intelligence matters more than technical chops for this role.", factId: "mf6-4" },
      { speaker: 1, text: "Whoever we hire needs to run sprint planning from day one.", factId: "mf6-5" },
      { speaker: 0, text: "One constraint: no more than 2 of their direct reports can be remote.", factId: "mf6-6" },
      { speaker: 2, text: "Speaking of management... who's managing the office snack budget? We're out of almonds.", factId: null },
    ],
  },
];

export const MEETING_SPEAKERS = [
  { name: "Dana Whitfield", title: "CEO", color: "#4a90d9" },
  { name: "Marcus Chen", title: "VP Engineering", color: "#50c878" },
  { name: "Priya Sharma", title: "Head of Product", color: "#e6a33e" },
];

export function getMeetingForWeek(week: number) {
  const index = (week - 1) % MEETING_SETS.length;
  return MEETING_SETS[index];
}

function generateGenericInterview(candidate: Candidate): DialogueNode[] {
  const hasRedFlags = candidate.redFlags.length > 0;
  const isExperienced = candidate.experience >= 5;

  return [
    {
      id: `${candidate.id}-start`,
      speaker: "narrator",
      text: `${candidate.name} enters the interview room. ${isExperienced ? "They carry themselves with quiet confidence." : "They seem eager but slightly nervous."}`,
      next: `${candidate.id}-q1`,
    },
    {
      id: `${candidate.id}-q1`,
      speaker: "candidate",
      text: isExperienced
        ? `Thanks for having me. I've done my homework on ${candidate.role.includes("Manager") ? "your team structure" : "your tech stack"} and I'm impressed.`
        : `Hi! I'm really excited about this opportunity. I've been preparing for weeks.`,
      choices: [
        { text: `Walk me through your ${candidate.skills[0]} experience.`, effect: "positive", responseText: isExperienced ? `I've been working with ${candidate.skills[0]} for ${candidate.experience} years. Let me tell you about my most impactful project...` : `I've been learning ${candidate.skills[0]} and built a few projects with it. I'm still growing but I'm passionate about it.`, relationshipChange: isExperienced ? 8 : 5 },
        { text: "Why are you looking to leave your current position?", effect: "neutral", responseText: hasRedFlags ? "Well... it's complicated. There were some... differences in opinion about direction." : "I've grown as much as I can there. I'm looking for new challenges.", relationshipChange: hasRedFlags ? -3 : 3 },
        { text: "Your resume seems thin for this level.", effect: "negative", responseText: "I... I believe my work speaks louder than bullet points.", relationshipChange: -12 },
      ],
      next: `${candidate.id}-q2`,
    },
    {
      id: `${candidate.id}-q2`,
      speaker: "candidate",
      text: hasRedFlags
        ? "I should mention - there are some things in my background that might come up. I'd rather be upfront about them."
        : `I'm particularly proud of my work in ${candidate.skills[1] || candidate.skills[0]}. Would you like to see some examples?`,
      choices: [
        { text: "Tell me about a challenge you've overcome.", effect: "positive", responseText: "One of the hardest things I did was rebuild a system under pressure. It taught me to stay calm when everything is on fire.", relationshipChange: 7 },
        { text: "How do you handle working with difficult team members?", effect: "positive", responseText: "I try to understand their perspective first. Most conflicts come from miscommunication, not malice.", relationshipChange: 6 },
        { text: "What's your personal life like?", effect: "negative", responseText: "I'm not sure that's relevant to the role...", relationshipChange: -18, inappropriateFlag: true },
      ],
      next: `${candidate.id}-q3`,
    },
    {
      id: `${candidate.id}-q3`,
      speaker: "candidate",
      text: `So what's the team culture like here? I want to make sure it's a good fit for both of us.`,
      choices: [
        { text: "We value collaboration and continuous learning.", effect: "positive", responseText: "That sounds perfect. I thrive in collaborative environments.", relationshipChange: 6 },
        { text: `What's your salary expectation?`, effect: "neutral", responseText: `I'm looking for $${(candidate.salaryAsk / 1000).toFixed(0)}K. I believe that's fair for my experience level.`, relationshipChange: 0 },
        { text: "We work hard. Very hard. Weekends sometimes.", effect: "negative", responseText: "I appreciate honesty... but I also value work-life balance.", relationshipChange: -8 },
      ],
      next: `${candidate.id}-end`,
    },
    {
      id: `${candidate.id}-end`,
      speaker: "narrator",
      text: `${candidate.name} stands and ${isExperienced ? "offers a firm handshake" : "smiles warmly"}. The interview is over.`,
      isEnd: true,
    },
  ];
}

export function getInterviewDialogue(candidateId: string): DialogueNode[] {
  const handcrafted: Record<string, DialogueNode[]> = {
    c1: [
      { id: "c1-start", speaker: "narrator", text: "Jordan Marsh enters the interview room. They seem calm, professional. A portfolio sits neatly on the table.", next: "c1-q1" },
      { id: "c1-q1", speaker: "candidate", text: "Thanks for having me. I've been following Quiet Valley Tech's work - the product direction is exciting.", choices: [
        { text: "Tell me about your React migration experience.", effect: "positive", responseText: "Of course. At my last role, I led a team of 8 through a full migration from Angular to React 18...", relationshipChange: 5 },
        { text: "What's your biggest weakness?", effect: "neutral", responseText: "I tend to over-optimize. Sometimes I spend too long making code perfect when good enough would do.", relationshipChange: 0 },
        { text: "Why did you leave your last job?", effect: "neutral", responseText: "The company pivoted away from frontend work. I want to build, not maintain.", relationshipChange: 2 },
      ], next: "c1-q2" },
      { id: "c1-q2", speaker: "candidate", text: "I built a design system that 40 developers use daily. I believe in consistency and developer experience.", choices: [
        { text: "Present evidence: 'TypeScript is a must-have'", effect: "objection", evidenceRequired: "ev-mf5", responseText: "Absolutely - I've been writing TypeScript exclusively for 4 years. I even contributed to DefinitelyTyped.", relationshipChange: 10 },
        { text: "How would you handle disagreements with designers?", effect: "positive", responseText: "I schedule a quick sync. Show them what's technically feasible and find the middle ground.", relationshipChange: 5 },
        { text: "Can you work weekends?", effect: "negative", responseText: "I... prefer healthy boundaries. Is that expected here?", relationshipChange: -10 },
      ], next: "c1-q3" },
      { id: "c1-q3", speaker: "candidate", text: "What does growth look like at Quiet Valley Tech? I want to eventually lead a team.", choices: [
        { text: "We're growing from 12 to 200. Lots of leadership opportunities.", effect: "positive", responseText: "That's exactly what I'm looking for. I want to grow with the company.", relationshipChange: 8 },
        { text: "Present evidence: 'Budget is $130K-$150K'", effect: "objection", evidenceRequired: "ev-mf2", responseText: "That range works for me. I was expecting around $145K which fits perfectly.", relationshipChange: 10 },
        { text: "We'll see. No promises.", effect: "negative", responseText: "I... see. I like to know there's a path forward.", relationshipChange: -5 },
      ], next: "c1-end" },
      { id: "c1-end", speaker: "narrator", text: "The interview concludes. Jordan shakes your hand firmly.", isEnd: true },
    ],
    c2: [
      { id: "c2-start", speaker: "narrator", text: "Casey Rivers walks in carrying a well-worn laptop bag. They seem a bit nervous but genuine.", next: "c2-q1" },
      { id: "c2-q1", speaker: "candidate", text: "Hi! Sorry if I seem nervous. It's been a while since I've done one of these.", choices: [
        { text: "No worries! Tell me about your backend experience.", effect: "positive", responseText: "I scaled an API from 1K to 100K requests per minute at my last job. Mostly Python and Django.", relationshipChange: 5 },
        { text: "Why the 2-year gap in your resume?", effect: "neutral", responseText: "I traveled through Southeast Asia. It was transformative but I'm ready to commit fully now.", relationshipChange: 0 },
        { text: "You seem unprepared. Are you sure you want this?", effect: "negative", responseText: "I... I am prepared. I just express nervousness differently.", relationshipChange: -15 },
      ], next: "c2-q2" },
      { id: "c2-q2", speaker: "candidate", text: "I'm really passionate about open source. I've contributed to Django REST Framework.", choices: [
        { text: "Present evidence: 'Team prefers collaborative types'", effect: "objection", evidenceRequired: "ev-mf4", responseText: "I love pair programming! Open source taught me to collaborate with people across time zones.", relationshipChange: 10 },
        { text: "How do you handle production incidents?", effect: "positive", responseText: "Stay calm, check the logs, rollback if needed. Communication is key.", relationshipChange: 5 },
        { text: "Open source doesn't pay the bills though.", effect: "negative", responseText: "Well... it taught me a lot about code quality and collaboration.", relationshipChange: -8 },
      ], next: "c2-end" },
      { id: "c2-end", speaker: "narrator", text: "Casey leaves with a polite nod. The gap in their resume lingers in your mind.", isEnd: true },
    ],
    c3: [
      { id: "c3-start", speaker: "narrator", text: "Taylor Banks strides in wearing designer sneakers and an air of supreme confidence.", next: "c3-q1" },
      { id: "c3-q1", speaker: "candidate", text: "So, I've basically redesigned every product I've touched. I'm kind of a big deal in the design community.", choices: [
        { text: "Can you walk me through a specific project?", effect: "positive", responseText: "Sure! Well... the NDA... okay, I can show you my Dribbble. It has 50K followers.", relationshipChange: -2 },
        { text: "Interesting. Why three jobs in two years?", effect: "neutral", responseText: "Those companies just couldn't keep up with my vision. Creative differences, you know.", relationshipChange: -5 },
        { text: "We value humility here. How do you handle feedback?", effect: "positive", responseText: "Feedback? Oh, I love feedback! As long as it's constructive. And correct.", relationshipChange: -3 },
      ], next: "c3-q2" },
      { id: "c3-q2", speaker: "candidate", text: "I expect to be the lead designer. I don't do well taking direction from people less talented than me.", choices: [
        { text: "Present evidence: 'Team prefers collaborative types'", effect: "objection", evidenceRequired: "ev-mf4", responseText: "Collaborative... sure, I can do that. I just need people to understand my genius takes time.", relationshipChange: -5 },
        { text: "That's a bold statement. Can you back it up?", effect: "neutral", responseText: "My portfolio speaks for itself. Though most of it is under NDA...", relationshipChange: -3 },
        { text: "Tell me about your personal life.", effect: "negative", responseText: "That's not really appropriate, is it?", relationshipChange: -20, inappropriateFlag: true },
      ], next: "c3-end" },
      { id: "c3-end", speaker: "narrator", text: "Taylor leaves. The red flags are hard to ignore, but they had... energy.", isEnd: true },
    ],
    c4: [
      { id: "c4-start", speaker: "narrator", text: "Morgan Chase enters quietly. Their resume reads like a DevOps dream.", next: "c4-q1" },
      { id: "c4-q1", speaker: "candidate", text: "I've spent 9 years making sure other people's code actually works in production.", choices: [
        { text: "Tell me about your zero-downtime migration work.", effect: "positive", responseText: "We migrated 200 microservices from EC2 to Kubernetes over 6 months. Zero downtime.", relationshipChange: 8 },
        { text: "Why leave your current role?", effect: "neutral", responseText: "I've plateaued. Your scale-up phase is exactly the challenge I want.", relationshipChange: 3 },
        { text: "Do you have any references?", effect: "neutral", responseText: "Three former CTOs who'll vouch for me. Happy to share.", relationshipChange: 5 },
      ], next: "c4-q2" },
      { id: "c4-q2", speaker: "candidate", text: "I noticed you're running on AWS. I'm certified and can optimize your infrastructure costs by 40%.", choices: [
        { text: "Present evidence: 'Must start within 3 weeks'", effect: "objection", evidenceRequired: "ev-mf3", responseText: "I can give two weeks notice starting today. I always keep things clean for transitions.", relationshipChange: 10 },
        { text: "That's impressive. What's your salary expectation?", effect: "neutral", responseText: "$155K. I know it's above average but I bring measurable ROI.", relationshipChange: 0 },
        { text: "We might not need DevOps right away.", effect: "negative", responseText: "With your growth targets? You'll need it yesterday. Trust me.", relationshipChange: -5 },
      ], next: "c4-end" },
      { id: "c4-end", speaker: "narrator", text: "Morgan leaves. Strong candidate. The salary ask is high but the experience is real.", isEnd: true },
    ],
    c5: [
      { id: "c5-start", speaker: "narrator", text: "Alex Quinn arrives five minutes early, notebook in hand, wearing their best interview outfit.", next: "c5-q1" },
      { id: "c5-q1", speaker: "candidate", text: "Hi! I'm really excited to be here. I know I'm junior but I learn incredibly fast.", choices: [
        { text: "Show me what you've built.", effect: "positive", responseText: "I built a full-stack todo app, a weather dashboard, and a multiplayer tic-tac-toe game!", relationshipChange: 5 },
        { text: "What makes you different from other bootcamp grads?", effect: "neutral", responseText: "I code every single day. Weekends, holidays. This isn't just a career change, it's my passion.", relationshipChange: 3 },
        { text: "We need senior people. Why should I waste time on juniors?", effect: "negative", responseText: "I... well, I'm affordable and motivated? Everyone starts somewhere...", relationshipChange: -15 },
      ], next: "c5-q2" },
      { id: "c5-q2", speaker: "candidate", text: "I don't have much experience but I promise I'll outwork everyone on the team.", choices: [
        { text: "Present evidence: 'React migration needs leadership'", effect: "objection", evidenceRequired: "ev-mf1", responseText: "I'm still learning React but I'm a fast study. Maybe I could assist the lead?", relationshipChange: -2 },
        { text: "What's your expected salary?", effect: "neutral", responseText: "$75K. I know market rate for juniors and I think that's fair.", relationshipChange: 2 },
        { text: "Tell me about a time you failed.", effect: "positive", responseText: "My first project crashed on demo day. I learned to always test in prod-like environments.", relationshipChange: 5 },
      ], next: "c5-end" },
      { id: "c5-end", speaker: "narrator", text: "Alex leaves with a hopeful smile. Raw talent, but is now the right time?", isEnd: true },
    ],
  };

  if (handcrafted[candidateId]) return handcrafted[candidateId];

  const store = useGameStore.getState();
  const candidate = store.candidates.find((c) => c.id === candidateId);
  if (candidate) return generateGenericInterview(candidate);

  return handcrafted.c1;
}

export function calculateWeeklyScore(state: {
  employees: number;
  legalScore: number;
  morale: number;
  hrViolations: number;
  candidates: Candidate[];
}): number {
  const hiredThisWeek = state.candidates.filter((c) => c.status === "hired").length;
  const qualityHires = state.candidates.filter((c) => c.status === "hired" && c.hiddenScore >= 70).length;

  let score = 0;
  score += hiredThisWeek * 10;
  score += qualityHires * 15;
  score += state.legalScore > 80 ? 20 : state.legalScore > 50 ? 10 : 0;
  score += state.morale > 60 ? 15 : state.morale > 40 ? 5 : -10;
  score -= state.hrViolations * 20;

  return Math.max(0, Math.min(100, score));
}

export const ENDINGS = [
  { id: "perfect", title: "The Perfect Recruiter", description: "You grew Quiet Valley Tech to 200+ employees with a legal score above 90% and zero HR violations. The board names a conference room after you. The bowl is overflowing.", minEmployees: 200, minLegal: 90, maxViolations: 0 },
  { id: "good", title: "Mission Accomplished", description: "Quiet Valley Tech reached its hiring goal. There were bumps along the way, but you got it done. The bowl is full.", minEmployees: 200, minLegal: 50, maxViolations: 2 },
  { id: "decent", title: "Good Enough", description: "You didn't hit the target, but you made real progress. The company is stronger than when you started. The bowl is half-full.", minEmployees: 100, minLegal: 40, maxViolations: 3 },
  { id: "fired", title: "Quietly Let Go", description: "You didn't meet expectations. HR sends you a polite email on Friday afternoon. Your desk is cleared by Monday. The bowl is empty.", minEmployees: 0, minLegal: 20, maxViolations: 3 },
  { id: "lawsuit", title: "The Bowl Spilled", description: "Too many violations. The lawyers are here. It's not a meeting you'll enjoy. The company settles and your career in talent acquisition is over.", minEmployees: 0, minLegal: 0, maxViolations: 999 },
];

export function getEnding(employees: number, legalScore: number, hrViolations: number): typeof ENDINGS[0] {
  if (hrViolations >= 3 || legalScore <= 0) return ENDINGS[4];
  if (employees >= 200 && legalScore >= 90 && hrViolations === 0) return ENDINGS[0];
  if (employees >= 200) return ENDINGS[1];
  if (employees >= 100) return ENDINGS[2];
  return ENDINGS[3];
}

export const LORE_ENTRIES = [
  { id: "l1", title: "The Founding", text: "Quiet Valley Tech was founded by Dana Whitfield in her garage. She named it after the quiet valley where she grew up, where the only sound was the wind through the oak trees.", unlockWeek: 1 },
  { id: "l2", title: "The First Employee", text: "Marcus Chen was employee #1. He showed up with a laptop and a dream. Now he runs engineering. He still uses that same laptop.", unlockWeek: 2 },
  { id: "l3", title: "The Bowl", text: "There's a cat bowl in the break room. Nobody knows whose cat it belongs to. Some say it's been there since before the company existed. Nobody moves it.", unlockWeek: 3 },
  { id: "l4", title: "The Ping Pong Table", text: "The office got a ping pong table in Year 2. It lasted three days before someone spilled coffee on it. Now it's a standing desk.", unlockWeek: 4 },
  { id: "l5", title: "Priya's Rule", text: "Priya Sharma has one rule: never ship on a Friday. She learned this the hard way after a Friday deploy took down production for 48 hours.", unlockWeek: 5 },
  { id: "l6", title: "The Ghost of Meeting Room B", text: "Every Tuesday at 3 PM, the lights in Meeting Room B flicker. IT says it's a wiring issue. Everyone else says it's the ghost of a project manager who was reorganized out of existence.", unlockWeek: 6 },
  { id: "l7", title: "The Coffee Machine", text: "The office has been through 7 coffee machines. Each one has a name. The current one is called 'Old Reliable.' It is neither old nor reliable.", unlockWeek: 8 },
  { id: "l8", title: "The Quiet Valley", text: "Dana still visits the valley where she grew up. She goes there when she needs to think. She says the oak trees don't care about quarterly targets.", unlockWeek: 10 },
];
