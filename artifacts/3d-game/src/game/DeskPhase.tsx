import { useState, useEffect, useCallback } from "react";
import { useGameStore } from "./store";
import { generateCandidates, generateDailyEmails, generateFollowUpEmails } from "./data";

function TutorialOverlay({ onDismiss }: { onDismiss: () => void }) {
  const tutorialStep = useGameStore((s) => s.tutorialStep);
  const setTutorialStep = useGameStore((s) => s.setTutorialStep);

  const steps = [
    { title: "Welcome to your desk!", text: "This is where you manage your hiring pipeline. Read emails, review candidates, and post new job openings." },
    { title: "Email Client", text: "Check your inbox for important messages from leadership. Some emails have reply options that affect company morale." },
    { title: "Candidate Pipeline", text: "Review candidates and sort them into Qualified or Reject piles. Use the search bar to filter by name, role, or skills." },
    { title: "Post Jobs", text: "Post new job openings to attract candidates. The role and pay band you choose affect who applies." },
  ];

  const step = steps[tutorialStep];
  if (!step) return null;

  return (
    <div style={{ position: "fixed", bottom: 100, left: "50%", transform: "translateX(-50%)", zIndex: 200, fontFamily: "'Courier New', monospace" }}>
      <div style={{ background: "#2a2a1a", border: "1px solid #5a5a3a", borderRadius: 8, padding: 20, maxWidth: 400, boxShadow: "0 10px 40px rgba(0,0,0,0.5)" }}>
        <div style={{ color: "#c8a878", fontSize: 14, fontWeight: 600, marginBottom: 8 }}>{step.title}</div>
        <div style={{ color: "#aaa", fontSize: 12, lineHeight: 1.6, marginBottom: 16 }}>{step.text}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ color: "#666", fontSize: 10 }}>{tutorialStep + 1}/{steps.length}</span>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={onDismiss} style={{ padding: "4px 12px", background: "none", border: "1px solid #555", color: "#888", borderRadius: 4, cursor: "pointer", fontSize: 10, fontFamily: "'Courier New', monospace" }}>Skip</button>
            <button onClick={() => { if (tutorialStep < steps.length - 1) setTutorialStep(tutorialStep + 1); else onDismiss(); }} style={{ padding: "4px 12px", background: "#3a3a2a", border: "1px solid #5a5a3a", color: "#c8a878", borderRadius: 4, cursor: "pointer", fontSize: 10, fontFamily: "'Courier New', monospace" }}>
              {tutorialStep < steps.length - 1 ? "Next" : "Got it!"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmailClient() {
  const emails = useGameStore((s) => s.emails);
  const markEmailRead = useGameStore((s) => s.markEmailRead);
  const replyToEmail = useGameStore((s) => s.replyToEmail);
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);

  const selected = emails.find((e) => e.id === selectedEmail);
  const unreadCount = emails.filter((e) => !e.read).length;

  return (
    <div style={{ display: "flex", height: "100%", gap: 1 }}>
      <div style={{ width: 240, background: "#1a1a2e", borderRight: "1px solid #333", overflowY: "auto" }}>
        <div style={{ padding: "12px 16px", borderBottom: "1px solid #333", color: "#8aa", fontSize: 12, letterSpacing: 1, textTransform: "uppercase" }}>
          Inbox {unreadCount > 0 && <span style={{ color: "#ff6b6b" }}>({unreadCount})</span>}
        </div>
        {[...emails].reverse().map((email) => (
          <div
            key={email.id}
            onClick={() => { setSelectedEmail(email.id); if (!email.read) markEmailRead(email.id); }}
            style={{ padding: "10px 16px", borderBottom: "1px solid #222", cursor: "pointer", background: selectedEmail === email.id ? "#2a2a4e" : "transparent", opacity: email.read ? 0.7 : 1 }}
          >
            <div style={{ color: email.read ? "#888" : "#ddd", fontSize: 13, fontWeight: email.read ? 400 : 700 }}>{email.sender}</div>
            <div style={{ color: email.read ? "#666" : "#aaa", fontSize: 11, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{email.subject}</div>
          </div>
        ))}
      </div>
      <div style={{ flex: 1, padding: 20, overflowY: "auto" }}>
        {selected ? (
          <>
            <div style={{ color: "#ccc", fontSize: 18, marginBottom: 4 }}>{selected.subject}</div>
            <div style={{ color: "#888", fontSize: 12, marginBottom: 16 }}>From: {selected.sender}</div>
            <div style={{ color: "#bbb", fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-wrap", marginBottom: 20 }}>{selected.body}</div>
            {selected.replyOptions && !selected.replied && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8, borderTop: "1px solid #333", paddingTop: 16 }}>
                <div style={{ color: "#888", fontSize: 11, textTransform: "uppercase", letterSpacing: 1 }}>Reply Options</div>
                {selected.replyOptions.map((opt, i) => (
                  <button key={i} onClick={() => replyToEmail(selected.id, i)} style={{ padding: "8px 16px", background: "#1a2a3a", border: "1px solid #3a4a5a", color: "#8ab", borderRadius: 4, cursor: "pointer", fontSize: 12, textAlign: "left", fontFamily: "'Courier New', monospace" }}>
                    {opt.text}
                  </button>
                ))}
              </div>
            )}
            {selected.replied && <div style={{ color: "#5a5", fontSize: 12, marginTop: 12 }}>Replied</div>}
          </>
        ) : (
          <div style={{ color: "#666", textAlign: "center", marginTop: 60 }}>Select an email to read</div>
        )}
      </div>
    </div>
  );
}

function CandidatePipeline() {
  const allCandidates = useGameStore((s) => s.candidates);
  const searchQuery = useGameStore((s) => s.searchQuery);
  const setCandidateStatus = useGameStore((s) => s.setCandidateStatus);
  const archiveCandidate = useGameStore((s) => s.archiveCandidate);
  const setSearchQuery = useGameStore((s) => s.setSearchQuery);

  const [statusFilter, setStatusFilter] = useState<string>("all");

  const active = allCandidates.filter((c) => c.status !== "archived");
  const searched = searchQuery.trim()
    ? (() => {
        const q = searchQuery.toLowerCase();
        return active.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.role.toLowerCase().includes(q) ||
            c.skills.some((s) => s.toLowerCase().includes(q))
        );
      })()
    : active;
  const filtered = statusFilter === "all" ? searched : searched.filter((c) => c.status === statusFilter);

  return (
    <div style={{ padding: 16, overflowY: "auto", height: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ color: "#8aa", fontSize: 12, letterSpacing: 1, textTransform: "uppercase" }}>
          Candidate Pipeline ({filtered.length})
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <input
          type="text"
          placeholder="Search by name, role, or skill..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ flex: 1, padding: "8px 12px", background: "#1a1a2e", border: "1px solid #333", color: "#ccc", borderRadius: 4, fontSize: 12, fontFamily: "'Courier New', monospace", outline: "none" }}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ padding: "8px 12px", background: "#1a1a2e", border: "1px solid #333", color: "#ccc", borderRadius: 4, fontSize: 12, fontFamily: "'Courier New', monospace" }}
        >
          <option value="all">All</option>
          <option value="new">New</option>
          <option value="qualified">Qualified</option>
          <option value="rejected">Rejected</option>
          <option value="hired">Hired</option>
          <option value="interviewed">Interviewed</option>
        </select>
      </div>
      <div style={{ display: "grid", gap: 12 }}>
        {filtered.map((c) => (
          <div key={c.id} style={{ background: "#1a1a2e", borderRadius: 8, padding: 16, border: "1px solid #333" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div>
                <div style={{ color: "#ddd", fontSize: 15, fontWeight: 600 }}>{c.name}</div>
                <div style={{ color: "#888", fontSize: 12 }}>{c.role}</div>
              </div>
              <div style={{
                padding: "4px 10px", borderRadius: 4, fontSize: 11, textTransform: "uppercase", letterSpacing: 1,
                background: c.status === "qualified" ? "#1a4a1a" : c.status === "rejected" ? "#4a1a1a" : c.status === "hired" ? "#1a3a5a" : "#2a2a3e",
                color: c.status === "qualified" ? "#5a5" : c.status === "rejected" ? "#a55" : c.status === "hired" ? "#5af" : "#888",
              }}>
                {c.status}
              </div>
            </div>
            <div style={{ color: "#999", fontSize: 12, marginBottom: 8 }}>Skills: {c.skills.join(", ")}</div>
            <div style={{ color: "#999", fontSize: 12, marginBottom: 8 }}>
              Salary: ${c.salaryAsk.toLocaleString()} &bull; Experience: {c.experience} years
              {c.redFlags.length > 0 && <span style={{ color: "#a55", marginLeft: 8 }}>[{c.redFlags.length} flag{c.redFlags.length > 1 ? "s" : ""}]</span>}
            </div>
            <div style={{ display: "flex", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
              {c.resumeHighlights.map((h, i) => (
                <span key={i} style={{ padding: "2px 8px", background: "#2a2a4e", borderRadius: 4, color: "#aab", fontSize: 10 }}>{h}</span>
              ))}
            </div>
            {(c.status === "new" || c.status === "qualified" || c.status === "rejected") && (
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                {c.status === "new" && (
                  <>
                    <button onClick={() => setCandidateStatus(c.id, "qualified")} style={{ padding: "6px 16px", background: "#1a4a1a", border: "1px solid #3a6a3a", color: "#5a5", borderRadius: 4, cursor: "pointer", fontSize: 12, fontFamily: "'Courier New', monospace" }}>Qualify</button>
                    <button onClick={() => setCandidateStatus(c.id, "rejected")} style={{ padding: "6px 16px", background: "#4a1a1a", border: "1px solid #6a3a3a", color: "#a55", borderRadius: 4, cursor: "pointer", fontSize: 12, fontFamily: "'Courier New', monospace" }}>Reject</button>
                  </>
                )}
                <button onClick={() => archiveCandidate(c.id)} style={{ padding: "6px 16px", background: "#2a2a2a", border: "1px solid #444", color: "#888", borderRadius: 4, cursor: "pointer", fontSize: 12, fontFamily: "'Courier New', monospace" }}>Archive</button>
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ color: "#666", textAlign: "center", padding: 40 }}>No candidates match your search.</div>
        )}
      </div>
    </div>
  );
}

function JobPostForm() {
  const [posted, setPosted] = useState(false);
  const [selectedRole, setSelectedRole] = useState("Senior Frontend Developer");
  const addCandidates = useGameStore((s) => s.addCandidates);
  const week = useGameStore((s) => s.week);
  const getPerkEffect = useGameStore((s) => s.getPerkEffect);

  const handlePost = () => {
    setPosted(true);
    const hasNetworking = getPerkEffect("networkingPro");
    const count = Math.floor(Math.random() * 3) + 3;
    const newCandidates = generateCandidates(count, week, selectedRole, hasNetworking);
    addCandidates(newCandidates);
  };

  return (
    <div style={{ padding: 20 }}>
      <div style={{ color: "#8aa", fontSize: 12, letterSpacing: 1, textTransform: "uppercase", marginBottom: 20 }}>Post a Job</div>
      {posted ? (
        <div style={{ textAlign: "center", padding: 40 }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>&#10003;</div>
          <div style={{ color: "#5a5", fontSize: 16 }}>Job Posted Successfully!</div>
          <div style={{ color: "#888", fontSize: 13, marginTop: 8 }}>New candidates have been added to your pipeline.</div>
          <button onClick={() => setPosted(false)} style={{ marginTop: 20, padding: "8px 20px", background: "#2a2a3e", border: "1px solid #444", color: "#aaa", borderRadius: 4, cursor: "pointer", fontSize: 12, fontFamily: "'Courier New', monospace" }}>
            Post Another
          </button>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 16 }}>
          <div>
            <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 4 }}>Role</label>
            <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)} style={{ width: "100%", padding: "8px 12px", background: "#1a1a2e", border: "1px solid #333", color: "#ccc", borderRadius: 4, fontSize: 14, fontFamily: "'Courier New', monospace" }}>
              <option>Senior Frontend Developer</option>
              <option>Backend Engineer</option>
              <option>Product Designer</option>
              <option>DevOps Engineer</option>
              <option>Junior Developer</option>
              <option>QA Engineer</option>
              <option>Data Engineer</option>
              <option>Engineering Manager</option>
            </select>
          </div>
          <div>
            <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 4 }}>Pay Band</label>
            <select style={{ width: "100%", padding: "8px 12px", background: "#1a1a2e", border: "1px solid #333", color: "#ccc", borderRadius: 4, fontSize: 14, fontFamily: "'Courier New', monospace" }}>
              <option>$70K - $90K (Entry)</option>
              <option>$90K - $120K (Mid)</option>
              <option>$120K - $150K (Senior)</option>
              <option>$150K - $200K (Staff+)</option>
            </select>
          </div>
          <div>
            <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 4 }}>Location</label>
            <select style={{ width: "100%", padding: "8px 12px", background: "#1a1a2e", border: "1px solid #333", color: "#ccc", borderRadius: 4, fontSize: 14, fontFamily: "'Courier New', monospace" }}>
              <option>Remote</option>
              <option>Hybrid</option>
              <option>On-site</option>
            </select>
          </div>
          <button onClick={handlePost} style={{ padding: "10px 24px", background: "#2a4a6a", border: "1px solid #4a6a8a", color: "#acd", borderRadius: 4, cursor: "pointer", fontSize: 14, marginTop: 8, fontFamily: "'Courier New', monospace" }}>
            Post to LinkedIn
          </button>
        </div>
      )}
    </div>
  );
}

