import { useMemo } from "react";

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

export default function VendorDetail({ vendor, countryNames, isMobile, onClose }) {
  const countryList = useMemo(() => {
    if (!vendor) return [];
    if (vendor.worldwide) {
      return Object.values(countryNames).sort();
    }
    return (vendor.countries || [])
      .map((code) => countryNames[code] || code)
      .sort();
  }, [vendor, countryNames]);

  if (!vendor) return null;

  const catColor = getCategoryColor(vendor.category);
  const countryCount = countryList.length;

  // Mobile: floating card at top-right (like Spektr), NOT a bottom sheet
  // Desktop: panel on right side
  const containerStyle = isMobile
    ? styles.containerMobile
    : styles.container;

  return (
    <div style={containerStyle}>
      {/* Vendor header */}
      <div style={styles.header}>
        <div style={styles.headerTop}>
          {vendor.logo ? (
            <div style={{
              ...styles.headerIcon,
              backgroundColor: "#F9FAFB",
              border: "1px solid #F3F4F6",
            }}>
              <img
                src={vendor.logo}
                alt={vendor.name}
                style={{ width: 22, height: 22, objectFit: "contain" }}
              />
            </div>
          ) : (
            <div style={{
              ...styles.headerIcon,
              backgroundColor: catColor + "14",
              border: `1px solid ${catColor}20`,
            }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: catColor }}>
                {vendor.name.charAt(0)}
              </span>
            </div>
          )}
          <h3 style={styles.vendorName}>{vendor.name}</h3>
          {/* Close button */}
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

        {/* Category badge */}
        <div style={{
          ...styles.categoryBadge,
          color: catColor,
          backgroundColor: catColor + "10",
          border: `1px solid ${catColor}20`,
        }}>
          {vendor.category}
        </div>
      </div>

      {/* Country count */}
      <div style={styles.countryCountBar}>
        <GlobeIcon />
        <span style={styles.countryCountText}>
          {countryCount} {countryCount === 1 ? "country" : "countries"}
        </span>
      </div>

      {/* Country list */}
      <div style={styles.countriesSection}>
        <div style={styles.countriesList}>
          {countryList.join(", ")}
        </div>
      </div>
    </div>
  );
}

function GlobeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      width="14"
      height="14"
      style={{ color: "#98A2B3", flexShrink: 0 }}
    >
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-1.503.204A6.5 6.5 0 117.95 3.83L6.927 5.62A1.453 1.453 0 008.2 7.565h.261a.5.5 0 01.5.5v.661a.5.5 0 01-.146.354l-.468.468a.5.5 0 00-.146.354v.282a.5.5 0 00.146.354l.854.853a.5.5 0 01.146.354v.94a1.5 1.5 0 001.5 1.5h.085a.5.5 0 00.487-.387l.273-1.228a.5.5 0 01.341-.363l.775-.258a.5.5 0 00.341-.364l.311-1.398a.5.5 0 01.487-.387h.53a.5.5 0 00.436-.256l.208-.365z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function XIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
      <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
    </svg>
  );
}

const baseContainer = {
  display: "flex",
  flexDirection: "column",
  backgroundColor: "#FFFFFF",
  overflow: "hidden",
  borderRadius: 8,
  border: "1px solid #E7E7E9",
};

const styles = {
  // Desktop: overlay panel on top-right (like Spektr: absolute right-4 top-4)
  container: {
    ...baseContainer,
    position: "absolute",
    right: 16,
    top: 16,
    zIndex: 30,
    width: 260,
    maxHeight: "calc(100% - 32px)",
  },
  // Mobile: floating card same style (like Spektr: w-[calc(100vw-32px)], NOT a bottom sheet)
  containerMobile: {
    ...baseContainer,
    position: "absolute",
    right: 16,
    top: 16,
    zIndex: 30,
    width: "calc(100vw - 32px)",
    maxHeight: "calc(100% - 32px)",
  },
  header: {
    padding: "16px 16px 14px",
    borderBottom: "1px solid #EAECF0",
    flexShrink: 0,
  },
  headerTop: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    overflow: "hidden",
  },
  vendorName: {
    fontSize: 15,
    fontWeight: 600,
    color: "#111827",
    margin: 0,
    lineHeight: 1.3,
    fontFamily: "Figtree, Inter, sans-serif",
    flex: 1,
    minWidth: 0,
  },
  closeBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 28,
    height: 28,
    borderRadius: 6,
    border: "none",
    backgroundColor: "transparent",
    cursor: "pointer",
    color: "#9CA3AF",
    padding: 0,
    flexShrink: 0,
    transition: "background-color 0.15s ease",
  },
  categoryBadge: {
    display: "inline-block",
    padding: "3px 10px",
    fontSize: 11,
    fontWeight: 500,
    borderRadius: 6,
    fontFamily: "Figtree, Inter, sans-serif",
  },
  countryCountBar: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "10px 16px",
    borderBottom: "1px solid #EAECF0",
    flexShrink: 0,
  },
  countryCountText: {
    fontSize: 12,
    fontWeight: 500,
    color: "#667085",
    fontFamily: "Figtree, Inter, sans-serif",
  },
  countriesSection: {
    flex: 1,
    overflowY: "auto",
    padding: "12px 16px 16px",
  },
  countriesList: {
    fontSize: 12,
    color: "#667085",
    lineHeight: 1.7,
    fontFamily: "Figtree, Inter, sans-serif",
  },
};
