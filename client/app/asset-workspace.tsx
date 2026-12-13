"use client";
import { apiRequest } from "@/services/http";
import DemoControls from "./demo-controls";
import MainImageUpload from "./main-image-upload";
import { downloadRegister } from "@/services/assets";
import {
  assetOwners,
  assetTypes,
  assetTypeOf,
  filterPortfolio,
  ownerOptions,
} from "../lib/asset-taxonomy";
import ScanFormEditor from "./admin/scan-form-editor";
import ScanResponseHistory from "./scan-response-history";
import BillboardDocuments from "./billboard-documents";
import { maintenanceStatus as status } from "../lib/maintenance-status";
import PortfolioInfographic from "./portfolio-infographic";
import PortfolioCharts from "./report/portfolio-charts";
import VehicleWorkspace, { VehicleProfileFields } from "./vehicle-workspace";
import VehicleAlerts from "./vehicle-alerts";
import { serviceStatus, type VehicleData } from "../lib/vehicles";
import ScanHistory from "./scan-history";
import { recordedTime } from "../lib/photo-stamp";
import AssetContracts from "./asset-contracts";
import ContractRenewalTab from "./contract-renewal-tab";
import { WorkspaceSidebar, WorkspaceHeader } from "./workspace-navigation";
import MaintenanceModule from "./maintenance-module";
import ContractRegister from "./contract-register";
import AssessmentWorkspace from "./assessment-workspace";
import { assessmentDue } from "../lib/assessments";

import PhotoUploadGate from "./photo-upload-gate";
import { useEffect, useRef, useState } from "react";
import {
  Plus,
  ScanLine,
  MapPin,
  CalendarDays,
  Camera,
  Printer,
  Download,
  X,
  Search,
  Building2,
  LocateFixed,
  QrCode,
  AlertTriangle,
  ClipboardList,
  ChevronRight,
  LayoutDashboard,
  FileText,
  Users,
  Home,
} from "lucide-react";
import QRCode from "qrcode";
import ReportSelector from "./report/report-selector";
import DeletionApprovals, { RequestDeletion } from "./deletion-controls";
import { BrowserQRCodeReader } from "@zxing/browser";
import {
  conditions,
  priorities,
  maintenanceTypes,
  isUrgent,
} from "../lib/ratings";
export type Asset = {
  element?: string;
  serial_number?: string;
  lastAssessmentDate?: string;
  nextAssessmentDate?: string;
  vehicle?: VehicleData;
  assetType: string;
  demo?: boolean;
  id: string;
  location: string;
  company: string;
  advertiser: string;
  contact: string;
  email: string;
  phone: string;
  last: string;
  next: string;
  comments: string;
  gps: string;
  condition: string;
  priority: string;
  maintenanceType: string;
  photos: any[];
};
const blank = (): Asset => ({
  id: "",
  location: "",
  company: "",
  assetType: "",
  advertiser: "",
  contact: "",
  email: "",
  phone: "",
  last: "",
  next: "",
  comments: "",
  gps: "",
  condition: "Not assessed",
  priority: "Not assigned",
  maintenanceType: "Not specified",
  photos: [],
});
const today = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Johannesburg" });