export function DeskPhase() {
  const phase = useGameStore((s) => s.phase);
  const setPhase = useGameStore((s) => s.setPhase);
  const showTutorial = useGameStore((s) => s.showTutorial);
  const tutorialType = useGameStore((s) => s.tutorialType);
  const setShowTutorial = useGameStore((s) => s.setShowTutorial);
  const setTutorialType = useGameStore((s) => s.setTutorialType);
  const week = useGameStore((s) => s.week);
  const day = useGameStore((s) => s.day);
  const addEmail = useGameStore((s) => s.addEmail);
  const candidates = useGameStore((s) => s.candidates);
  const [activeTab, setActiveTab] = useState<"email" | "pipeline" | "post">("email");
  const [emailsGenerated, setEmailsGenerated] = useState(false);

  useEffect(() => {
    if (phase !== "desk" || emailsGenerated) return;
    setEmailsGenerated(true);

    if (week > 1 || day > 1) {
      const dailyEmails = generateDailyEmails(week, day);
      dailyEmails.forEach((e) => addEmail(e));

      const followUps = generateFollowUpEmails(candidates, day);
      followUps.forEach((e) => addEmail(e));
    }
  }, [phase, week, day, emailsGenerated, addEmail, candidates]);

  useEffect(() => {
    if (phase === "desk") setEmailsGenerated(false);
  }, [week, day]);

  const dismissTutorial = useCallback(() => {
    setShowTutorial(false);
    setTutorialType(null);
  }, [setShowTutorial, setTutorialType]);

  if (phase !== "desk") return null;

  const tabs = [
    { id: "email" as const, label: "Email" },
    { id: "pipeline" as const, label: "Pipeline" },
    { id: "post" as const, label: "Post Job" },
  ];

  return (
    <>
      {showTutorial && tutorialType === "desk" && week === 1 && day === 1 && (
        <TutorialOverlay onDismiss={dismissTutorial} />
      )}
      <div
        style={{
          position: "fixed",
          top: 60,
          left: "50%",
          transform: "translateX(-50%)",
          width: "min(90vw, 700px)",
          height: "min(70vh, 500px)",
          background: "#12121e",
          borderRadius: 12,
          border: "1px solid #333",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          zIndex: 50,
          boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          fontFamily: "'Courier New', monospace",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #333", padding: "0 16px" }}>
          <div style={{ display: "flex", gap: 0 }}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{ padding: "12px 20px", background: "none", border: "none", color: activeTab === tab.id ? "#ddd" : "#666", fontSize: 13, cursor: "pointer", borderBottom: activeTab === tab.id ? "2px solid #6a8aaa" : "2px solid transparent", fontFamily: "'Courier New', monospace" }}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => { setPhase("meeting"); setTutorialType("meeting"); }}
            style={{ padding: "6px 16px", background: "#2a4a2a", border: "1px solid #3a6a3a", color: "#8b8", borderRadius: 4, cursor: "pointer", fontSize: 11, textTransform: "uppercase", letterSpacing: 1, fontFamily: "'Courier New', monospace" }}
          >
            Go to Meeting &rarr;
          </button>
        </div>
        <div style={{ flex: 1, overflow: "hidden" }}>
          {activeTab === "email" && <EmailClient />}
          {activeTab === "pipeline" && <CandidatePipeline />}
          {activeTab === "post" && <JobPostForm />}
        </div>
      </div>
    </>
  );
}
