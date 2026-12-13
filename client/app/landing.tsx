"use client";
import AccountForm from "./account-form";
import { ShieldCheck, ClipboardCheck, QrCode, Camera } from "lucide-react";
export function Landing({ account = false }: { account?: boolean }) {
  return (
    <div className="billboard-login">
      <header className="billboard-login-header">
        <a className="billboard-login-brand" href="/">
          <img src="/1c-logo-dark.png" alt="1C" />
          <span>OUTDOOR ADVERTISING</span>
        </a>
        <nav aria-label="Sign in options">
          <a className="hero-login-button" href="/login?role=admin#account">
            <ShieldCheck size={20} />
            Admin login
          </a>
          <a className="hero-login-button" href="/login?role=assessor#account">
            <ClipboardCheck size={20} />
            Assessor login
          </a>
          <a className="hero-login-button" href="/login#account">
            Account
          </a>
          <a className="hero-login-button hero-login-primary" href="/workspace">
            Open dashboard
          </a>
        </nav>
      </header>
      <main className="billboard-login-main">
        <div className="billboard-login-copy">
          <div className="billboard-login-eyebrow">ASSET MANAGEMENT</div>
          <h1>
            Your boards.
            <br />
            Your maintenance.
            <br />
            <span>One place.</span>
          </h1>
          <p>
            Identify the right board, record its condition and keep your
            <br className="hero-desktop-break" /> crew focused on the work that
            matters.
          </p>
          <ul className="billboard-login-features">
            <li>
              <QrCode size={23} />
              QR asset labels
            </li>
            <li>
              <ClipboardCheck size={23} />
              Condition &amp; priority
            </li>
            <li>
              <Camera size={23} />
              Asset photographs
            </li>
          </ul>
        </div>
        {account && <AccountForm />}
      </main>
      <footer className="billboard-login-footer">
        <span>1C · Asset management</span>
        <span>Scan. Assess. Maintain.</span>
      </footer>
    </div>
  );
}
