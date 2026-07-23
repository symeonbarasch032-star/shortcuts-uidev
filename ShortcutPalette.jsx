import { useEffect, useRef, useState } from "react";

const COLORS = {
  ink: "#1A1815",
  panel: "#221F1A",
  panelBorder: "#3A362E",
  keycapFill: "#2C2822",
  keycapBorder: "#4A4436",
  text: "#E9E2D1",
  textDim: "#9C9384",
  accent: "#C98A3B",
  accentSoft: "rgba(201,138,59,0.16)",
};

const COMMANDS = [
  { group: "Editor", label: "Command Palette", keys: ["⌘", "⇧", "P"] },
  { group: "Editor", label: "Quick Open File", keys: ["⌘", "P"] },
  { group: "Editor", label: "Toggle Terminal", keys: ["⌃", "`"] },
  { group: "Editor", label: "Add Cursor Below", keys: ["⌘", "D"] },
  { group: "Editor", label: "Format Document", keys: ["⇧", "⌥", "F"] },
  { group: "Editor", label: "Go to Definition", keys: ["F12"] },
  { group: "DevTools", label: "Open DevTools", keys: ["⌘", "⌥", "I"] },
  { group: "DevTools", label: "Inspect Element", keys: ["⌘", "⇧", "C"] },
  { group: "DevTools", label: "Toggle Device Toolbar", keys: ["⌘", "⇧", "M"] },
  { group: "DevTools", label: "Open Console", keys: ["⌘", "⌥", "J"] },
  { group: "Design", label: "Zoom to Fit", keys: ["⇧", "1"] },
  { group: "Design", label: "Insert Frame", keys: ["F"] },
  { group: "Design", label: "Create Component", keys: ["⌘", "⌥", "K"] },
  { group: "Browser", label: "New Tab", keys: ["⌘", "T"] },
  { group: "Browser", label: "Reopen Closed Tab", keys: ["⌘", "⇧", "T"] },
  { group: "Browser", label: "Focus Address Bar", keys: ["⌘", "L"] },
  { group: "Browser", label: "Find on Page", keys: ["⌘", "F"] },
  { group: "Browser", label: "Hard Reload", keys: ["⌘", "⇧", "R"] },
  { group: "Terminal", label: "Clear Screen", keys: ["⌘", "K"] },
  { group: "Terminal", label: "Search Command History", keys: ["⌃", "R"] },
  { group: "Terminal", label: "Move to Start of Line", keys: ["⌃", "A"] },
  { group: "Terminal", label: "Move to End of Line", keys: ["⌃", "E"] },
  { group: "Terminal", label: "Cancel Running Command", keys: ["⌃", "C"] },
  { group: "Terminal", label: "Autocomplete", keys: ["Tab"] },
  { group: "macOS", label: "Spotlight Search", keys: ["⌘", "Space"] },
  { group: "macOS", label: "Mission Control", keys: ["⌃", "↑"] },
  { group: "macOS", label: "Screenshot Selection", keys: ["⌘", "⇧", "4"] },
  { group: "macOS", label: "Quick Look", keys: ["Space"] },
  { group: "Accessibility", label: "Toggle Zoom", keys: ["⌥", "⌘", "8"] },
  { group: "Accessibility", label: "Zoom In", keys: ["⌥", "⌘", "="] },
  { group: "Accessibility", label: "Zoom Out", keys: ["⌥", "⌘", "-"] },
  { group: "Accessibility", label: "Toggle VoiceOver", keys: ["⌘", "F5"] },
];

function Key({ children }) {
  return (
    <span
      className="inline-flex items-center justify-center rounded px-1.5 py-0.5 text-xs font-medium"
      style={{
        fontFamily: "'IBM Plex Mono', monospace",
        background: COLORS.keycapFill,
        color: COLORS.text,
        border: `1px solid ${COLORS.keycapBorder}`,
        boxShadow: `0 1px 0 ${COLORS.keycapBorder}, inset 0 1px 0 rgba(255,255,255,0.05)`,
      }}
    >
      {children}
    </span>
  );
}