function Label({ asset }: { asset: Asset }) {
  const [qr, setQr] = useState("");
  const [qrError, setQrError] = useState("");
  useEffect(() => {
    setQr("");
    setQrError("");
    QRCode.toDataURL(
      location.origin + "/qr?asset=" + encodeURIComponent(asset.id),
      { width: 900, margin: 4, errorCorrectionLevel: "M" },
    )
      .then(setQr)
      .catch(() =>
        setQrError(
          "Unable to generate the QR code. Reopen this label to try again.",
        ),
      );
  }, [asset.id]);
  function download() {
    const a = document.createElement("a");
    a.href = qr;
    a.download = asset.id + "-QR.png";
    a.click();
  }
  return (
    <>
      <div className="label qr-label" id="print-label">
        <img className="label-logo" src="/1c-logo.png" alt="1C" />
        <strong>{asset.company}</strong>
        {qrError && <p role="alert">{qrError}</p>}
        {qr ? (
          <img className="asset-qr" src={qr} alt={"QR code for " + asset.id} />
        ) : (
          !qrError && <p>Generating QR code…</p>
        )}
        <b className="label-asset-id">{asset.id}</b>
        <p>{asset.location}</p>
        <small>
          Scan to confirm this asset and view its maintenance record
        </small>
      </div>
      <div className="actions no-print">
        <button disabled={!qr} onClick={() => window.print()}>
          <Printer size={17} />
          Print QR label
        </button>
        <button disabled={!qr} onClick={download}>
          <Download size={17} />
          Download QR code
        </button>
      </div>
    </>
  );
}
export default function App({
  user,
}: {
  user: {
    name: string;
    email: string;
    role: string;
    assignedOwners?: string[];
  };
}) {
  const [view, setView] = useState("dashboard");
  const [owner, setOwner] = useState(""),
    [assetType, setAssetType] = useState("");
  const [assets, setAssets] = useState<Asset[]>([]),
    [selected, setSelected] = useState<Asset | null>(null),
    [edit, setEdit] = useState<Asset | null>(null),
    [creating, setCreating] = useState(false),
    [tab, setTab] = useState("details"),
    [query, setQuery] = useState(""),
    [filter, setFilter] = useState("All assets"),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [scan, setScan] = useState(false),
    [scanText, setScanText] = useState(""),
    [scanError, setScanError] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  async function load(focus?: string) {
    const r = await apiRequest("/api/assets", { cache: "no-store" });
    const raw: any = await r.json();
    if (!r.ok) throw Error(raw.error);
    const data: Asset[] = raw.map((a: any) => ({
      ...a,
      assetType: assetTypeOf(a),
      condition: a.condition || "Not assessed",
      priority: a.priority || "Not assigned",
      maintenanceType: a.maintenanceType || "Not specified",
    }));
    setAssets(data);
    const id =
      focus || new URLSearchParams(window.location.search).get("asset");
    if (id) {
      const a = data.find((x: Asset) => x.id === id);
      if (a) {
        setSelected(a);
        const initialTab = new URLSearchParams(window.location.search).get(
          "tab",
        );
        if (
          initialTab &&
          [
            "details",
            "assessments",
            "documents",
            "photos",
            "vehicle",
            "scans",
            "qr",
            ...(user.role === "admin" ? ["contracts", "scan-form"] : []),
          ].includes(initialTab)
        )
          setTab(initialTab);
      } else setError("Asset " + id + " was not found.");
    }
    setLoading(false);
  }
  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    const initialFilter = search.get("filter");
    if (
      initialFilter &&
      [
        "All assets",
        "Urgent",
        "Overdue",
        "Due soon",
        "Scheduled",
        "Not scheduled",
        "Good condition",
        "Non-urgent",
        "Not overdue",
        "P1",
        "P2",
        "P3",
        "P4",
        "Priority not assigned",
      ].includes(initialFilter)
    )
      setFilter(initialFilter);
    setOwner(search.get("owner") || "");
    setAssetType(search.get("type") || "");
    const initialView = search.get("view");
    if (
      initialView &&
      [
        "register",
        "vehicles",
        "maintenance",
        ...(user.role === "admin" ? ["contracts"] : []),
      ].includes(initialView)
    ) {
      setView(initialView);
      if (initialView === "vehicles") setAssetType("Vehicles");
    }
    load().catch((e) => {
      setError(e.message);
      setLoading(false);
    });
    const refresh = () => {
      load().catch((e) => setError(e.message));
    };
    window.addEventListener("assets-updated", refresh);
    return () => window.removeEventListener("assets-updated", refresh);
  }, []);
  useEffect(() => {
    if (view !== "dashboard" || selected || edit) return;
    let pending = false;
    const refresh = async () => {
      if (document.visibilityState === "hidden" || pending) return;
      pending = true;
      try {
        await load();
      } catch (e: any) {
        setError(e.message);
      } finally {
        pending = false;
      }
    };
    const visibility = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const storage = (e: StorageEvent) => {
      if (e.key === "asset-portfolio-updated") void refresh();
    };
    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("asset-portfolio-updates")
        : null;
    if (channel) channel.onmessage = () => void refresh();
    window.addEventListener("focus", visibility);
    window.addEventListener("storage", storage);
    document.addEventListener("visibilitychange", visibility);
    const timer = window.setInterval(() => void refresh(), 5000);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", visibility);
      window.removeEventListener("storage", storage);
      document.removeEventListener("visibilitychange", visibility);
      channel?.close();
    };
  }, [view, selected?.id, !!edit]);
  function open(a: Asset) {
    setSelected(a);
    setEdit(null);
    setTab("details");
    history.replaceState(
      null,
      "",
      "/workspace?asset=" + encodeURIComponent(a.id),
    );
  }

  function navigate(next: string) {
    setView(next);
    setSelected(null);
    setEdit(null);
    setError("");
    setQuery("");
    setFilter("All assets");
    setAssetType(next === "vehicles" ? "Vehicles" : "");
    history.replaceState(
      null,
      "",
      next === "dashboard" ? "/workspace" : "/workspace?view=" + next,
    );
  }
  const registerHref = (nextFilter = "All assets") =>
    "/workspace?" +
    new URLSearchParams({
      view: "register",
      filter: nextFilter,
      ...(owner && { owner }),
      ...(assetType && { type: assetType }),
    }).toString();
  const viewTitle =
    view === "vehicles"
      ? "Vehicles"
      : view === "maintenance"
        ? "Maintenance"
        : view === "contracts"
          ? "Contracts"
          : view === "register"
            ? filter === "Urgent"
              ? "Urgent assets · P1"
              : filter === "Overdue"
                ? "Maintenance overdue"
                : filter === "Due soon"
                  ? "Due in the next 30 days"
                  : "Asset register"
            : "Portfolio overview";
  function find(raw: string) {
    let id = raw.trim();
    try {
      const u = new URL(id);
      id = u.searchParams.get("asset") || id;
    } catch {}
    const a = assets.find((x) => x.id === id.toUpperCase());
    if (a) {
      const href = "/qr?asset=" + encodeURIComponent(a.id);
      const popup = window.open(
        href,
        "board-asset",
        "popup,width=520,height=780",
      );
      if (!popup) window.location.assign(href);
      setScan(false);
      setScanError("");
    } else
      setScanError(
        "No asset matches this QR code. Check the number or register the asset.",
      );
  }
  useEffect(() => {
    if (!scan || !video.current) return;
    let controls: any;
    let cancelled = false;
    const reader = new BrowserQRCodeReader();
    reader
      .decodeFromVideoDevice(undefined, video.current, (result) => {
        if (result && !cancelled) find(result.getText());
      })
      .then((c) => {
        if (cancelled) c.stop();
        else controls = c;
      })
      .catch(() => {
        if (!cancelled)
          setScanError(
            "Camera could not start. Allow camera access, or enter the asset number below.",
          );
      });
    return () => {
      cancelled = true;
      controls?.stop();
    };
  }, [scan, assets]);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!edit) return;
    setBusy(true);
    setError("");
    try {
      const r = await apiRequest("/api/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...edit, mode: creating ? "create" : "edit" }),
      });
      const d: any = await r.json();
      if (!r.ok) throw Error(d.error);
      await load(edit.id);
      if (creating) {
        setTab("qr");
        history.replaceState(
          null,
          "",
          "/workspace?asset=" + encodeURIComponent(edit.id),
        );
      }
      setEdit(null);
      setCreating(false);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function gps() {
    if (!navigator.geolocation) {
      setError("GPS is unavailable on this device.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) =>
        setEdit((a) =>
          a
            ? {
                ...a,
                gps:
                  p.coords.latitude.toFixed(6) +
                  ", " +
                  p.coords.longitude.toFixed(6),
              }
            : a,
        ),
      () =>
        setError(
          "Location could not be captured. Allow location access or enter coordinates manually.",
        ),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  }
  const scoped = filterPortfolio(assets, owner, assetType);
  const reportHref =
    "/report" +
    (owner || assetType
      ? "?" +
        new URLSearchParams({
          ...(owner && { owner }),
          ...(assetType && { type: assetType }),
        }).toString()
      : "");
  const shown = scoped.filter(
    (a) =>
      [
        a.id,
        a.location,
        a.company,
        a.advertiser,
        a.assetType,
        a.vehicle?.registration,
        a.vehicle?.vehicleType,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (filter === "All assets" ||
        (filter === "Urgent"
          ? isUrgent(a)
          : filter === "Good condition"
            ? ["Good", "Very Good"].includes(a.condition)
            : filter === "Non-urgent"
              ? /^P[234]/.test(a.priority)
              : filter === "Not overdue"
                ? ["Scheduled", "Due soon"].includes(status(a))
                : filter === "Priority not assigned"
                  ? !/^P[1-4]/.test(a.priority)
                  : /^P[1-4]$/.test(filter)
                    ? a.priority.startsWith(filter)
                    : status(a) === filter)),
  );
  const urgent = scoped.filter(isUrgent);
  const overdue = scoped.filter((a) => status(a) === "Overdue").length,
    due = scoped.filter((a) => status(a) === "Due soon").length;
  return (
    <div className="app structured-app asset-dark-theme">
      <WorkspaceSidebar
        user={user}
        active={view}
        onNavigate={navigate}
        onScan={() => {
          setScan(true);
          setScanError("");
        }}
      />
      <main>
        <WorkspaceHeader
          title={selected ? selected.id : viewTitle}
          onScan={() => setScan(true)}
        />
        <div className="workspace">
          <nav
            className="mobile-nav no-print"
            aria-label="Mobile workspace navigation"
          >
            {[
              "dashboard",
              "register",
              "vehicles",
              "maintenance",
              ...(user.role === "admin" ? ["contracts"] : []),
            ].map((v) => (
              <button
                key={v}
                className={view === v ? "chosen" : ""}
                onClick={() => navigate(v)}
              >
                {v === "dashboard"
                  ? "Overview"
                  : v === "register"
                    ? "Assets"
                    : v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
            <a href="/report">Reports</a>
            <a href="/support">Help</a>
            {user.role === "admin" && <a href="/admin">Admin</a>}
          </nav>
          <div className="page-heading no-print">
            <div>
              <div className="eyebrow">YOUR ASSET PORTFOLIO</div>
              <h1>
                {viewTitle}
                <span>.</span>
              </h1>
              <p>
                {view === "maintenance"
                  ? "Plan attention by priority, due date and vehicle service target."
                  : view === "contracts"
                    ? "Keep agreements and renewal responsibilities in one place."
                    : view === "vehicles"
                      ? "Fleet records, trip logs and service intervals."
                      : "A clear view of your assets, owners and upcoming work."}
              </p>
            </div>
            {user.role === "admin" && (
              <a className="button" href="/api/assets/export" download>
                Download Excel register
              </a>
            )}
            <button
              className="primary"
              onClick={() => {
                setCreating(true);
                setEdit({
                  ...blank(),
                  assetType: view === "vehicles" ? "Vehicles" : "",
                });
                setSelected(null);
                setError("");
              }}
            >
              <Plus size={20} />
              {view === "vehicles" ? "Register vehicle" : "Register asset"}
            </button>
          </div>
          {view === "vehicles" &&
            !selected &&
            !edit &&
            assets.some((a) => a.demo && a.assetType === "Vehicles") && (
              <section className="panel no-print" aria-label="Vehicle demos">
                <div className="panel-title">
                  <div>
                    <h2>Vehicle demos</h2>
                    <p>
                      Training examples with photos, condition assessments, trip
                      logs and service history. Select a vehicle to explore its
                      record.
                    </p>
                  </div>
                </div>
                <div className="actions">
                  {assets
                    .filter((a) => a.demo && a.assetType === "Vehicles")
                    .map((a) => (
                      <button key={a.id} onClick={() => open(a)}>
                        {a.vehicle?.vehicleType || a.id} ·{" "}
                        {a.vehicle?.registration || a.id}
                      </button>
                    ))}
                </div>
              </section>
            )}
          {view === "dashboard" && !selected && !edit && (
            <div className="dashboard-reports no-print">
              <a className="button primary" href={reportHref}>
                <FileText size={18} />
                {owner || assetType
                  ? "Filtered portfolio summary"
                  : "All assets summary report"}
              </a>
              <ReportSelector
                assets={scoped}
                owner={owner}
                assetType={assetType}
              />
            </div>
          )}
          {error && (
            <div className="error no-print" role="alert">
              {error}
              <button
                onClick={() => {
                  setError("");
                  load().catch((e) => setError(e.message));
                }}
              >
                Retry loading
              </button>
            </div>
          )}
          {!selected && !edit && (
            <section
              className="portfolio-scope no-print"
              aria-label="Filter asset portfolio"
            >
              <div>
                <h2>Asset portfolio</h2>
                {user.role === "assessor" && (
                  <p>
                    {user.assignedOwners?.length
                      ? "Assigned: " + user.assignedOwners.join(", ")
                      : "Ask an admin to assign your portfolio."}{" "}
                    · Vehicles shared across portfolios
                  </p>
                )}
                <p>
                  {scoped.length} of {assets.length} assets ·{" "}
                  {owner || "All owners"} · {assetType || "All asset types"}
                </p>
              </div>
              <label>
                Asset owner
                <select
                  value={owner}
                  onChange={(e) => {
                    setOwner(e.target.value);
                    setAssetType(view === "vehicles" ? "Vehicles" : "");
                  }}
                >
                  <option value="">All asset owners</option>
                  {(user.role === "admin"
                    ? ownerOptions(assets)
                    : user.assignedOwners || []
                  ).map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
              <label>
                Asset type
                <select
                  value={assetType}
                  disabled={view === "vehicles"}
                  onChange={(e) => setAssetType(e.target.value)}
                >
                  <option value="">All asset types</option>
                  {assetTypes.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              {(owner || assetType) && (
                <button
                  onClick={() => {
                    setOwner("");
                    setAssetType(view === "vehicles" ? "Vehicles" : "");
                  }}
                >
                  Clear filters
                </button>
              )}
            </section>
          )}
          {user.role === "admin" &&
            view === "dashboard" &&
            !selected &&
            !edit &&
            !loading && (
              <ContractRenewalTab
                isAdmin={user.role === "admin"}
                assetIds={scoped.map((a) => a.id)}
                owner={owner}
                assetType={assetType}
              />
            )}
          {view === "dashboard" && !selected && !edit && (
            <div
              className="stats no-print"
              aria-label="Open assets by priority"
            >
              <a href={registerHref("Urgent")} className="urgent-stat">
                <span>URGENT ASSETS · P1</span>
                <strong className={urgent.length ? "red" : ""}>
                  {urgent.length.toString().padStart(2, "0")}
                </strong>
                <AlertTriangle />
              </a>
              <a href={registerHref()}>
                <span>REGISTERED ASSETS</span>
                <strong>{scoped.length.toString().padStart(2, "0")}</strong>
                <Building2 />
              </a>
              <a href={registerHref("Overdue")}>
                <span>MAINTENANCE OVERDUE</span>
                <strong className={overdue ? "red" : ""}>
                  {overdue.toString().padStart(2, "0")}
                </strong>
                <CalendarDays />
              </a>
              <a href={registerHref("Due soon")}>
                <span>DUE IN THE NEXT 30 DAYS</span>
                <strong>{due.toString().padStart(2, "0")}</strong>
                <CalendarDays />
              </a>
            </div>
          )}
          {view === "maintenance" &&
            !selected &&
            !edit &&
            !loading &&
            scoped.some((a) => assessmentDue(a)?.alert) && (
              <section className="panel assessment-due-panel no-print">
                <div className="panel-title">
                  <div>
                    <h2>Condition assessments due</h2>
                    <p>Assessments due within 30 days or overdue.</p>
                  </div>
                </div>
                <div className="assessment-due-list">
                  {scoped
                    .filter((a) => assessmentDue(a)?.alert)
                    .map((a) => (
                      <button
                        key={a.id}
                        onClick={() => {
                          open(a);
                          setTab("assessments");
                        }}
                      >
                        <span>
                          <strong>{a.id}</strong>
                          <small>
                            {a.company} · {a.location}
                          </small>
                        </span>
                        <span>
                          {assessmentDue(a)?.label}
                          <small>{a.nextAssessmentDate}</small>
                        </span>
                      </button>
                    ))}
                </div>
              </section>
            )}
          {view === "maintenance" && !selected && !edit && !loading && (
            <VehicleAlerts
              isAdmin={user.role === "admin"}
              assets={scoped}
              onOpen={(id, tab) => {
                const a = assets.find((a) => a.id === id);
                if (a) {
                  open(a);
                  if (tab) setTab(tab);
                }
              }}
            />
          )}

          {view === "dashboard" && !selected && !edit && !loading && (
            <>
              <PortfolioInfographic
                assets={scoped}
                owner={owner}
                assetType={assetType}
              />
              <details className="detailed-portfolio-charts no-print">
                <summary>
                  Detailed condition &amp; maintenance breakdown
                </summary>
                <div className="dashboard-charts">
                  <PortfolioCharts assets={scoped} />
                </div>
              </details>
            </>
          )}
          {user.role === "admin" && !selected && !edit && <DemoControls />}
          {user.role === "admin" &&
            view === "dashboard" &&
            !selected &&
            !edit && <DeletionApprovals />}
          {edit ? (
            <section className="panel no-print">
              <div className="panel-title">
                <h2>
                  {creating ? "Register an asset" : "Edit asset · " + edit.id}
                </h2>
                <button onClick={() => setEdit(null)} aria-label="Close form">
                  <X />
                </button>
              </div>
              <form onSubmit={save}>
                <div className="form-grid">
                  <label>
                    Asset owner *
                    <select
                      required
                      disabled={!creating && user.role !== "admin"}
                      value={edit.company}
                      onChange={(e) =>
                        setEdit({ ...edit, company: e.target.value })
                      }
                    >
                      <option value="">Select asset owner</option>
                      {(user.role === "admin" || edit.assetType === "Vehicles"
                        ? [
                            ...assetOwners,
                            ...(edit.company &&
                            !assetOwners.includes(edit.company)
                              ? [edit.company]
                              : []),
                          ]
                        : user.assignedOwners || []
                      ).map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Asset type *
                    <select
                      required
                      disabled={
                        !edit.company || (!creating && user.role !== "admin")
                      }
                      value={edit.assetType}
                      onChange={(e) =>
                        setEdit({ ...edit, assetType: e.target.value })
                      }
                    >
                      <option value="">Select asset type</option>
                      {assetTypes.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  {[
                    ["id", "Asset number", "e.g. BB-0001"],
                    ["location", "Site location", "Street, suburb, city"],
                    ["advertiser", "Advertiser / brand", "Advertiser company"],
                    ["contact", "Advertiser contact person", "Full name"],
                    ["email", "Advertiser email", "name@company.co.za"],
                    ["phone", "Advertiser phone", "Contact number"],
                    ["last", "Last maintenance date", ""],
                    ["next", "Next maintenance due", ""],
                    ["nextAssessmentDate", "Next condition assessment due", ""],
                  ]
                    .filter(
                      ([key]) =>
                        edit.assetType !== "Vehicles" ||
                        !["advertiser", "contact", "email", "phone"].includes(
                          key,
                        ),
                    )
                    .map(([key, label, placeholder]) => (
                      <label key={key}>
                        {label}
                        {["id", "company", "location"].includes(key) && " *"}
                        <input
                          required={["id", "company", "location"].includes(key)}
                          disabled={key === "id" && !creating}
                          maxLength={key === "id" ? 40 : 500}
                          type={
                            key === "email"
                              ? "email"
                              : ["last", "next", "nextAssessmentDate"].includes(
                                    key,
                                  )
                                ? "date"
                                : "text"
                          }
                          value={(edit as any)[key] || ""}
                          placeholder={placeholder}
                          onChange={(e) =>
                            setEdit({
                              ...edit,
                              [key]:
                                key === "id"
                                  ? e.target.value.toUpperCase()
                                  : e.target.value,
                            })
                          }
                        />
                      </label>
                    ))}
                  {edit.assetType !== "Vehicles" && (
                    <label>
                      GPS coordinates
                      <div className="input-action">
                        <input
                          value={edit.gps}
                          placeholder="Latitude, longitude"
                          onChange={(e) =>
                            setEdit({ ...edit, gps: e.target.value })
                          }
                        />
                        <button
                          type="button"
                          onClick={gps}
                          title="Capture current GPS location"
                        >
                          <LocateFixed size={20} />
                        </button>
                      </div>
                    </label>
                  )}
                  {[
                    ["condition", "Condition rating", conditions],
                    ["priority", "Priority rating", priorities],
                    [
                      "maintenanceType",
                      "Type of maintenance",
                      maintenanceTypes,
                    ],
                  ].map(([key, label, options]) => (
                    <label key={key as string}>
                      {label as string}
                      <select
                        disabled={!creating && key === "condition"}
                        value={(edit as any)[key as string]}
                        onChange={(e) =>
                          setEdit({ ...edit, [key as string]: e.target.value })
                        }
                      >
                        {(options as string[]).map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    </label>
                  ))}
                  {edit.assetType === "Vehicles" && (
                    <VehicleProfileFields
                      value={edit.vehicle}
                      onChange={(vehicle) => setEdit({ ...edit, vehicle })}
                    />
                  )}
                  <label className="full">
                    General comments
                    <textarea
                      rows={4}
                      value={edit.comments}
                      onChange={(e) =>
                        setEdit({ ...edit, comments: e.target.value })
                      }
                      placeholder="Condition, work completed, access notes or maintenance requirements"
                    />
                  </label>
                </div>
                <div className="form-footer">
                  <small>
                    Save the asset to generate its QR code and add asset photos.
                  </small>
                  <button className="primary" disabled={busy}>
                    {busy ? "Saving…" : "Save asset"}
                  </button>
                </div>
              </form>
            </section>
          ) : selected ? (
            <section className="panel">
              <div className="panel-title no-print">
                <div>
                  <button
                    className="text-button"
                    onClick={() => {
                      setSelected(null);
                      setEdit(null);
                      history.replaceState(
                        null,
                        "",
                        view === "register"
                          ? registerHref(filter)
                          : "/workspace?view=" + view,
                      );
                    }}
                  >
                    Back to workspace
                  </button>
                  <h2 className="asset-record-heading">
                    <span className="asset-record-number">{selected.id}</span>{" "}
                    {isUrgent(selected) && (
                      <span className="badge priority-P1">P1 — Urgent</span>
                    )}{" "}
                    <span
                      className={
                        "badge " + status(selected).replaceAll(" ", "-")
                      }
                    >
                      {status(selected)}
                    </span>
                  </h2>
                  <p>
                    {selected.company} · {selected.assetType} ·{" "}
                    {selected.location}
                  </p>
                </div>
                <div className="asset-header-actions">
                  <a
                    className="button"
                    href={"/report?asset=" + encodeURIComponent(selected.id)}
                  >
                    <FileText size={17} />
                    This asset summary report
                  </a>
                  <button
                    onClick={() => {
                      setCreating(false);
                      setEdit({ ...selected });
                    }}
                  >
                    Edit asset
                  </button>
                </div>
              </div>
              {user.role === "admin" && selected.demo && (
                <DemoControls assetId={selected.id} />
              )}
              {user.role === "assessor" && (
                <RequestDeletion key={selected.id} assetId={selected.id} />
              )}
              <div className="tabs no-print">
                {[
                  "details",
                  "assessments",
                  ...(selected.assetType === "Billboards" ? ["documents"] : []),
                  ...(selected.assetType === "Vehicles" ? ["vehicle"] : []),
                  "photos",
                  "scans",
                  ...(user.role === "admin" ? ["contracts", "scan-form"] : []),
                  "qr",
                ].map((t) => (
                  <button
                    className={tab === t ? "chosen" : ""}
                    key={t}
                    onClick={() => {
                      setTab(t);
                      history.replaceState(
                        null,
                        "",
                        "/workspace?asset=" +
                          encodeURIComponent(selected.id) +
                          "&tab=" +
                          t,
                      );
                    }}
                  >
                    {t === "scan-form"
                      ? "Assessor scan form"
                      : t === "documents"
                        ? "Drawings & council approval"
                        : t === "qr"
                          ? "QR code & label"
                          : t === "photos"
                            ? "Asset photos"
                            : t === "contracts"
                              ? "Contracts"
                              : t === "assessments"
                                ? "Assessments"
                                : t === "vehicle"
                                  ? "Vehicle logbook"
                                  : t === "scans"
                                    ? "Scan history"
                                    : "Asset details"}
                  </button>
                ))}
              </div>
              {user.role === "admin" && tab === "scan-form" && (
                <>
                  <a
                    className="button"
                    target="_blank"
                    rel="noreferrer"
                    href={"/qr?asset=" + encodeURIComponent(selected.id)}
                  >
                    Open assessor QR page
                  </a>
                  <ScanFormEditor key={selected.id} asset={selected.id} />
                </>
              )}
              {tab === "documents" && selected.assetType === "Billboards" && (
                <BillboardDocuments key={selected.id} asset={selected.id} />
              )}
              {tab === "vehicle" &&
                selected.assetType === "Vehicles" &&
                selected.vehicle && (
                  <VehicleWorkspace
                    key={selected.id + JSON.stringify(selected.vehicle)}
                    asset={{ id: selected.id, vehicle: selected.vehicle }}
                    onSaved={async () => {
                      await load(selected.id);
                    }}
                  />
                )}
              {tab === "scans" && (
                <>
                  <ScanHistory key={selected.id} asset={selected.id} />
                  <ScanResponseHistory asset={selected.id} />
                </>
              )}
              {tab === "details" && (
                <div className="assessment-summary no-print">
                  <div>
                    <span>Condition</span>
                    <strong>{selected.condition}</strong>
                  </div>
                  <div>
                    <span>Last assessment</span>
                    <strong>
                      {selected.lastAssessmentDate || "No historic record"}
                    </strong>
                  </div>
                  <div>
                    <span>Next assessment due</span>
                    <strong>
                      {selected.nextAssessmentDate || "Not scheduled"}
                    </strong>
                  </div>
                  <button onClick={() => setTab("assessments")}>
                    Record condition assessment
                  </button>
                </div>
              )}
              {tab === "assessments" && (
                <AssessmentWorkspace
                  key={selected.id}
                  asset={selected}
                  onSaved={async () => {
                    await load(selected.id);
                  }}
                  onPhotos={() => setTab("photos")}
                />
              )}
              {tab === "details" && (
                <div className="detail-grid no-print">
                  {[
                    ["Asset owner", selected.company],
                    ["Asset type", selected.assetType],
                    ["Location", selected.location],
                    ["Advertiser", selected.advertiser],
                    ["Contact person", selected.contact],
                    ["Email", selected.email],
                    ["Phone", selected.phone],
                    ["Last maintenance", selected.last],
                    ["Next maintenance due", selected.next],
                    ["GPS coordinates", selected.gps],
                    ["Condition rating", selected.condition],
                    ["Priority rating", selected.priority],
                    ["Type of maintenance", selected.maintenanceType],
                  ]
                    .filter(
                      ([k]) =>
                        selected.assetType !== "Vehicles" ||
                        ![
                          "Advertiser",
                          "Contact person",
                          "Email",
                          "Phone",
                          "GPS coordinates",
                        ].includes(k),
                    )
                    .map(([k, v]) => (
                      <div key={k}>
                        <span>{k}</span>
                        <strong>{v || "Not recorded"}</strong>
                      </div>
                    ))}
                  <div className="full comments">
                    <span>General comments</span>
                    <p>{selected.comments || "No comments recorded."}</p>
                  </div>
                </div>
              )}
              {tab === "photos" && (
                <div className="photo-section no-print">
                  {user.role === "admin" && (
                    <MainImageUpload
                      asset={selected.id}
                      onUploaded={() => load(selected.id)}
                    />
                  )}
                  <PhotoUploadGate
                    asset={selected.id}
                    onUploaded={async () => {
                      await load(selected.id);
                    }}
                  />
                  <div className="photo-grid">
                    {selected.photos.map((p) => (
                      <figure key={p.id}>
                        <a
                          href={"/api/photos/" + p.id}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <img src={"/api/photos/" + p.id} alt={p.name} />
                        </a>
                        <figcaption>
                          <div className="photo-record-caption">
                            <strong>{p.name}</strong>
                            <span>Uploaded: {recordedTime(p.uploaded_at)}</span>
                            {p.scanned_at && (
                              <span>Scanned: {recordedTime(p.scanned_at)}</span>
                            )}
                            {p.uploaded_by && (
                              <span>Assessor: {p.uploaded_by}</span>
                            )}
                            {p.comment && <p>{p.comment}</p>}
                          </div>
                          <button
                            disabled={busy}
                            onClick={async () => {
                              if (!confirm("Remove this photo?")) return;
                              setBusy(true);
                              try {
                                const r = await apiRequest(
                                  "/api/photos/" + p.id,
                                  { method: "DELETE" },
                                );
                                if (!r.ok)
                                  throw Error("Unable to remove photo");
                                await load(selected.id);
                              } catch (e: any) {
                                setError(e.message);
                              } finally {
                                setBusy(false);
                              }
                            }}
                            aria-label="Remove photo"
                          >
                            <X size={16} />
                          </button>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              )}
              {user.role === "admin" && tab === "contracts" && (
                <AssetContracts
                  key={selected.id}
                  asset={selected.id}
                  owner={selected.company}
                />
              )}{" "}
              {tab === "qr" && (
                <div className="barcode-section">
                  <p className="no-print">
                    Print and attach this label to the asset. Scan the QR code
                    to open this asset’s separate asset card. Photo uploads
                    require assessor sign-in and an upload password.
                  </p>
                  <Label asset={selected} />
                </div>
              )}
            </section>
          ) : view === "dashboard" ? (
            <section className="workspace-next no-print">
              <div>
                <h2>Choose your next task</h2>
                <p>
                  Keep the overview focused. Use the dedicated modules for
                  day-to-day work.
                </p>
              </div>
              <div>
                <button onClick={() => navigate("register")}>
                  Browse asset register
                </button>
                <button onClick={() => navigate("maintenance")}>
                  Review maintenance
                </button>
                <a href="/support">Read the user guide</a>
              </div>
            </section>
          ) : view === "maintenance" ? (
            <MaintenanceModule
              assets={scoped}
              onOpen={(id) => {
                const a = assets.find((a) => a.id === id);
                if (a) open(a);
              }}
            />
          ) : view === "contracts" && user.role === "admin" ? (
            <ContractRegister
              assetIds={scoped.map((a) => a.id)}
              onOpen={(id) => {
                const a = assets.find((a) => a.id === id);
                if (a) {
                  open(a);
                  setTab("contracts");
                }
              }}
            />
          ) : (
            <section className="panel register no-print">
              <div className="register-toolbar">
                <div>
                  <a className="text-button" href="/workspace">
                    Back to portfolio overview
                  </a>
                  <h2>
                    {filter === "All assets"
                      ? "Assets"
                      : filter === "Urgent"
                        ? "P1 urgent assets"
                        : filter === "Overdue"
                          ? "Overdue assets"
                          : filter === "Due soon"
                            ? "Assets due soon"
                            : filter}{" "}
                    <span>{shown.length}</span>
                  </h2>
                </div>
                <div className="tools">
                  <div className="search">
                    <Search size={18} />
                    <input
                      placeholder="Search asset, type, location or advertiser"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    {[
                      "All assets",
                      "Urgent",
                      "Overdue",
                      "Due soon",
                      "Scheduled",
                      "Not scheduled",
                      "Good condition",
                      "Non-urgent",
                      "Not overdue",
                      "P1",
                      "P2",
                      "P3",
                      "P4",
                      "Priority not assigned",
                    ].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </div>
              </div>
              {loading ? (
                <div className="empty">Loading your asset register…</div>
              ) : shown.length ? (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>ASSET / LOCATION</th>
                        <th>OWNER / ADVERTISER</th>
                        <th>ASSET TYPE</th>
                        <th>CONDITION / PRIORITY</th>
                        <th>MAINTENANCE TYPE</th>
                        <th>LAST MAINTENANCE</th>
                        <th>NEXT DUE</th>
                        <th>STATUS</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {shown.map((a) => (
                        <tr
                          key={a.id}
                          className={isUrgent(a) ? "urgent-row" : ""}
                          onClick={() => open(a)}
                        >
                          <td>
                            <button
                              className="asset-link"
                              onClick={() => open(a)}
                            >
                              {a.id}
                            </button>
                            <span>
                              <MapPin size={14} />
                              {a.location}
                            </span>
                          </td>
                          <td>
                            <b>{a.company}</b>
                            <span>
                              {a.advertiser || "No advertiser recorded"}
                            </span>
                          </td>
                          <td>
                            {a.assetType}
                            {a.vehicle && (
                              <span>
                                {a.vehicle.registration} ·{" "}
                                {a.vehicle.vehicleType}
                              </span>
                            )}
                          </td>
                          <td>
                            <span
                              className={
                                "badge condition-" +
                                a.condition.replaceAll(" ", "-")
                              }
                            >
                              {a.condition}
                            </span>
                            <span
                              className={
                                "badge priority-" +
                                (a.priority.startsWith("P")
                                  ? a.priority.slice(0, 2)
                                  : "none")
                              }
                            >
                              {a.priority}
                            </span>
                          </td>
                          <td>{a.maintenanceType}</td>
                          <td>{a.last || "—"}</td>
                          <td>
                            {a.assetType === "Vehicles" && a.vehicle ? (
                              <>
                                {a.vehicle.nextServiceKm === undefined
                                  ? ""
                                  : a.vehicle.nextServiceKm.toLocaleString() +
                                    " km"}
                                <span>{a.vehicle.nextServiceDate || ""}</span>
                              </>
                            ) : (
                              a.next || "—"
                            )}
                          </td>
                          <td>
                            <span
                              className={
                                "badge " + status(a).replaceAll(" ", "-")
                              }
                            >
                              {status(a)}
                            </span>
                          </td>
                          <td>
                            <ChevronRight size={18} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty">
                  <div className="empty-icon">
                    <QrCode size={42} />
                  </div>
                  <h3>
                    {assets.length
                      ? "No matching assets"
                      : "Your first asset starts here"}
                  </h3>
                  <p>
                    {assets.length
                      ? "Try another search or maintenance filter."
                      : "Register the asset, capture its site details and generate a label."}
                  </p>
                  {!assets.length && (
                    <button
                      className="primary"
                      onClick={() => {
                        setCreating(true);
                        setEdit(blank());
                      }}
                    >
                      <Plus size={18} />
                      Register your first asset
                    </button>
                  )}
                </div>
              )}
              <div className="register-foot">
                <span>Permanent asset numbers · Live maintenance records</span>
                <span>1C</span>
              </div>
            </section>
          )}
        </div>
      </main>
      {scan && (
        <div className="overlay no-print">
          <section className="scan-modal">
            <div className="panel-title">
              <h2>Scan an asset</h2>
              <button onClick={() => setScan(false)} aria-label="Close scanner">
                <X />
              </button>
            </div>
            <div className="camera-view">
              <video ref={video} autoPlay muted playsInline />
              <div className="scan-frame" />
            </div>
            <p>Point your camera at a QR label.</p>
            {scanError && <div className="error">{scanError}</div>}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                find(scanText);
              }}
            >
              <label>
                Or enter the asset number
                <input
                  autoCapitalize="characters"
                  value={scanText}
                  onChange={(e) => setScanText(e.target.value)}
                  placeholder="BB-0001"
                  required
                />
              </label>
              <button className="primary">Open asset</button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
