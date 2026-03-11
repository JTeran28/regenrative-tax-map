export default function OnboardingTooltip({ onDismiss }) {
  return (
    <div style={styles.container}>
      <p style={styles.text}>
        Select a country on the map to see which vendors we have available for
        that country
      </p>
      <button
        style={styles.dismissBtn}
        onClick={onDismiss}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = "#F3F4F6";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = "#FFFFFF";
        }}
      >
        Thanks
      </button>
    </div>
  );
}

const styles = {
  // Fixed at bottom (like Spektr: fixed bottom-0 z-20 md:bottom-4)
  // On mobile: full width at very bottom. On desktop: centered with max-width.
  container: {
    position: "fixed",
    bottom: 8,
    left: 8,
    right: 8,
    zIndex: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    boxShadow:
      "0 4px 24px rgba(0, 0, 0, 0.10), 0 1px 4px rgba(0, 0, 0, 0.06)",
    padding: "16px 20px",
    maxWidth: 386,
    margin: "0 auto",
    display: "flex",
    alignItems: "center",
    gap: 14,
  },
  text: {
    fontSize: 13,
    lineHeight: 1.5,
    color: "#374151",
    margin: 0,
    fontFamily: "Figtree, Inter, sans-serif",
    fontWeight: 400,
    flex: 1,
  },
  dismissBtn: {
    flexShrink: 0,
    padding: "6px 16px",
    fontSize: 13,
    fontWeight: 500,
    fontFamily: "Figtree, Inter, sans-serif",
    color: "#374151",
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: 8,
    cursor: "pointer",
    transition: "background-color 0.15s ease",
    whiteSpace: "nowrap",
  },
};
