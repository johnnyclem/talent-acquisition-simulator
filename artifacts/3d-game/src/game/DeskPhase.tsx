import { useState } from "react";
import { useGameStore } from "./store";

function EmailClient() {
  const emails = useGameStore((s) => s.emails);
  const markEmailRead = useGameStore((s) => s.markEmailRead);
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);

  const selected = emails.find((e) => e.id === selectedEmail);
  const unreadCount = emails.filter((e) => !e.read).length;

  return (
    <div style={{ display: "flex", height: "100%", gap: 1 }}>
      <div
        style={{
          width: 240,
          background: "#1a1a2e",
          borderRight: "1px solid #333",
          overflowY: "auto",
        }}
      >
        <div
          style={{
            padding: "12px 16px",
            borderBottom: "1px solid #333",
            color: "#8aa",
            fontSize: 12,
            letterSpacing: 1,
            textTransform: "uppercase",
          }}
        >
          Inbox {unreadCount > 0 && <span style={{ color: "#ff6b6b" }}>({unreadCount})</span>}
        </div>
        {emails.map((email) => (
          <div
            key={email.id}
            onClick={() => {
              setSelectedEmail(email.id);
              if (!email.read) markEmailRead(email.id);
            }}
            style={{
              padding: "10px 16px",
              borderBottom: "1px solid #222",
              cursor: "pointer",
              background: selectedEmail === email.id ? "#2a2a4e" : "transparent",
              opacity: email.read ? 0.7 : 1,
            }}
          >
            <div style={{ color: email.read ? "#888" : "#ddd", fontSize: 13, fontWeight: email.read ? 400 : 700 }}>
              {email.sender}
            </div>
            <div style={{ color: email.read ? "#666" : "#aaa", fontSize: 11, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {email.subject}
            </div>
          </div>
        ))}
      </div>
      <div style={{ flex: 1, padding: 20, overflowY: "auto" }}>
        {selected ? (
          <>
            <div style={{ color: "#ccc", fontSize: 18, marginBottom: 4 }}>{selected.subject}</div>
            <div style={{ color: "#888", fontSize: 12, marginBottom: 16 }}>From: {selected.sender}</div>
            <div style={{ color: "#bbb", fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{selected.body}</div>
          </>
        ) : (
          <div style={{ color: "#666", textAlign: "center", marginTop: 60 }}>Select an email to read</div>
        )}
      </div>
    </div>
  );
}

function CandidatePipeline() {
  const candidates = useGameStore((s) => s.candidates);
  const setCandidateStatus = useGameStore((s) => s.setCandidateStatus);

  return (
    <div style={{ padding: 16, overflowY: "auto", height: "100%" }}>
      <div style={{ color: "#8aa", fontSize: 12, letterSpacing: 1, textTransform: "uppercase", marginBottom: 16 }}>
        Candidate Pipeline
      </div>
      <div style={{ display: "grid", gap: 12 }}>
        {candidates.map((c) => (
          <div
            key={c.id}
            style={{
              background: "#1a1a2e",
              borderRadius: 8,
              padding: 16,
              border: "1px solid #333",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div>
                <div style={{ color: "#ddd", fontSize: 15, fontWeight: 600 }}>{c.name}</div>
                <div style={{ color: "#888", fontSize: 12 }}>{c.role}</div>
              </div>
              <div
                style={{
                  padding: "4px 10px",
                  borderRadius: 4,
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: 1,
                  background:
                    c.status === "qualified" ? "#1a4a1a" : c.status === "rejected" ? "#4a1a1a" : c.status === "hired" ? "#1a3a5a" : "#2a2a3e",
                  color:
                    c.status === "qualified" ? "#5a5" : c.status === "rejected" ? "#a55" : c.status === "hired" ? "#5af" : "#888",
                }}
              >
                {c.status}
              </div>
            </div>
            <div style={{ color: "#999", fontSize: 12, marginBottom: 8 }}>
              Skills: {c.skills.join(", ")}
            </div>
            <div style={{ color: "#999", fontSize: 12, marginBottom: 8 }}>
              Salary: ${c.salaryAsk.toLocaleString()} &bull; Experience: {c.experience} years
            </div>
            <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
              {c.resumeHighlights.map((h, i) => (
                <span key={i} style={{ padding: "2px 8px", background: "#2a2a4e", borderRadius: 4, color: "#aab", fontSize: 10 }}>
                  {h}
                </span>
              ))}
            </div>
            {c.status === "new" && (
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <button
                  onClick={() => setCandidateStatus(c.id, "qualified")}
                  style={{
                    padding: "6px 16px",
                    background: "#1a4a1a",
                    border: "1px solid #3a6a3a",
                    color: "#5a5",
                    borderRadius: 4,
                    cursor: "pointer",
                    fontSize: 12,
                  }}
                >
                  Qualify
                </button>
                <button
                  onClick={() => setCandidateStatus(c.id, "rejected")}
                  style={{
                    padding: "6px 16px",
                    background: "#4a1a1a",
                    border: "1px solid #6a3a3a",
                    color: "#a55",
                    borderRadius: 4,
                    cursor: "pointer",
                    fontSize: 12,
                  }}
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function JobPostForm() {
  const [posted, setPosted] = useState(false);

  return (
    <div style={{ padding: 20 }}>
      <div style={{ color: "#8aa", fontSize: 12, letterSpacing: 1, textTransform: "uppercase", marginBottom: 20 }}>
        Post a Job
      </div>
      {posted ? (
        <div style={{ textAlign: "center", padding: 40 }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>&#10003;</div>
          <div style={{ color: "#5a5", fontSize: 16 }}>Job Posted Successfully!</div>
          <div style={{ color: "#888", fontSize: 13, marginTop: 8 }}>New candidates will appear in your pipeline tomorrow.</div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 16 }}>
          <div>
            <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 4 }}>Role</label>
            <select
              style={{
                width: "100%",
                padding: "8px 12px",
                background: "#1a1a2e",
                border: "1px solid #333",
                color: "#ccc",
                borderRadius: 4,
                fontSize: 14,
              }}
            >
              <option>Senior Frontend Developer</option>
              <option>Backend Engineer</option>
              <option>Product Designer</option>
              <option>DevOps Engineer</option>
              <option>Junior Developer</option>
            </select>
          </div>
          <div>
            <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 4 }}>Pay Band</label>
            <select
              style={{
                width: "100%",
                padding: "8px 12px",
                background: "#1a1a2e",
                border: "1px solid #333",
                color: "#ccc",
                borderRadius: 4,
                fontSize: 14,
              }}
            >
              <option>$70K - $90K (Entry)</option>
              <option>$90K - $120K (Mid)</option>
              <option>$120K - $150K (Senior)</option>
              <option>$150K - $180K (Staff)</option>
            </select>
          </div>
          <div>
            <label style={{ color: "#888", fontSize: 12, display: "block", marginBottom: 4 }}>Location</label>
            <select
              style={{
                width: "100%",
                padding: "8px 12px",
                background: "#1a1a2e",
                border: "1px solid #333",
                color: "#ccc",
                borderRadius: 4,
                fontSize: 14,
              }}
            >
              <option>Remote</option>
              <option>Hybrid</option>
              <option>On-site</option>
            </select>
          </div>
          <button
            onClick={() => setPosted(true)}
            style={{
              padding: "10px 24px",
              background: "#2a4a6a",
              border: "1px solid #4a6a8a",
              color: "#acd",
              borderRadius: 4,
              cursor: "pointer",
              fontSize: 14,
              marginTop: 8,
            }}
          >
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
  const [activeTab, setActiveTab] = useState<"email" | "pipeline" | "post">("email");

  if (phase !== "desk") return null;

  const tabs = [
    { id: "email" as const, label: "Email" },
    { id: "pipeline" as const, label: "Pipeline" },
    { id: "post" as const, label: "Post Job" },
  ];

  return (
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
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid #333",
          padding: "0 16px",
        }}
      >
        <div style={{ display: "flex", gap: 0 }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: "12px 20px",
                background: "none",
                border: "none",
                color: activeTab === tab.id ? "#ddd" : "#666",
                fontSize: 13,
                cursor: "pointer",
                borderBottom: activeTab === tab.id ? "2px solid #6a8aaa" : "2px solid transparent",
                fontFamily: "'Courier New', monospace",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => {
            setPhase("meeting");
          }}
          style={{
            padding: "6px 16px",
            background: "#2a4a2a",
            border: "1px solid #3a6a3a",
            color: "#8b8",
            borderRadius: 4,
            cursor: "pointer",
            fontSize: 11,
            textTransform: "uppercase",
            letterSpacing: 1,
            fontFamily: "'Courier New', monospace",
          }}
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
  );
}
