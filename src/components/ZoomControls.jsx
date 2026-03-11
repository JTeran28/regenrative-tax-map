export default function ZoomControls({ onZoomIn, onZoomOut }) {
  return (
    <div style={styles.wrapper}>
      <button
        onClick={onZoomOut}
        style={styles.button}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = "#F4F4F5";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = "#FFFFFF";
        }}
        aria-label="Zoom out"
      >
        <MinusIcon />
      </button>
      <button
        onClick={onZoomIn}
        style={styles.button}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = "#F4F4F5";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = "#FFFFFF";
        }}
        aria-label="Zoom in"
      >
        <PlusIcon />
      </button>
    </div>
  );
}

function PlusIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
      <path d="M5 12h14" />
    </svg>
  );
}

const styles = {
  wrapper: {
    position: "absolute",
    bottom: 16,
    right: 16,
    display: "flex",
    alignItems: "center",
    gap: 4,
    zIndex: 10,
  },
  button: {
    width: 34,
    height: 34,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    border: "1px solid #E7E7E9",
    borderRadius: 6,
    fontSize: 16,
    color: "#18181B",
    cursor: "pointer",
    lineHeight: 1,
    padding: 0,
    transition: "background-color 0.15s ease",
    fontFamily: "Figtree, Inter, sans-serif",
  },
};
