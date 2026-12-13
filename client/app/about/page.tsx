"use client";
import { useAuth } from "@/contexts/auth-context";
import {
  QrCode,
  ClipboardCheck,
  Truck,
  Files,
  LayoutDashboard,
  LifeBuoy,
  ShieldCheck,
} from "lucide-react";
export default function About() {
  const { user: member } = useAuth();
  return (
    <div className="platform-site">
      <header className="platform-header">
        <a className="platform-brand" href="/">
          <img src="/1c-logo.png" alt="1C" />
          <span>ASSET MANAGEMENT</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#platform">Platform</a>
          <a href="#workflow">How it works</a>
          <a href="/support">Help & guidance</a>
        </nav>
        <a className="button primary" href={member ? "/workspace" : "/login"}>
          {member ? "Open workspace" : "Team sign in"}
        </a>
      </header>
      <main>
        <section className="platform-hero">
          <div className="platform-hero-copy">
            <div className="eyebrow">YOUR COMPLETE ASSET WORKSPACE</div>
            <h1>
              One portfolio.
              <br />A clearer view.
            </h1>
            <p>
              Organise your assets, record site assessments and keep
              maintenance, vehicles and contracts in the right place.
            </p>
            <div className="platform-hero-actions">
              <a className="button primary" href="/workspace">
                Open asset workspace
              </a>
              <a
                className="button platform-outline"
                href="/support#getting-started"
              >
                Getting started
              </a>
            </div>
            <div className="platform-hero-label">
              <QrCode size={18} />
              Scan. Assess. Maintain.
            </div>
          </div>
          <div className="platform-hero-image">
            <img
              src="/billboard-welcome.png"
              alt="Outdoor advertising structure"
            />
            <div>
              <span>BUILT AROUND YOUR ASSETS</span>
              <p>Billboards · TVs · Ball Washers · Clocks · Vehicles</p>
            </div>
          </div>
        </section>
        <nav className="platform-section-nav" aria-label="Page sections">
          <a href="#platform">Explore the platform</a>
          <a href="#workflow">Your working process</a>
          <a href="#access">Admin & assessor access</a>
          <a href="/support">Help & guidance</a>
        </nav>
        <section id="platform" className="platform-section">
          <div className="section-intro">
            <div className="eyebrow">A PLACE FOR EVERY TASK</div>
            <h2>
              A structured workspace.
              <br />
              From overview to evidence.
            </h2>
            <p>
              Start with the portfolio overview, then open the module you need.
              Every record stays connected to its asset number and owner.
            </p>
          </div>
          <div className="platform-modules">
            {[
              {
                icon: LayoutDashboard,
                title: "Portfolio overview",
                text: "See condition, priority, asset types and upcoming work across owners.",
                href: "/workspace",
              },
              {
                icon: ClipboardCheck,
                title: "Asset register & assessments",
                text: "Open an asset record, capture findings and revisit earlier condition assessments.",
                href: "/workspace?view=register",
              },
              {
                icon: Truck,
                title: "Vehicles & maintenance",
                text: "Manage trip readings, service history, intervals and maintenance targets.",
                href: "/workspace?view=vehicles",
              },
              {
                icon: Files,
                title: "Contracts & responsibilities",
                text: "Admins manage signed documents, expiry dates and assigned project managers.",
                href: "/workspace?view=contracts",
              },
            ].map(({ icon: Icon, title, text, href }) => (
              <a key={title} href={href}>
                <Icon size={26} />
                <h3>{title}</h3>
                <p>{text}</p>
                <span>Open module</span>
              </a>
            ))}
          </div>
        </section>
        <section id="workflow" className="platform-section platform-workflow">
          <div className="section-intro">
            <div className="eyebrow">A CONSISTENT WAY TO WORK</div>
            <h2>Identify. Record. Review.</h2>
            <p>
              Give office teams and assessors a shared path from an asset label
              to an informed maintenance decision.
            </p>
          </div>
          <div className="workflow-steps">
            <article>
              <QrCode size={28} />
              <h3>Identify the asset</h3>
              <p>
                Register the owner and asset type. Print its QR label so the
                crew can confirm the correct asset on site.
              </p>
            </article>
            <article>
              <ClipboardCheck size={28} />
              <h3>Record the evidence</h3>
              <p>
                Assess condition, upload timestamped photographs and record the
                work or next assessment required.
              </p>
            </article>
            <article>
              <LayoutDashboard size={28} />
              <h3>Review and follow up</h3>
              <p>
                Use dedicated maintenance, contract and report views to find
                what needs attention next.
              </p>
            </article>
          </div>
        </section>
        <section id="access" className="platform-section access-section">
          <div>
            <div className="eyebrow">THE RIGHT ACCESS</div>
            <h2>A workspace for your team.</h2>
            <p>
              Admins manage people, owners and contracts. Assessors capture site
              information and assessment evidence.
            </p>
          </div>
          <div className="access-links">
            <a href="/login?role=admin">
              <ShieldCheck size={24} />
              <span>
                <strong>Administrator</strong>
                <small>Team, owners and contract management</small>
              </span>
            </a>
            <a href="/login?role=assessor">
              <ClipboardCheck size={24} />
              <span>
                <strong>Assessor</strong>
                <small>Site records, photographs and assessments</small>
              </span>
            </a>
            <a href="/support">
              <LifeBuoy size={24} />
              <span>
                <strong>Help & guidance</strong>
                <small>Find the steps for your next task</small>
              </span>
            </a>
          </div>
        </section>
      </main>
      <footer className="platform-footer">
        <span>1C · Asset Management</span>
        <nav>
          <a href="/support">Help & guidance</a>
          <a href="/workspace">Workspace</a>
          <a href="/login">Account</a>
        </nav>
        <span>Empowered by 1 Crew Group</span>
      </footer>
    </div>
  );
}
