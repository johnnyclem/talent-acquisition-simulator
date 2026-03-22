import type { DialogueNode } from "./store";

export function getInterviewDialogue(candidateId: string): DialogueNode[] {
  const dialogues: Record<string, DialogueNode[]> = {
    c1: [
      {
        id: "c1-start",
        speaker: "narrator",
        text: "Jordan Marsh enters the interview room. They seem calm, professional. A portfolio sits neatly on the table.",
        next: "c1-q1",
      },
      {
        id: "c1-q1",
        speaker: "candidate",
        text: "Thanks for having me. I've been following Quiet Valley Tech's work - the product direction is exciting.",
        choices: [
          { text: "Tell me about your React migration experience.", effect: "positive", responseText: "Of course. At my last role, I led a team of 8 through a full migration from Angular to React 18...", relationshipChange: 5 },
          { text: "What's your biggest weakness?", effect: "neutral", responseText: "I tend to over-optimize. Sometimes I spend too long making code perfect when good enough would do.", relationshipChange: 0 },
          { text: "Why did you leave your last job?", effect: "neutral", responseText: "The company pivoted away from frontend work. I want to build, not maintain.", relationshipChange: 2 },
        ],
        next: "c1-q2",
      },
      {
        id: "c1-q2",
        speaker: "candidate",
        text: "I built a design system that 40 developers use daily. I believe in consistency and developer experience.",
        choices: [
          { text: "Present evidence: 'TypeScript is a must-have'", effect: "objection", evidenceRequired: "ev-mf5", responseText: "Absolutely - I've been writing TypeScript exclusively for 4 years. I even contributed to DefinitelyTyped.", relationshipChange: 10 },
          { text: "How would you handle disagreements with designers?", effect: "positive", responseText: "I schedule a quick sync. Show them what's technically feasible and find the middle ground.", relationshipChange: 5 },
          { text: "Can you work weekends?", effect: "negative", responseText: "I... prefer healthy boundaries. Is that expected here?", relationshipChange: -10 },
        ],
        next: "c1-q3",
      },
      {
        id: "c1-q3",
        speaker: "candidate",
        text: "What does growth look like at Quiet Valley Tech? I want to eventually lead a team.",
        choices: [
          { text: "We're growing from 12 to 200. Lots of leadership opportunities.", effect: "positive", responseText: "That's exactly what I'm looking for. I want to grow with the company.", relationshipChange: 8 },
          { text: "Present evidence: 'Budget is $130K-$150K'", effect: "objection", evidenceRequired: "ev-mf2", responseText: "That range works for me. I was expecting around $145K which fits perfectly.", relationshipChange: 10 },
          { text: "We'll see. No promises.", effect: "negative", responseText: "I... see. I like to know there's a path forward.", relationshipChange: -5 },
        ],
        next: "c1-end",
      },
      {
        id: "c1-end",
        speaker: "narrator",
        text: "The interview concludes. Jordan shakes your hand firmly.",
        isEnd: true,
      },
    ],
    c2: [
      {
        id: "c2-start",
        speaker: "narrator",
        text: "Casey Rivers walks in carrying a well-worn laptop bag. They seem a bit nervous but genuine.",
        next: "c2-q1",
      },
      {
        id: "c2-q1",
        speaker: "candidate",
        text: "Hi! Sorry if I seem nervous. It's been a while since I've done one of these.",
        choices: [
          { text: "No worries! Tell me about your backend experience.", effect: "positive", responseText: "I scaled an API from 1K to 100K requests per minute at my last job. Mostly Python and Django.", relationshipChange: 5 },
          { text: "Why the 2-year gap in your resume?", effect: "neutral", responseText: "I traveled through Southeast Asia. It was transformative but I'm ready to commit fully now.", relationshipChange: 0 },
          { text: "You seem unprepared. Are you sure you want this?", effect: "negative", responseText: "I... I am prepared. I just express nervousness differently.", relationshipChange: -15 },
        ],
        next: "c2-q2",
      },
      {
        id: "c2-q2",
        speaker: "candidate",
        text: "I'm really passionate about open source. I've contributed to Django REST Framework.",
        choices: [
          { text: "Present evidence: 'Team prefers collaborative types'", effect: "objection", evidenceRequired: "ev-mf4", responseText: "I love pair programming! Open source taught me to collaborate with people across time zones.", relationshipChange: 10 },
          { text: "How do you handle production incidents?", effect: "positive", responseText: "Stay calm, check the logs, rollback if needed. Communication is key.", relationshipChange: 5 },
          { text: "Open source doesn't pay the bills though.", effect: "negative", responseText: "Well... it taught me a lot about code quality and collaboration.", relationshipChange: -8 },
        ],
        next: "c2-end",
      },
      {
        id: "c2-end",
        speaker: "narrator",
        text: "Casey leaves with a polite nod. The gap in their resume lingers in your mind.",
        isEnd: true,
      },
    ],
    c3: [
      {
        id: "c3-start",
        speaker: "narrator",
        text: "Taylor Banks strides in wearing designer sneakers and an air of supreme confidence.",
        next: "c3-q1",
      },
      {
        id: "c3-q1",
        speaker: "candidate",
        text: "So, I've basically redesigned every product I've touched. I'm kind of a big deal in the design community.",
        choices: [
          { text: "Can you walk me through a specific project?", effect: "positive", responseText: "Sure! Well... the NDA... okay, I can show you my Dribbble. It has 50K followers.", relationshipChange: -2 },
          { text: "Interesting. Why three jobs in two years?", effect: "neutral", responseText: "Those companies just couldn't keep up with my vision. Creative differences, you know.", relationshipChange: -5 },
          { text: "We value humility here. How do you handle feedback?", effect: "positive", responseText: "Feedback? Oh, I love feedback! As long as it's constructive. And correct.", relationshipChange: -3 },
        ],
        next: "c3-q2",
      },
      {
        id: "c3-q2",
        speaker: "candidate",
        text: "I expect to be the lead designer. I don't do well taking direction from people less talented than me.",
        choices: [
          { text: "Present evidence: 'Team prefers collaborative types'", effect: "objection", evidenceRequired: "ev-mf4", responseText: "Collaborative... sure, I can do that. I just need people to understand my genius takes time.", relationshipChange: -5 },
          { text: "That's a bold statement. Can you back it up?", effect: "neutral", responseText: "My portfolio speaks for itself. Though most of it is under NDA...", relationshipChange: -3 },
          { text: "Tell me about your personal life.", effect: "negative", responseText: "That's not really appropriate, is it?", relationshipChange: -20 },
        ],
        next: "c3-end",
      },
      {
        id: "c3-end",
        speaker: "narrator",
        text: "Taylor leaves. The red flags are hard to ignore, but they had... energy.",
        isEnd: true,
      },
    ],
    c4: [
      {
        id: "c4-start",
        speaker: "narrator",
        text: "Morgan Chase enters quietly. Their resume reads like a DevOps dream.",
        next: "c4-q1",
      },
      {
        id: "c4-q1",
        speaker: "candidate",
        text: "I've spent 9 years making sure other people's code actually works in production.",
        choices: [
          { text: "Tell me about your zero-downtime migration work.", effect: "positive", responseText: "We migrated 200 microservices from EC2 to Kubernetes over 6 months. Zero downtime.", relationshipChange: 8 },
          { text: "Why leave your current role?", effect: "neutral", responseText: "I've plateaued. Your scale-up phase is exactly the challenge I want.", relationshipChange: 3 },
          { text: "Do you have any references?", effect: "neutral", responseText: "Three former CTOs who'll vouch for me. Happy to share.", relationshipChange: 5 },
        ],
        next: "c4-q2",
      },
      {
        id: "c4-q2",
        speaker: "candidate",
        text: "I noticed you're running on AWS. I'm certified and can optimize your infrastructure costs by 40%.",
        choices: [
          { text: "Present evidence: 'Must start within 3 weeks'", effect: "objection", evidenceRequired: "ev-mf3", responseText: "I can give two weeks notice starting today. I always keep things clean for transitions.", relationshipChange: 10 },
          { text: "That's impressive. What's your salary expectation?", effect: "neutral", responseText: "$155K. I know it's above average but I bring measurable ROI.", relationshipChange: 0 },
          { text: "We might not need DevOps right away.", effect: "negative", responseText: "With your growth targets? You'll need it yesterday. Trust me.", relationshipChange: -5 },
        ],
        next: "c4-end",
      },
      {
        id: "c4-end",
        speaker: "narrator",
        text: "Morgan leaves. Strong candidate. The salary ask is high but the experience is real.",
        isEnd: true,
      },
    ],
    c5: [
      {
        id: "c5-start",
        speaker: "narrator",
        text: "Alex Quinn arrives five minutes early, notebook in hand, wearing their best interview outfit.",
        next: "c5-q1",
      },
      {
        id: "c5-q1",
        speaker: "candidate",
        text: "Hi! I'm really excited to be here. I know I'm junior but I learn incredibly fast.",
        choices: [
          { text: "Show me what you've built.", effect: "positive", responseText: "I built a full-stack todo app, a weather dashboard, and a multiplayer tic-tac-toe game!", relationshipChange: 5 },
          { text: "What makes you different from other bootcamp grads?", effect: "neutral", responseText: "I code every single day. Weekends, holidays. This isn't just a career change, it's my passion.", relationshipChange: 3 },
          { text: "We need senior people. Why should I waste time on juniors?", effect: "negative", responseText: "I... well, I'm affordable and motivated? Everyone starts somewhere...", relationshipChange: -15 },
        ],
        next: "c5-q2",
      },
      {
        id: "c5-q2",
        speaker: "candidate",
        text: "I don't have much experience but I promise I'll outwork everyone on the team.",
        choices: [
          { text: "Present evidence: 'React migration needs leadership'", effect: "objection", evidenceRequired: "ev-mf1", responseText: "I'm still learning React but I'm a fast study. Maybe I could assist the lead?", relationshipChange: -2 },
          { text: "What's your expected salary?", effect: "neutral", responseText: "$75K. I know market rate for juniors and I think that's fair.", relationshipChange: 2 },
          { text: "Tell me about a time you failed.", effect: "positive", responseText: "My first project crashed on demo day. I learned to always test in prod-like environments.", relationshipChange: 5 },
        ],
        next: "c5-end",
      },
      {
        id: "c5-end",
        speaker: "narrator",
        text: "Alex leaves with a hopeful smile. Raw talent, but is now the right time?",
        isEnd: true,
      },
    ],
  };

  return dialogues[candidateId] || dialogues.c1;
}

