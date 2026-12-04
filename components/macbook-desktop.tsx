import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { MacbookFinder, type FinderLocation } from "@/components/macbook-finder";
import { MacOSMenuBar } from "@/components/ui/mac-os-menu-bar";
import { Terminal } from "@/components/ui/terminal";
import { DocumentWindow } from "@/components/ui/safari-01";
import type { DocumentFile, HomeEntry } from "@/lib/macbook-shell";
import { MacbookPro } from "@/components/ui/macbook-pro";
import MacOSDock, { type DockApp } from "@/components/ui/mac-os-dock";

// One row per Dock item, in screen order. Its id names public/macbook/icons/<id>.webp.
// Set running or badge to reproduce the starting Dock. utility separates the trailing items.
const apps: DockApp[] = [
  { id: "finder", name: "Finder", running: true },
  { id: "terminal", name: "Terminal" },
  { id: "launchpad", name: "Launchpad" },
  { id: "safari", name: "Safari", running: true },
  { id: "notion", name: "Notion", running: true },
  { id: "chatgpt", name: "ChatGPT", badge: 1 },
  { id: "claude", name: "Claude" },
  { id: "vscode", name: "Visual Studio Code", running: true },
  { id: "vibe", name: "Mistral Vibe", running: true },
  { id: "zed", name: "Zed" },
  { id: "teams", name: "Microsoft Teams" },
  { id: "slack", name: "Slack", running: true },
  { id: "whatsapp", name: "WhatsApp", badge: 35, running: true },
  { id: "folder", name: "Folder", utility: true },
  { id: "trash", name: "Trash", utility: true },
];

const dateFormat = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Berlin", weekday: "long", month: "long", day: "numeric" });
const menuDate = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Berlin", weekday: "short", month: "short", day: "numeric" });
const timeFormat = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });

export function MacbookDesktop({ files = [] }: { files?: HomeEntry[] }) {
  const [locked, setLocked] = useState(true);
  const [app, setApp] = useState<"Finder" | "Terminal">("Finder");
  const [finder, setFinder] = useState<FinderLocation | null>(null);
  const [icons, setIcons] = useState(false);
  const [visible, setVisible] = useState(true);
  const [now, setNow] = useState<Date | null>(null);
  const [file, setFile] = useState<DocumentFile | null>(null);
  const [muted, setMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const expandButton = useRef<HTMLButtonElement>(null);
  const openSound = useRef<HTMLAudioElement>(null);
  const enter = useRef<HTMLButtonElement>(null);
  const time = now ? timeFormat.format(now) : "–:––";
  useEffect(() => {
    if (!expanded) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function keydown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      setExpanded(false);
      expandButton.current?.focus({ preventScroll: true });
    }
    window.addEventListener("keydown", keydown, true);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", keydown, true);
    };
  }, [expanded]);
  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!locked) return;
    function keydown(event: KeyboardEvent) {
      if (event.key !== "Enter" || event.repeat || event.target !== document.body) return;
      const box = enter.current?.getBoundingClientRect();
      if (box && box.top >= 0 && box.bottom <= window.innerHeight) {
        event.preventDefault();
        enter.current?.click();
      }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [locked]);

  function openDocument(document: DocumentFile) {
    if (file?.path === document.path) return;
    setFile(document);
    const sound = openSound.current;
    if (sound && !muted) {
      if (!sound.paused && !sound.ended) {
        sound.pause();
        sound.currentTime = 0;
      }
      void sound.play().catch(() => { /* Playback can be blocked by the browser. */ });
    }
  }

  function go(path: string, searching = false) {
    setApp("Finder");
    setFinder({ path, searching });
  }
  function showTerminal() {
    setFinder(null);
    setVisible(true);
    setApp("Terminal");
    requestAnimationFrame(() => document.getElementById("mac-command")?.focus({ preventScroll: true }));
  }
  function closeWindow() {
    if (finder) { setFinder(null); setApp(visible ? "Terminal" : "Finder"); }
    else { setVisible(false); setApp("Finder"); }
  }

  return (
    <div className="macbook-desktop" data-expanded={expanded || undefined}>
      <audio ref={openSound} src="/macbook/document-open.wav" preload="none" muted={muted} />
      <MacbookPro src="/macbook/wallpaper.webp" role="img" aria-label="Arda’s MacBook Pro with the wallpaper “do first, perfect later.”" />
      <div className="macbook-screen" style={expanded ? { backgroundImage: "url('/macbook/wallpaper.webp')" } : undefined}>
        {locked ? <div className="mac-lock">
          <div className="mac-lock-clock"><span>{now && dateFormat.format(now)}</span><strong>{time}</strong></div>
          <button ref={enter} className="mac-unlock" onClick={() => { setApp("Finder"); setFinder(null); setVisible(true); setLocked(false); }}>
            <b>Arda Taş</b>
            <span className="mac-unlock-key">Press Enter to unlock ↵</span>
            <span className="mac-unlock-touch">Tap to unlock</span>
          </button>
        </div> : <>
          <MacOSMenuBar app={app} clock={now ? menuDate.format(now).replace(/,/g, "") + "  " + time : time}
            files={files} icons={icons} muted={muted} toggleMute={() => setMuted(value => !value)} go={go} search={() => go("/", true)} showTerminal={showTerminal}
            setView={value => { setIcons(value); go(finder?.path ?? "/"); }} closeWindow={closeWindow}
            lock={() => { setFile(null); setLocked(true); requestAnimationFrame(() => enter.current?.focus({ preventScroll: true })); }} />
          <Terminal files={files} visible={visible && !finder} onActivate={() => setApp("Terminal")} onHide={closeWindow} onOpen={openDocument} />
          {finder && <MacbookFinder location={finder} files={files} icons={icons} go={go} open={openDocument} close={closeWindow} />}
          <MacOSDock apps={apps} launch={{ finder: () => go("/"), terminal: showTerminal }} terminalOpen={visible} />
        </>}
      </div>
      <button ref={expandButton} type="button" className="macbook-expand"
        aria-label={expanded ? "Exit fullscreen (Esc)" : "Expand MacBook screen"}
        title={expanded ? "Exit fullscreen (Esc)" : "Expand MacBook screen"}
        aria-pressed={expanded} onClick={() => setExpanded(value => !value)}>
        {expanded ? <Minimize2 size={18} aria-hidden="true" /> : <Maximize2 size={18} aria-hidden="true" />}
      </button>
      {file && <DocumentWindow key={file.path} file={file} onClose={() => {
        setFile(null);
        if (finder) document.querySelector<HTMLElement>(".mac-finder-files button")?.focus({ preventScroll: true });
        else document.getElementById("mac-command")?.focus({ preventScroll: true });
      }} />}
    </div>
  );
}
