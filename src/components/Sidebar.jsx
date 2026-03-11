import { useState, useMemo, useRef, useEffect } from "react";
import { countryNames, getCountryFlag } from "../data/countries";

const CATEGORY_COLORS = {
  "KYB & Business Data": "#3B82F6",
  "KYB Data & Documents": "#0EA5E9",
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

// All countries sorted for autocomplete
const allCountries = Object.entries(countryNames)
  .map(([code, name]) => ({ code, name }))
  .sort((a, b) => a.name.localeCompare(b.name));

export default function Sidebar({
  vendors,
  selectedVendor,
  onVendorSelect,
  onCountrySelect,
  isMobile,
  isOpen,
  onToggle,
}) {
  const [countrySearch, setCountrySearch] = useState("");
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const countryInputRef = useRef(null);
  const countryDropdownRef = useRef(null);

  // Filter country suggestions
  const countrySuggestions = useMemo(() => {
    if (!countrySearch.trim()) return allCountries;
    const q = countrySearch.toLowerCase();
    return allCountries.filter((c) => c.name.toLowerCase().includes(q));
  }, [countrySearch]);

  // Close country dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (
        countryDropdownRef.current &&
        !countryDropdownRef.current.contains(e.target) &&
        countryInputRef.current &&
        !countryInputRef.current.contains(e.target)
      ) {
        setCountryDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleCountryPick(code, name) {
    setCountrySearch("");
    setCountryDropdownOpen(false);
    if (onCountrySelect) onCountrySelect(code, name);
  }

  // Mobile: collapsed floating button
  if (isMobile && !isOpen) {
    return (
      <button
        onClick={onToggle}
        style={styles.mobileToggle}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = "#F9FAFB";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = "#FFFFFF";
        }}
      >
        <MenuIcon />
        <span style={styles.mobileToggleText}>
          Vendors ({vendors.length})
        </span>
      </button>
    );
  }

  const containerStyle = isMobile
    ? { ...styles.container, ...styles.containerMobile }
    : styles.container;

  return (
    <div style={containerStyle}>
      {/* Mobile close button */}
      {isMobile && (
        <div style={styles.mobileHeader}>
          <span style={styles.mobileHeaderText}>Vendors</span>
          <button
            onClick={onToggle}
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
      )}

      {/* Header */}
      <div style={styles.titleHeader}>
        Global data coverage
      </div>

      {/* Search inputs */}
      <div style={styles.searchSection}>
        {/* Country search */}
        <div style={styles.searchInputWrapper}>
          <GlobeIcon />
          <input
            ref={countryInputRef}
            type="text"
            value={countrySearch}
            onChange={(e) => {
              setCountrySearch(e.target.value);
              setCountryDropdownOpen(true);
            }}
            onFocus={() => setCountryDropdownOpen(true)}
            placeholder="Search country..."
            style={styles.searchInput}
          />
          {countrySearch && (
            <button
              onClick={() => {
                setCountrySearch("");
                setCountryDropdownOpen(false);
              }}
              style={styles.clearBtn}
              aria-label="Clear"
            >
              <XIcon size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Country dropdown (inline, replaces vendor list when open) */}
      {countryDropdownOpen && countrySuggestions.length > 0 ? (
        <div
          ref={countryDropdownRef}
          style={styles.countryDropdown}
          onWheel={(e) => e.stopPropagation()}
        >
          {countrySuggestions.map((c) => (
            <div
              key={c.code}
              onClick={() => handleCountryPick(c.code, c.name)}
              style={styles.countryOption}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#F4F4F5";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              <span>{getCountryFlag(c.code)}</span>
              <span>{c.name}</span>
            </div>
          ))}
        </div>
      ) : (
        <>
        {/* Vendor count */}
        <div style={styles.listHeader}>
          All services available on Ondorse
        </div>

        {/* Vendor list */}
        <div style={styles.vendorList}>
        {vendors.map((vendor) => {
          const color = getCategoryColor(vendor.category);
          const isSelected = selectedVendor && selectedVendor.id === vendor.id;
          return (
            <VendorCard
              key={vendor.id}
              vendor={vendor}
              color={color}
              isSelected={isSelected}
              onSelect={() => onVendorSelect(vendor)}
            />
          );
        })}
        {vendors.length === 0 && (
          <div style={styles.emptyState}>No vendors found</div>
        )}
      </div>
      </>
      )}
    </div>
  );
}