export const MEETING_SPEAKERS = [
  { name: "Dana Whitfield", title: "CEO", color: "#4a90d9" },
  { name: "Marcus Chen", title: "VP Engineering", color: "#50c878" },
  { name: "Priya Sharma", title: "Head of Product", color: "#e6a33e" },
];

export const MEETING_SCRIPT = [
  { speaker: 0, text: "Alright team, let's talk about our hiring priorities for this quarter.", factId: null },
  { speaker: 1, text: "We desperately need someone to lead our React migration. The codebase is falling apart.", factId: "mf1" },
  { speaker: 2, text: "And they MUST know TypeScript. No exceptions. Our whole stack depends on it.", factId: "mf5" },
  { speaker: 0, text: "Budget-wise, I've approved $130K to $150K for this role. Don't go over.", factId: "mf2" },
  { speaker: 1, text: "We need them to start within three weeks. The sprint is already planned around the new hire.", factId: "mf3" },
  { speaker: 2, text: "One more thing - the team works closely together. We need a collaborator, not a lone wolf.", factId: "mf4" },
  { speaker: 0, text: "Also, no budget for relocation. They need to be local or remote-ready.", factId: "mf6" },
  { speaker: 1, text: "Let's also talk about Q3 planning... *continues droning on about roadmaps*", factId: null },
];