export default function ShortcutPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [toast, setToast] = useState(null);
  const inputRef = useRef(null);

  const filtered = COMMANDS.filter((c) =>
    (c.group + " " + c.label).toLowerCase().includes(query.toLowerCase())
  );

  const rows = [];
  let lastGroup = null;
  filtered.forEach((cmd) => {
    rows.push({ ...cmd, showGroup: cmd.group !== lastGroup });
    lastGroup = cmd.group;
  });

  useEffect(() => {
    setActiveIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 10);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1600);
    return () => clearTimeout(t);
  }, [toast]);

  function selectCommand(cmd) {
    const combo = cmd.keys.join(" ");
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(combo).catch(() => {});
    }
    setToast(`${combo} copied — ${cmd.label}`);
    setIsOpen(false);
    setQuery("");
  }

  useEffect(() => {
    function onKeyDown(e) {
      const opensPalette =
        e.key === "/" || (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey));

      if (!isOpen && opensPalette) {
        e.preventDefault();
        setIsOpen(true);
        return;
      }
      if (!isOpen) return;

      if (e.key === "Escape") {
        e.preventDefault();
        setIsOpen(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, rows.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const cmd = rows[activeIndex];
        if (cmd) selectCommand(cmd);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center px-4"
      style={{ background: COLORS.ink, fontFamily: "'IBM Plex Sans', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@500;600&display=swap');
        @keyframes overlayIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes panelIn { from { opacity: 0; transform: translateY(-8px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes toastPop {
          0% { opacity: 0; transform: translate(-50%, 8px); }
          10% { opacity: 1; transform: translate(-50%, 0); }
          85% { opacity: 1; transform: translate(-50%, 0); }
          100% { opacity: 0; transform: translate(-50%, 8px); }
        }
        .palette-input:focus, button:focus-visible {
          outline: 2px solid ${COLORS.accent};
          outline-offset: 2px;
        }
        @media (prefers-reduced-motion: reduce) {
          * { animation: none !important; transition: none !important; }
        }
      `}</style>

      <p
        className="text-xs uppercase mb-3"
        style={{ color: COLORS.textDim, letterSpacing: "0.25em" }}
      >
        shortcuts-uidev
      </p>
      <h1 className="text-2xl font-semibold mb-6 text-center" style={{ color: COLORS.text }}>
        Every command, one keystroke away
      </h1>

      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-3 rounded-lg px-4 py-3 w-full max-w-md text-left"
        style={{ background: COLORS.panel, border: `1px solid ${COLORS.panelBorder}`, color: COLORS.textDim }}
      >
        <span className="flex-1 text-sm">Search commands…</span>
        <Key>/</Key>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 flex items-start justify-center pt-24 px-4 z-50"
          style={{ background: "rgba(10,9,7,0.6)", backdropFilter: "blur(2px)", animation: "overlayIn 0.15s ease" }}
          onClick={() => setIsOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl overflow-hidden"
            style={{
              background: COLORS.panel,
              border: `1px solid ${COLORS.panelBorder}`,
              boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
              animation: "panelIn 0.15s ease",
            }}
          >
            <div
              className="flex items-center gap-2 px-4 py-3"
              style={{ borderBottom: `1px solid ${COLORS.panelBorder}` }}
            >
              <span style={{ color: COLORS.textDim }}>⌕</span>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command…"
                aria-label="Search commands"
                className="palette-input flex-1 bg-transparent outline-none text-sm"
                style={{ color: COLORS.text }}
              />
              <Key>esc</Key>
            </div>

            <div role="listbox" aria-label="Commands" className="max-h-80 overflow-y-auto py-2">
              {rows.length === 0 && (
                <p className="px-4 py-6 text-sm text-center" style={{ color: COLORS.textDim }}>
                  No commands match "{query}". Try a different search.
                </p>
              )}
              {rows.map((cmd, i) => (
                <div key={cmd.group + cmd.label}>
                  {cmd.showGroup && (
                    <p
                      className="px-4 pt-3 pb-1 text-xs uppercase font-medium"
                      style={{ color: COLORS.textDim, letterSpacing: "0.15em" }}
                    >
                      {cmd.group}
                    </p>
                  )}
                  <div
                    role="option"
                    aria-selected={i === activeIndex}
                    onMouseEnter={() => setActiveIndex(i)}
                    onClick={() => selectCommand(cmd)}
                    className="flex items-center justify-between mx-2 px-3 py-2 rounded-lg cursor-pointer text-sm"
                    style={{
                      background: i === activeIndex ? COLORS.accentSoft : "transparent",
                      borderLeft: i === activeIndex ? `2px solid ${COLORS.accent}` : "2px solid transparent",
                      color: COLORS.text,
                    }}
                  >
                    <span>{cmd.label}</span>
                    <span className="flex gap-1">
                      {cmd.keys.map((k, ki) => (
                        <Key key={ki}>{k}</Key>
                      ))}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div
              className="flex items-center gap-4 px-4 py-2 text-xs"
              style={{ borderTop: `1px solid ${COLORS.panelBorder}`, color: COLORS.textDim }}
            >
              <span className="flex items-center gap-1">
                <Key>↑</Key>
                <Key>↓</Key> navigate
              </span>
              <span className="flex items-center gap-1">
                <Key>↵</Key> copy
              </span>
              <span className="flex items-center gap-1">
                <Key>esc</Key> close
              </span>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          key={toast}
          className="fixed bottom-8 left-1/2 px-4 py-2 rounded-lg text-sm"
          style={{
            background: COLORS.panel,
            border: `1px solid ${COLORS.panelBorder}`,
            color: COLORS.text,
            animation: "toastPop 1.6s ease forwards",
            transform: "translateX(-50%)",
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
