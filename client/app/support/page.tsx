import { QrCode, ClipboardCheck, Truck, Files, LifeBuoy } from "lucide-react";
export const metadata = { title: "Help & guidance | 1C Asset Management" };
const guides = [
  {
    id: "getting-started",
    title: "Getting started",
    lead: "Set up a clear foundation for your team.",
    items: [
      "Sign in with your authorised admin or assessor account.",
      "Admins add team members and set their photo upload passwords in Team & asset owners.",
      "Assign a project manager to each asset owner, then register assets against the correct owner and type.",
    ],
    href: "/admin",
    action: "Open team & asset owners",
  },
  {
    id: "asset-records",
    title: "Asset records & assessments",
    lead: "Keep each asset’s information and history together.",
    items: [
      "Use the Asset register to search by asset number, owner, location or vehicle registration.",
      "Open the record and use its tabs for details, assessments, photographs, scan history and QR labels.",
      "Record a condition assessment and next due date. Open its historic report when you need the findings and photos from that assessment.",
    ],
    href: "/workspace?view=register",
    action: "Open asset register",
  },
  {
    id: "site-work",
    title: "QR scans & photographs",
    lead: "Capture evidence against the correct asset.",
    items: [
      "Scan the QR label and sign in as an authorised assessor. The scan time is recorded automatically.",
      "Unlock photo uploads with your admin-issued upload password. Take a photo or select multiple photos.",
      "Add comments for each photograph, then upload. Upload and scan timestamps are server-recorded and cannot be edited.",
    ],
    href: "/workspace",
    action: "Open workspace",
  },
  {
    id: "vehicles",
    title: "Vehicles & maintenance",
    lead: "Follow kilometre readings and upcoming work.",
    items: [
      "Register a vehicle’s type, registration and current odometer. Set service intervals and its next service target.",
      "Start and finish each trip with odometer readings and date/time. Add completed services to the service history.",
      "Vehicle reminders appear within 1,000 km of service or within 30 days of the due date. Use Maintenance to review work across your portfolio.",
    ],
    href: "/workspace?view=maintenance",
    action: "Open maintenance",
  },
  {
    id: "contracts",
    title: "Contracts & project managers",
    lead: "Admin-only document control and review dates.",
    items: [
      "Admins open the Contracts tab on an asset to upload a PDF or Word document and enter signed and expiry dates.",
      "Review reminders begin two calendar months before expiry. The responsible project manager is taken from the asset owner’s details.",
      "Assessors cannot upload, list, view or download contracts. Use the Contract register to review documents across assets.",
    ],
    href: "/workspace?view=contracts",
    action: "Open contract register",
  },
  {
    id: "reports",
    title: "Reports & troubleshooting",
    lead: "Find the right output and resolve common issues.",
    items: [
      "Use Reports for the full portfolio or an individual asset. Save a historic assessment’s report from its assessment record.",
      "If uploads are locked, ask your admin to confirm your photo upload password. Photos must be JPG, PNG or WebP and no larger than 10 MB each.",
      "If a record changed while you were editing it, refresh and review it before saving again. For assistance, give your administrator the asset number and the error shown.",
    ],
    href: "/report",
    action: "Open reports",
  },
];
export default function Support() {
  return (
    <div className="platform-site guidance-site">
      <header className="platform-header">
        <a className="platform-brand" href="/">
          <img src="/1c-logo.png" alt="1C" />
          <span>ASSET MANAGEMENT</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="/">Platform</a>
          <a href="/support" aria-current="page">
            Help & guidance
          </a>
        </nav>
        <a className="button primary" href="/workspace">
          Open workspace
        </a>
      </header>
      <main>
        <section className="guidance-hero">
          <div className="eyebrow">1C USER GUIDE</div>
          <h1>
            The right steps.
            <br />
            In the right place.
          </h1>
          <p>
            Practical guidance for administrators and assessors, from the first
            asset record to day-to-day maintenance.
          </p>
          <div className="guidance-hero-icons">
            <QrCode />
            <ClipboardCheck />
            <Truck />
            <Files />
          </div>
        </section>
        <div className="guidance-breadcrumb">
          <a href="/">Home</a>
          <span>/</span>
          <strong>Help & guidance</strong>
        </div>
        <nav
          className="platform-section-nav guide-tabs"
          aria-label="Guide topics"
        >
          {guides.map((g) => (
            <a key={g.id} href={"#" + g.id}>
              {g.title}
            </a>
          ))}
        </nav>
        <div className="guide-content">
          {guides.map((g, i) => (
            <section id={g.id} key={g.id} className="guide-section">
              <div>
                <div className="eyebrow">
                  {i < 2
                    ? "GETTING ORGANISED"
                    : i < 5
                      ? "DAY-TO-DAY WORK"
                      : "REVIEW & FOLLOW UP"}
                </div>
                <h2>{g.title}</h2>
                <p>{g.lead}</p>
                <a className="button" href={g.href}>
                  {g.action}
                </a>
              </div>
              <ol>
                {g.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            </section>
          ))}
        </div>
        <section className="guidance-finish">
          <LifeBuoy size={32} />
          <div>
            <h2>Keep your asset number close.</h2>
            <p>
              It connects the QR label, site evidence, assessment history and
              the people responsible for the asset.
            </p>
          </div>
          <a className="button primary" href="/workspace?view=register">
            Find an asset
          </a>
        </section>
      </main>
      <footer className="platform-footer">
        <span>1C · Asset Management</span>
        <a href="/">Home</a>
        <span>Empowered by 1 Crew Group</span>
      </footer>
    </div>
  );
}
