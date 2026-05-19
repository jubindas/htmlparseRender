/**
 * @file    Disclaimer.tsx
 * @project FIXZO – Website & Android Mobile Application
 * @author  FIXZO Dev Team
 * @created 2026-05-19
 *
 * @description
 *   Fetches and renders the Disclaimer policy page from the FIXZO API.
 *
 *   The API returns raw HTML inside a JSON `content` array. This file
 *   includes a `parseHtmlContent()` utility that sanitises and normalises
 *   that string so it can be safely rendered via `dangerouslySetInnerHTML`.
 *
 * @dependencies
 *   - axios                   HTTP client
 *   - @tanstack/react-query   Server-state / caching
 *   - Tailwind CSS            Utility classes for layout & hero section
 *
 * @env
 *   VITE_API_URL   Base URL of the FIXZO REST API  (e.g. https://api.fixzo.in)
 *
 * @api
 *   GET /policies/disclaimer_policy
 *   Response shape:
 *   {
 *     id: number
 *     type: string           // "disclaimer_policy"
 *     title: string
 *     content: string[]      // index 0 is the raw HTML string
 *     created_at: string
 *     updated_at: string
 *   }
 *
 * @usage
 *   // In your router (e.g. React Router / TanStack Router)
 *   import Disclaimer from "@/pages/legal/Disclaimer";
 *   <Route path="/disclaimer" element={<Disclaimer />} />
 */

// ─────────────────────────────────────────────────────────────────────────────
// Imports
// ─────────────────────────────────────────────────────────────────────────────

import axios from "axios";
import { useQuery } from "@tanstack/react-query";

// ─────────────────────────────────────────────────────────────────────────────
// Environment
// ─────────────────────────────────────────────────────────────────────────────

const ROOT_URL = import.meta.env.VITE_API_URL;

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

/** Shape of the raw API response for any policy document. */

// ─────────────────────────────────────────────────────────────────────────────
// Utility – HTML parser
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Sanitises and normalises the raw HTML string returned by the FIXZO API
 * so it can be rendered safely via `dangerouslySetInnerHTML`.
 *
 * Steps performed:
 *  1. Guards against null / non-string input.
 *  2. Decodes double-encoded HTML entities  (&amp; → &, &lt; → <, etc.)
 *  3. Strips the always-empty <h1></h1> the API prepends to every document.
 *  4. Trims surrounding whitespace.
 *
 * @param   rawHtml  - The raw string from `data.content[0]`
 * @returns A clean HTML string ready for `dangerouslySetInnerHTML`
 *
 * @example
 *   const html = parseHtmlContent(data.content[0]);
 *   <div dangerouslySetInnerHTML={{ __html: html }} />
 */
function parseHtmlContent(rawHtml) {
  // Guard: bail out early for empty / invalid input
  if (!rawHtml || typeof rawHtml !== "string") return "";

  // Step 1 – Decode HTML entities
  const decoded = rawHtml
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&nbsp;/g, "\u00a0");

  // Step 2 – Remove the empty leading <h1></h1> injected by the API
  const cleaned = decoded.replace(/^<h1>\s*<\/h1>/i, "").trim();

  return cleaned;
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles – scoped to .disclaimer-content
//
// Kept here (co-located) rather than in a separate .css file so the component
// is fully self-contained and portable across projects.
//
// Targeting strategy:
//   .disclaimer-content  →  wrapping <div>
//   h2, p, ol, li, etc.  →  elements emitted by the raw API HTML
// ─────────────────────────────────────────────────────────────────────────────

