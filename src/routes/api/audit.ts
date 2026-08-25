// /api/audit — enterprise quality, accessibility, SEO and performance audit engine.
// Analyzes self-contained HTML documents and returns scores, metrics, and actionable items.

import type { APIEvent } from "@solidjs/start/server";
import type { AuditCheck, AuditResult } from "~/lib/types";

export async function POST(event: APIEvent) {
  const body = await event.request.json();
  const html = String(body.html ?? "");

  if (!html.trim()) {
    return new Response(JSON.stringify({ error: "html content required" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const checklist: AuditCheck[] = [];

  // 1. SEO Checks
  const hasTitle = /<title[^>]*>([^<]+)<\/title>/i.test(html);
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const titleText = titleMatch ? titleMatch[1].trim() : "";
  const titleOptimal = titleText.length >= 10 && titleText.length <= 70;
  checklist.push({
    id: "seo-title",
    category: "seo",
    title: "Document Title Tag",
    passed: hasTitle && titleOptimal,
    message: hasTitle
      ? titleOptimal
        ? `Title is defined and optimal (${titleText.length} chars)`
        : `Title tag exists (${titleText.length} chars) but optimal range is 10-70 characters`
      : "Missing <title> tag in <head>",
    severity: hasTitle ? "warning" : "critical",
  });

  const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(html);
  checklist.push({
    id: "seo-viewport",
    category: "seo",
    title: "Mobile Viewport Meta",
    passed: hasViewport,
    message: hasViewport
      ? "Mobile viewport tag correctly configured"
      : 'Missing <meta name="viewport"> tag',
    severity: "critical",
  });

  const h1Matches = html.match(/<h1[^>]*>/gi) ?? [];
  const singleH1 = h1Matches.length === 1;
  checklist.push({
    id: "seo-h1",
    category: "seo",
    title: "Single Primary Heading (H1)",
    passed: singleH1,
    message: singleH1
      ? "Exactly one primary <h1> tag present"
      : `Found ${h1Matches.length} <h1> tags (expected exactly 1)`,
    severity: "warning",
  });

  // 2. Accessibility Checks (WCAG AA)
  const imgTags = html.match(/<img[^>]+>/gi) ?? [];
  const imgsWithoutAlt = imgTags.filter((img) => !/alt=["'][^"']*["']/i.test(img));
  checklist.push({
    id: "a11y-img-alt",
    category: "a11y",
    title: "Image Alternative Text (Alt)",
    passed: imgsWithoutAlt.length === 0,
    message:
      imgsWithoutAlt.length === 0
        ? `All ${imgTags.length} images have valid alt attributes`
        : `${imgsWithoutAlt.length} image(s) missing descriptive alt attributes`,
    severity: "critical",
  });

  const hasLandmarks =
    /<(nav|header)[^>]*>/i.test(html) &&
    /<(section|main)[^>]*>/i.test(html) &&
    /<footer[^>]*>/i.test(html);
  checklist.push({
    id: "a11y-landmarks",
    category: "a11y",
    title: "Semantic HTML5 Landmarks",
    passed: hasLandmarks,
    message: hasLandmarks
      ? "Page utilizes semantic landmarks (<header>, <section>, <footer>)"
      : "Missing standard semantic landmarks",
    severity: "warning",
  });

  const hasReducedMotion = /prefers-reduced-motion/i.test(html);
  checklist.push({
    id: "a11y-reduced-motion",
    category: "a11y",
    title: "Reduced Motion Query Support",
    passed: hasReducedMotion,
    message: hasReducedMotion
      ? "Respects user prefers-reduced-motion OS preferences"
      : "No prefers-reduced-motion media query found in styles",
    severity: "info",
  });

  // 3. Performance Checks
  const htmlSizeBytes = new Blob([html]).size;
  const sizeOptimal = htmlSizeBytes < 150000;
  checklist.push({
    id: "perf-size",
    category: "perf",
    title: "Document Payload Size",
    passed: sizeOptimal,
    message: `HTML bundle is ${(htmlSizeBytes / 1024).toFixed(1)} KB (target < 150 KB)`,
    severity: sizeOptimal ? "info" : "warning",
  });

  const blockingScripts = (
    html.match(/<script(?![^>]*type=["'](?:application\/ld\+json)["'])[^>]*src=/gi) ?? []
  ).length;
  checklist.push({
    id: "perf-zero-js",
    category: "perf",
    title: "Zero-Dependency Runtime",
    passed: blockingScripts === 0,
    message:
      blockingScripts === 0
        ? "0 blocking external JavaScript scripts (100% self-contained)"
        : `Found ${blockingScripts} external blocking script tags`,
    severity: "warning",
  });

  const lazyImages = (html.match(/<img[^>]+loading=["']lazy["']/gi) ?? []).length;
  const lazyOptimal = imgTags.length === 0 || lazyImages >= imgTags.length - 1;
  checklist.push({
    id: "perf-lazy-img",
    category: "perf",
    title: "Native Image Lazy-Loading",
    passed: lazyOptimal,
    message: lazyOptimal
      ? 'Images utilize native loading="lazy"'
      : `${imgTags.length - lazyImages} images missing lazy loading`,
    severity: "info",
  });

  // 4. Best Practices
  const hasDoctype = /^<!doctype\s+html>/i.test(html.trim());
  checklist.push({
    id: "bp-doctype",
    category: "best-practices",
    title: "HTML5 Doctype Declaration",
    passed: hasDoctype,
    message: hasDoctype ? "Valid <!doctype html> preamble" : "Missing standard HTML5 doctype",
    severity: "critical",
  });

  const hasCharset = /<meta[^>]+charset=["']?utf-8/i.test(html);
  checklist.push({
    id: "bp-charset",
    category: "best-practices",
    title: "UTF-8 Character Encoding",
    passed: hasCharset,
    message: hasCharset ? "UTF-8 encoding declared in <head>" : "Missing UTF-8 charset declaration",
    severity: "warning",
  });

  // Calculate Scores
  const calculateScore = (cat: AuditCheck["category"]) => {
    const items = checklist.filter((c) => c.category === cat);
    if (items.length === 0) return 100;
    const passed = items.filter((c) => c.passed).length;
    return Math.round((passed / items.length) * 100);
  };

  const seoScore = calculateScore("seo");
  const a11yScore = calculateScore("a11y");
  const perfScore = calculateScore("perf");
  const bestPracticesScore = calculateScore("best-practices");
  const overallScore = Math.round(
    seoScore * 0.25 + a11yScore * 0.25 + perfScore * 0.25 + bestPracticesScore * 0.25,
  );

  const headingCount = (html.match(/<h[1-6][^>]*>/gi) ?? []).length;
  const linkCount = (html.match(/<a[^>]+href=/gi) ?? []).length;
  const domElements = (html.match(/<[a-z0-9]+[^>]*>/gi) ?? []).length;

  const result: AuditResult = {
    overallScore,
    seoScore,
    a11yScore,
    perfScore,
    bestPracticesScore,
    metrics: {
      domElements,
      htmlSizeBytes,
      imageCount: imgTags.length,
      headingCount,
      linkCount,
    },
    checklist,
  };

  return new Response(JSON.stringify(result), {
    headers: { "content-type": "application/json" },
  });
}
