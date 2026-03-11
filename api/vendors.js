// Vercel Serverless Function — proxy vers Webflow CMS API
// Endpoint: GET /api/vendors

const VENDORS_COLLECTION_ID = "69862ce694b00c8016b0d27c";
const COUNTRIES_COLLECTION_ID = "698649307ba15ce8eeff97be";
const WEBFLOW_CDN = "https://api-cdn.webflow.com/v2/collections";
const WEBFLOW_API = "https://api.webflow.com/v2/collections";

/**
 * Fetch collection schema to extract option field mappings (e.g. category).
 * Returns a map of { fieldSlug: { optionId: optionName } }
 */
async function fetchOptionFields(collectionId, token) {
  const url = `${WEBFLOW_API}/${collectionId}`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      accept: "application/json",
    },
  });
  if (!response.ok) return {};

  const data = await response.json();
  const result = {};
  for (const field of data.fields || []) {
    if (field.type === "Option" && Array.isArray(field.validations?.options)) {
      const map = {};
      for (const opt of field.validations.options) {
        map[opt.id] = opt.name;
      }
      result[field.slug] = map;
    }
  }
  return result;
}

async function fetchAllItems(collectionId, token) {
  const items = [];
  let offset = 0;
  const limit = 100;

  while (true) {
    const url = `${WEBFLOW_CDN}/${collectionId}/items/live?limit=${limit}&offset=${offset}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        accept: "application/json",
      },
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Webflow API error ${response.status}: ${text}`);
    }

    const data = await response.json();
    const batch = data.items || [];
    items.push(...batch);

    if (batch.length < limit || items.length >= (data.pagination?.total ?? Infinity)) {
      break;
    }
    offset += limit;
  }

  return items;
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.WEBFLOW_API_TOKEN;
  if (!token) {
    console.error("WEBFLOW_API_TOKEN env var is missing");
    return res.status(500).json({ error: "Server configuration error" });
  }

  try {
    // Fetch countries, vendors and collection schema in parallel
    const [countries, vendors, optionFields] = await Promise.all([
      fetchAllItems(COUNTRIES_COLLECTION_ID, token),
      fetchAllItems(VENDORS_COLLECTION_ID, token),
      fetchOptionFields(VENDORS_COLLECTION_ID, token),
    ]);

    // Build country ID → ISO code lookup
    const countryMap = {};
    for (const c of countries) {
      const code = typeof c.fieldData.code === "string" ? c.fieldData.code.trim().toUpperCase() : "";
      countryMap[c.id] = code;
    }

    // Resolve multi-reference country IDs to ISO codes on each vendor
    for (const vendor of vendors) {
      const refs = vendor.fieldData["countries-ref"];
      if (Array.isArray(refs) && refs.length > 0) {
        vendor.fieldData._countryCodes = Array.from(
          new Set(
            refs
              .map((id) => countryMap[id])
              .filter(Boolean)
          )
        );
      }
    }

    // Resolve category option IDs to human-readable names
    const categoryMap = optionFields["category"] || {};
    for (const vendor of vendors) {
      const catId = vendor.fieldData.category;
      if (catId && categoryMap[catId]) {
        vendor.fieldData._categoryName = categoryMap[catId];
      }
    }

    // Cache 5 min côté CDN, 1 min côté browser
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=60");
    res.setHeader("Access-Control-Allow-Origin", "*");
    return res.status(200).json({ items: vendors });
  } catch (err) {
    console.error("Proxy error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