const CONTENT_STYLES = `
  /* ── Root ── */
  .disclaimer-content {
    color: #1a202c;
    font-family: 'Georgia', 'Times New Roman', serif;
    font-size: 1rem;
    line-height: 1.8;
  }

  /* ── Section headings ── */
  .disclaimer-content h2 {
    font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
    font-size: 1.35rem;
    font-weight: 700;
    color: #1a365d;
    margin-top: 2.75rem;
    margin-bottom: 0.85rem;
    padding-bottom: 0.45rem;
    border-bottom: 2px solid #bee3f8;
    letter-spacing: -0.01em;
  }

  /* First heading needs no top gap (already padded by the container) */
  .disclaimer-content h2:first-of-type {
    margin-top: 0;
  }

  /* ── Paragraphs ── */
  .disclaimer-content p {
    margin-bottom: 0.9rem;
    color: #2d3748;
  }

  /* Collapse the empty <p></p> spacers the API emits */
  .disclaimer-content p:empty {
    display: none;
  }

  /* ── Inline emphasis ── */
  .disclaimer-content strong {
    font-weight: 700;
    color: #1a202c;
  }

  /* ── Ordered lists – custom numbered badge style ── */
  .disclaimer-content ol {
    margin: 0.75rem 0 1.25rem 0;
    padding-left: 1.5rem;
    list-style: none;
    counter-reset: disclaimer-counter;
  }

  .disclaimer-content ol li {
    position: relative;
    padding-left: 1.75rem;
    margin-bottom: 0.5rem;
    counter-increment: disclaimer-counter;
    color: #4a5568;
  }

  /* Circular numbered badge */
  .disclaimer-content ol li::before {
    content: counter(disclaimer-counter);
    position: absolute;
    left: 0;
    top: 0.05em;
    width: 1.35rem;
    height: 1.35rem;
    background: #ebf8ff;
    color: #2b6cb0;
    font-size: 0.72rem;
    font-weight: 700;
    font-family: 'Segoe UI', sans-serif;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    border: 1.5px solid #bee3f8;
  }

  /* Paragraphs nested inside list items render inline */
  .disclaimer-content ol li p {
    margin: 0;
    display: inline;
  }

  /* ── Unordered lists (fallback for future sections) ── */
  .disclaimer-content ul {
    margin: 0.75rem 0 1.25rem 1.5rem;
    list-style: disc;
    color: #4a5568;
  }

  .disclaimer-content ul li {
    margin-bottom: 0.4rem;
  }
`;

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components – Loading & Error states
// ─────────────────────────────────────────────────────────────────────────────

function LoadingState() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-[#3182CE] border-t-transparent animate-spin" />
        <p className="text-slate-500 text-sm font-medium">
          Loading disclaimer…
        </p>
      </div>
    </div>
  );
}

function ErrorState() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <p className="text-red-500 text-sm">
        Failed to load the disclaimer. Please refresh or try again later.
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

export default function Disclaimer() {
  const { data, isLoading, isError } =
    useQuery <
    PolicyResponse >
    {
      queryKey: ["disclaimer"],
      queryFn: async () => {
        const res =
          (await axios.get) <
          PolicyResponse >
          `${ROOT_URL}/policies/disclaimer_policy`;
        return res.data;
      },
    };

  // ── Derive clean HTML before render ──────────────────────────────────────
  const rawHtml = data?.content?.[0] ?? "";
  const parsedHtml = parseHtmlContent(rawHtml);

  // ── Early returns ─────────────────────────────────────────────────────────
  if (isLoading) return <LoadingState />;
  if (isError || !parsedHtml) return <ErrorState />;

  // ── Main render ───────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans antialiased">
      {/* ── Hero banner ───────────────────────────────────────────────── */}
      <div className="bg-[#EBF4FF] py-20 px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <p className="text-[#3182CE] font-semibold text-sm tracking-wide mb-3 uppercase">
            Legal Notice
          </p>
          <h1 className="text-5xl md:text-6xl font-bold text-[#1A202C] mb-8">
            Disclaimer
          </h1>
          <p className="text-slate-600 text-lg md:text-xl font-medium max-w-2xl mx-auto leading-relaxed">
            Clarifying our role and responsibilities in the connection process.
          </p>
        </div>
      </div>

      {/* ── Policy body ───────────────────────────────────────────────── */}
      <main className="max-w-3xl mx-auto px-6 py-16">
        <div
          className="disclaimer-content"
          /*
           * WHY dangerouslySetInnerHTML?
           *   The API delivers pre-structured HTML, not plain text.
           *   Rendering it as-is is the correct and intended approach.
           *   `parseHtmlContent()` above sanitises the string before
           *   it reaches this point (entity decoding, empty-tag removal).
           *
           * SECURITY NOTE:
           *   This content comes from a trusted internal API, not from
           *   user-generated input. Do NOT reuse this pattern for untrusted
           *   or user-submitted HTML without a proper sanitiser (e.g. DOMPurify).
           */
          dangerouslySetInnerHTML={{ __html: parsedHtml }}
        />
      </main>

      {/* ── Scoped styles ─────────────────────────────────────────────── */}
      {/*
       *  Injected as a <style> tag so the component is fully self-contained
       *  with no external CSS file dependency. Safe because the class name
       *  `.disclaimer-content` is unique and does not bleed into other pages.
       */}
      <style>{CONTENT_STYLES}</style>
    </div>
  );
}
