import { useState } from "react";
import { Check, Copy, Github, Mail } from "lucide-react";

const EMAIL = "sumon.tuhin00@gmail.com";
const GITHUB_URL = "https://github.com/darkhumor009";

type CopyStatus = "idle" | "copied" | "error";

export default function Footer() {
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };

  return (
    <footer className="app-footer">
      <div className="footer-description">
        <a className="footer-brand" href="#" aria-label="Fieldnote home">Fieldnote<span>.</span></a>
        <p>Practical surveying calculations and field-ready engineering tools.</p>
        <small className="footer-utility">Survey calculations stay in your browser.</small>
      </div>
      <div className="footer-contact">
        <span className="footer-label">CONTACT</span>
        <a className="footer-email" href={`mailto:${EMAIL}`}><Mail size={16} />{EMAIL}</a>
        <button className="footer-copy" type="button" onClick={() => { void copyEmail(); }}>
          {copyStatus === "copied" ? <Check size={15} /> : <Copy size={15} />}
          {copyStatus === "copied" ? "Copied" : "Copy email"}
        </button>
        <span className="footer-copy-status" aria-live="polite">
          {copyStatus === "error" ? "Clipboard unavailable; use the email link." : ""}
        </span>
      </div>
      <nav className="footer-socials" aria-label="Social links">
        <a href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="GitHub profile">
          <Github size={19} />
          <span>GitHub</span>
        </a>
      </nav>
    </footer>
  );
}
