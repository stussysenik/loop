// Core domain types for the Loop generation harness.
// Everything flows through these shapes — DB, generator, UI.

export type PaletteName = "indigo" | "emerald" | "rose" | "amber" | "slate" | "sky";

export type SiteType = "saas" | "portfolio" | "restaurant" | "event" | "product";

export interface Palette {
  name: PaletteName;
  bg: string; // page background
  surface: string; // card/feature bg
  text: string; // body text
  heading: string; // heading text
  accent: string; // primary accent
  accentSoft: string; // accent hover / gradient end
  accentInk: string; // text on accent bg
  muted: string; // subtle borders, muted text
  gradient: string; // hero gradient CSS value
}

export interface ParsedIntent {
  productName: string;
  tagline: string;
  siteType: SiteType;
  palette: PaletteName;
  mood: string;
  features: Array<[title: string, body: string]>;
  cta: string;
}

export interface VersionMeta {
  title: string;
  palette: PaletteName;
  siteType: SiteType;
  sections: string[];
}

export interface Version {
  id: string;
  html: string; // full self-contained generated HTML document
  prompt: string; // the prompt that produced this version
  createdAt: number;
  meta: VersionMeta;
}

export interface Project {
  id: string;
  name: string;
  prompt: string;
  createdAt: number;
  versions: Version[];
  currentVersionId: string;
}

// The single source of truth — one database, one shape.
export interface Database {
  projects: Project[];
  activeProjectId: string | null;
}

export const SCHEMA_VERSION = 1;

export interface DatabaseWrapper {
  schema: number;
  db: Database;
}

export type EditorView = "canvas" | "blocks" | "assets" | "code" | "database" | "deploy";

export type DeviceViewport = "desktop" | "tablet" | "mobile";

export interface ImageMedia {
  id: string;
  url: string;
  thumbUrl: string;
  title: string;
  photographer: string;
  photographerUrl: string;
  width: number;
  height: number;
  category: string;
}

export interface AuditCheck {
  id: string;
  category: "seo" | "a11y" | "perf" | "best-practices";
  title: string;
  passed: boolean;
  message: string;
  severity: "critical" | "warning" | "info";
}

export interface AuditResult {
  overallScore: number;
  seoScore: number;
  a11yScore: number;
  perfScore: number;
  bestPracticesScore: number;
  metrics: {
    domElements: number;
    htmlSizeBytes: number;
    imageCount: number;
    headingCount: number;
    linkCount: number;
  };
  checklist: AuditCheck[];
}

export interface DeployResult {
  deploymentId: string;
  status: "ready" | "building" | "failed";
  stagingUrl: string;
  deployedAt: number;
  edgeRegions: string[];
  ttfbMs: number;
  sslStatus: "active" | "provisioning";
  logs: string[];
}

export interface SqlQueryResult {
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
  executionTimeMs: number;
}
