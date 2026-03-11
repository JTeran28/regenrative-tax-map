import { useMemo } from "react";
import { countryNames, getCountryFlag } from "../data/countries";

const CATEGORY_COLORS = {
  "KYB & Business Data": "#3B82F6",
  "Identification & Verification": "#8B5CF6",
  "AML Screening": "#EF4444",
  "Risk Assessment": "#A855F7",
  "Document Verification": "#F59E0B",
  "Fraud Prevention": "#EC4899",
  "Data Analytics & Compliance": "#14B8A6",
};

function getCategoryColor(category) {
  return CATEGORY_COLORS[category] || "#9CA3AF";
}

export default function CountryModal({
  countryCode,
  countryName,
  vendors,
  onClose,
  onVendorSelect,
  isMobile,
}) {
  const vendorsInCountry = useMemo(() => {
    if (!countryCode) return [];
    return vendors.filter((v) => {
      if (v.worldwide) return true;
      return v.countries && v.countries.includes(countryCode);
    });
  }, [vendors, countryCode]);

  if (!countryCode) return null;

  const flag = getCountryFlag(countryCode);

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div
        style={isMobile ? styles.modalMobile : styles.modal}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <span style={styles.flag}>{flag}</span>
            <h2 style={styles.title}>Vendors covering {countryName}</h2>
            <span style={styles.badge}>{vendorsInCountry.length}</span>
          </div>
          <button
            onClick={onClose}
            style={styles.closeBtn}
            aria-label="Close"
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#F3F4F6";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
          >
            <XIcon />
          </button>
        </div>

        {/* Grid */}
        <div style={styles.body}>
          {vendorsInCountry.length === 0 ? (
            <div style={styles.emptyState}>No vendors cover this country yet.</div>
          ) : (
            <div style={isMobile ? styles.gridMobile : styles.grid}>
              {vendorsInCountry.map((vendor) => (
                <VendorModalCard
                  key={vendor.id}
                  vendor={vendor}
                  onSelect={() => onVendorSelect && onVendorSelect(vendor)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function VendorModalCard({ vendor, onSelect }) {
  const color = getCategoryColor(vendor.category);
  const countryCount = vendor.worldwide
    ? Object.keys(countryNames).length
    : (vendor.countries || []).length;

  const coverageChips = useMemo(() => {
    if (vendor.worldwide) return null;
    const codes = (vendor.countries || []).slice(0, 4);
    return codes.map((code) => ({
      code,
      name: countryNames[code] || code,
      flag: getCountryFlag(code),
    }));
  }, [vendor]);

  const remaining = vendor.worldwide ? 0 : Math.max(0, (vendor.countries || []).length - 4);

  return (
    <div
      style={styles.card}
      onClick={onSelect}
      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#F9FAFB"; }}
      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
    >
      {/* Top row: icon + name */}
      <div style={styles.cardHeader}>
        {vendor.logo ? (
          <div style={{ ...styles.cardIcon, backgroundColor: "#F9FAFB", border: "1px solid #F3F4F6" }}>
            <img
              src={vendor.logo}
              alt={vendor.name}
              style={{ width: 24, height: 24, objectFit: "contain" }}
              onError={(e) => { e.currentTarget.style.display = "none"; }}
            />
          </div>
        ) : (
          <div style={{ ...styles.cardIcon, backgroundColor: color + "14", border: `1px solid ${color}18` }}>
            <span style={{ fontSize: 15, fontWeight: 700, color }}>{vendor.name.charAt(0)}</span>
          </div>
        )}
        <div>
          <div style={styles.cardName}>{vendor.name}</div>
          <div style={{ ...styles.cardCategory, color, backgroundColor: color + "10" }}>
            {vendor.category}
          </div>
        </div>
      </div>

      {/* Description */}
      {vendor.description && (
        <div style={styles.cardDescription}>{vendor.description}</div>
      )}

      {/* Coverage */}
      <div style={styles.cardCoverage}>
        {vendor.worldwide ? (
          <span style={styles.coverageText}>🌍 Worldwide</span>
        ) : (
          <>
            <span style={styles.coverageText}>
              Coverage: {countryCount} {countryCount === 1 ? "country" : "countries"}
            </span>
            {coverageChips && coverageChips.length > 0 && (
              <div style={styles.chipRow}>
                {coverageChips.map((c) => (
                  <span key={c.code} style={styles.chip}>{c.flag} {c.name}</span>
                ))}
                {remaining > 0 && (
                  <span style={styles.chipMore}>+{remaining} more</span>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function XIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
      <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
    </svg>
  );
}

const styles = {
  backdrop: {
    position: "fixed",
    inset: 0,
    zIndex: 100,
    backgroundColor: "rgba(0,0,0,0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  modal: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    maxWidth: 720,
    width: "100%",
    maxHeight: "80vh",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
  },
  modalMobile: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    width: "100%",
    maxHeight: "80vh",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 20px",
    borderBottom: "1px solid #E7E7E9",
    flexShrink: 0,
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    minWidth: 0,
    flex: 1,
  },
  flag: {
    fontSize: 22,
    flexShrink: 0,
  },
  title: {
    fontSize: 16,
    fontWeight: 700,
    color: "#163828",
    margin: 0,
    fontFamily: "Figtree, Inter, sans-serif",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 24,
    height: 24,
    padding: "0 8px",
    borderRadius: 12,
    backgroundColor: "#CCFE05",
    color: "#163828",
    fontSize: 12,
    fontWeight: 700,
    fontFamily: "Figtree, Inter, sans-serif",
    flexShrink: 0,
  },
  closeBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 32,
    height: 32,
    borderRadius: 6,
    border: "none",
    backgroundColor: "transparent",
    cursor: "pointer",
    color: "#9CA3AF",
    padding: 0,
    flexShrink: 0,
    marginLeft: 8,
    transition: "background-color 0.15s ease",
  },
  body: {
    flex: 1,
    overflowY: "auto",
    padding: 20,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 16,
  },
  gridMobile: {
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: 12,
  },
  card: {
    border: "1px solid #D9D9D9",
    borderRadius: 8,
    padding: 16,
    cursor: "pointer",
    transition: "background-color 0.15s ease",
  },
  cardHeader: {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    overflow: "hidden",
  },
  cardName: {
    fontSize: 14,
    fontWeight: 600,
    color: "#111827",
    lineHeight: 1.3,
    fontFamily: "Figtree, Inter, sans-serif",
  },
  cardCategory: {
    display: "inline-block",
    padding: "1px 6px",
    fontSize: 10,
    fontWeight: 500,
    borderRadius: 4,
    marginTop: 3,
    fontFamily: "Figtree, Inter, sans-serif",
  },
  cardDescription: {
    fontSize: 12,
    color: "#919090",
    lineHeight: 1.5,
    marginTop: 10,
    fontFamily: "Figtree, Inter, sans-serif",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },
  cardCoverage: {
    marginTop: 10,
  },
  coverageText: {
    fontSize: 11,
    color: "#667085",
    fontFamily: "Figtree, Inter, sans-serif",
  },
  chipRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 4,
  },
  chip: {
    display: "inline-flex",
    alignItems: "center",
    gap: 3,
    padding: "1px 6px",
    fontSize: 10,
    color: "#374151",
    backgroundColor: "#F4F4F5",
    borderRadius: 4,
    fontFamily: "Figtree, Inter, sans-serif",
    whiteSpace: "nowrap",
  },
  chipMore: {
    display: "inline-flex",
    alignItems: "center",
    padding: "1px 6px",
    fontSize: 10,
    color: "#919090",
    fontFamily: "Figtree, Inter, sans-serif",
  },
  emptyState: {
    padding: "40px 16px",
    textAlign: "center",
    fontSize: 14,
    color: "#919090",
    fontFamily: "Figtree, Inter, sans-serif",
  },
};