function VendorCard({ vendor, color, isSelected, onSelect }) {
  const countryCount = vendor.worldwide
    ? Object.keys(countryNames).length
    : (vendor.countries || []).length;

  const coverageChips = useMemo(() => {
    if (vendor.worldwide) return null;
    const codes = (vendor.countries || []).slice(0, 3);
    return codes.map((code) => ({
      code,
      name: countryNames[code] || code,
      flag: getCountryFlag(code),
    }));
  }, [vendor]);

  const remaining = vendor.worldwide ? 0 : Math.max(0, (vendor.countries || []).length - 3);

  return (
    <div
      onClick={onSelect}
      style={{
        ...styles.vendorItem,
        ...(isSelected ? styles.vendorItemActive : {}),
      }}
      onMouseEnter={(e) => {
        if (!isSelected) e.currentTarget.style.backgroundColor = "#F4F4F5";
      }}
      onMouseLeave={(e) => {
        if (!isSelected) e.currentTarget.style.backgroundColor = "transparent";
      }}
    >
      <VendorIcon vendor={vendor} color={color} isSelected={isSelected} />
      <div style={styles.vendorInfo}>
        <div
          style={{
            ...styles.vendorName,
            ...(isSelected ? { color: "#163828", fontWeight: 700 } : {}),
          }}
        >
          {vendor.name}
        </div>

        {/* Category badge */}
        <div
          style={{
            ...styles.categoryBadge,
            color: color,
            backgroundColor: color + "10",
          }}
        >
          {vendor.category}
        </div>

        {/* Description */}
        {vendor.description && (
          <div style={styles.vendorDescription}>{vendor.description}</div>
        )}

        {/* Coverage line */}
        <div style={styles.coverageLine}>
          {vendor.worldwide ? (
            <span style={styles.coverageText}>
              🌍 Worldwide
            </span>
          ) : (
            <>
              <span style={styles.coverageText}>
                Coverage: {countryCount} {countryCount === 1 ? "country" : "countries"}
              </span>
              {coverageChips && coverageChips.length > 0 && (
                <div style={styles.chipRow}>
                  {coverageChips.map((c) => (
                    <span key={c.code} style={styles.chip}>
                      {c.flag} {c.name}
                    </span>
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
    </div>
  );
}

function VendorIcon({ vendor, color, isSelected }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showLogo = vendor.logo && !imgFailed;

  if (showLogo) {
    return (
      <div
        style={{
          ...styles.vendorIconBox,
          backgroundColor: isSelected ? color + "1A" : "#F9FAFB",
          borderRadius: 8,
          border: isSelected ? `1.5px solid ${color}40` : "1px solid #F3F4F6",
          overflow: "hidden",
        }}
      >
        <img
          src={vendor.logo}
          alt={vendor.name}
          style={{
            width: 34,
            height: 34,
            objectFit: "contain",
          }}
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        ...styles.vendorIconBox,
        backgroundColor: color + "14",
        borderRadius: 8,
        border: isSelected ? `1.5px solid ${color}40` : `1px solid ${color}18`,
      }}
    >
      <span style={{ fontSize: 15, fontWeight: 700, color: color }}>
        {vendor.name.charAt(0)}
      </span>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="14" height="14" style={{ color: "#9CA3AF", flexShrink: 0 }}>
      <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="14" height="14" style={{ color: "#9CA3AF", flexShrink: 0 }}>
      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-1.503.204A6.5 6.5 0 117.95 3.83L6.927 5.62A1.453 1.453 0 008.2 7.565h.261a.5.5 0 01.5.5v.661a.5.5 0 01-.146.354l-.468.468a.5.5 0 00-.146.354v.282a.5.5 0 00.146.354l.854.853a.5.5 0 01.146.354v.94a1.5 1.5 0 001.5 1.5h.085a.5.5 0 00.487-.387l.273-1.228a.5.5 0 01.341-.363l.775-.258a.5.5 0 00.341-.364l.311-1.398a.5.5 0 01.487-.387h.53a.5.5 0 00.436-.256l.208-.365z" clipRule="evenodd" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
      <path fillRule="evenodd" d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10zm0 5.25a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75z" clipRule="evenodd" />
    </svg>
  );
}

function XIcon({ size = 16 }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width={size} height={size}>
      <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
    </svg>
  );
}

const styles = {
  container: {
    position: "absolute",
    left: 16,
    top: 16,
    zIndex: 30,
    width: 320,
    maxHeight: "calc(100% - 32px)",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    border: "1px solid #E7E7E9",
    overflow: "hidden",
  },
  containerMobile: {
    width: "calc(100vw - 32px)",
    maxHeight: "calc(100% - 32px)",
  },
  mobileToggle: {
    position: "absolute",
    left: 16,
    top: 16,
    zIndex: 30,
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "10px 16px",
    backgroundColor: "#FFFFFF",
    border: "1px solid #E7E7E9",
    borderRadius: 8,
    cursor: "pointer",
    fontFamily: "Figtree, Inter, sans-serif",
    fontSize: 13,
    fontWeight: 600,
    color: "#374151",
    transition: "background-color 0.15s ease",
  },
  mobileToggleText: {
    whiteSpace: "nowrap",
  },
  mobileHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 16px",
    borderBottom: "1px solid #E7E7E9",
    flexShrink: 0,
  },
  mobileHeaderText: {
    fontSize: 14,
    fontWeight: 600,
    color: "#163828",
    fontFamily: "Figtree, Inter, sans-serif",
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
    color: "#6B7280",
    padding: 0,
    transition: "background-color 0.15s ease",
  },
  titleHeader: {
    padding: "16px 16px 8px",
    fontSize: 15,
    fontWeight: 700,
    color: "#163828",
    fontFamily: "Figtree, Inter, sans-serif",
    flexShrink: 0,
  },
  searchSection: {
    padding: "8px 16px 12px",
    display: "flex",
    flexDirection: "column",
    gap: 6,
    flexShrink: 0,
  },
  searchInputWrapper: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "7px 10px",
    borderRadius: 6,
    border: "1px solid #D9D9D9",
    backgroundColor: "#FAFAFA",
  },
  searchInput: {
    flex: 1,
    border: "none",
    outline: "none",
    backgroundColor: "transparent",
    fontSize: 12,
    color: "#111827",
    fontFamily: "Figtree, Inter, sans-serif",
  },
  clearBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "none",
    backgroundColor: "transparent",
    cursor: "pointer",
    color: "#9CA3AF",
    padding: 0,
  },
  countryDropdown: {
    flex: 1,
    overflowY: "auto",
    borderTop: "1px solid #E7E7E9",
  },
  countryOption: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "8px 12px",
    fontSize: 12,
    color: "#111827",
    cursor: "pointer",
    fontFamily: "Figtree, Inter, sans-serif",
    transition: "background-color 0.1s ease",
  },
  listHeader: {
    padding: "10px 16px",
    fontSize: 13,
    fontWeight: 600,
    color: "#919090",
    letterSpacing: "0.02em",
    fontFamily: "Figtree, Inter, sans-serif",
    flexShrink: 0,
    borderTop: "1px solid #E7E7E9",
  },
  vendorList: {
    flex: 1,
    overflowY: "auto",
    paddingBottom: 8,
  },
  vendorItem: {
    display: "flex",
    alignItems: "flex-start",
    padding: "12px 16px",
    gap: 12,
    cursor: "pointer",
    transition: "background-color 0.15s ease",
    borderBottom: "1px solid #F3F4F6",
  },
  vendorItemActive: {
    backgroundColor: "#F4F4F5",
    borderBottom: "1px solid #E7E7E9",
  },
  vendorIconBox: {
    width: 40,
    height: 40,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  vendorInfo: {
    minWidth: 0,
    flex: 1,
  },
  vendorName: {
    fontSize: 14,
    fontWeight: 600,
    color: "#111827",
    lineHeight: 1.3,
    fontFamily: "Figtree, Inter, sans-serif",
  },
  categoryBadge: {
    display: "inline-block",
    padding: "1px 6px",
    fontSize: 10,
    fontWeight: 500,
    borderRadius: 4,
    marginTop: 3,
    fontFamily: "Figtree, Inter, sans-serif",
  },
  vendorDescription: {
    fontSize: 11,
    color: "#919090",
    lineHeight: 1.4,
    marginTop: 4,
    fontFamily: "Figtree, Inter, sans-serif",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },
  coverageLine: {
    marginTop: 6,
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
    padding: "32px 16px",
    textAlign: "center",
    fontSize: 13,
    color: "#98A2B3",
    fontFamily: "Figtree, Inter, sans-serif",
  },
};
