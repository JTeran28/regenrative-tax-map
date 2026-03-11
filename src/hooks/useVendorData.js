import { useState, useEffect } from "react";
import { vendors as staticVendors } from "../data/vendorsData";

// Webflow CMS category option IDs -> labels
const CATEGORY_MAP = {
  be467df3e02fb084ce27946fb6a99ff9: "KYB & Business Data",
  "6fe5f66651012177935c4aee3e58bf75": "KYB Data & Documents",
  d4357345cdd0deefb5de294ff253d430: "Identification & Verification",
  f7d4c5fc9edd7636cd50f79402da3cc2: "AML Screening",
  "8ababee0df21abd20ff0adae62059140": "Risk Assessment",
  "5992783fbdf0e2746d3cb75dbec70014": "Document Verification",
  cd8b972957357b2d0c20ce8cb6984cb5: "Fraud Prevention",
  "9ca3ea9f4b7d127aba9dcb7664cdc555": "Data Analytics & Compliance",
};

/**
 * Parse a single CMS item into the vendor shape used by the app.
 */
function parseCmsItem(item) {
  const fd = item.fieldData;
  const isWorldwide = !!fd["is-worldwide"];

  // Prefer resolved country codes from proxy (_countryCodes),
  // fall back to legacy comma-separated text field (countries)
  let countries = [];
  if (!isWorldwide) {
    if (Array.isArray(fd._countryCodes) && fd._countryCodes.length > 0) {
      countries = fd._countryCodes
        .map((c) => String(c).trim().toUpperCase())
        .filter(Boolean);
    } else if (fd.countries) {
      countries = fd.countries
        .split(",")
        .map((c) => c.trim().toUpperCase())
        .filter(Boolean);
    }
  }
  countries = Array.from(new Set(countries));

  return {
    id: fd.slug || item.id,
    name: fd.name,
    description: fd.description || "",
    category: fd._categoryName || CATEGORY_MAP[fd.category] || fd.category || "Other",
    worldwide: isWorldwide,
    countries,
    logo: fd.logo?.url || null,
  };
}

/**
 * Fetch vendors via the Vercel serverless proxy (/api/vendors).
 * The proxy handles Webflow API auth + pagination server-side.
 */
async function fetchCmsVendors() {
  const res = await fetch("/api/vendors");
  if (!res.ok) throw new Error(`CMS fetch failed: ${res.status}`);
  const data = await res.json();
  const items = data.items || [];
  return items.map(parseCmsItem).sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Hook: returns { vendors, loading, error, source }.
 * Tries to fetch live CMS data; falls back to static vendorsData.js.
 */
export default function useVendorData() {
  const [vendors, setVendors] = useState(staticVendors);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [source, setSource] = useState("static");

  useEffect(() => {
    let cancelled = false;

    fetchCmsVendors()
      .then((parsed) => {
        if (!cancelled && parsed.length > 0) {
          setVendors(parsed);
          setSource("cms");
        }
      })
      .catch((err) => {
        // Silently fall back to static data
        if (!cancelled) {
          setError(err.message);
          setSource("static");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { vendors, loading, error, source };
}

// Re-export parser for potential use in build scripts
export { parseCmsItem, CATEGORY_MAP };
