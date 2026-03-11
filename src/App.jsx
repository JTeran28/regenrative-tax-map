import { useState, useMemo, useEffect, useCallback } from "react";
import MapChart from "./components/MapChart";
import Sidebar from "./components/Sidebar";
import VendorDetail from "./components/VendorDetail";
import CountryModal from "./components/CountryModal";
import ZoomControls from "./components/ZoomControls";
import OnboardingTooltip from "./components/OnboardingTooltip";
import useVendorData from "./hooks/useVendorData";
import { countryNames, getAllCountryCodes } from "./data/countries";
import "./App.css";

const MOBILE_BREAKPOINT = 768;

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < MOBILE_BREAKPOINT : false
  );

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const handler = (e) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return isMobile;
}

export default function App() {
  const isMobile = useIsMobile();
  const { vendors } = useVendorData();
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedCountryName, setSelectedCountryName] = useState(null);
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState([10, 15]);
  const [tooltipDismissed, setTooltipDismissed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const shouldRedirectToOndorse =
    typeof window !== "undefined" && window.self === window.top;

  // Only allow the app to run inside an iframe (Webflow embed)
  useEffect(() => {
    if (shouldRedirectToOndorse) {
      window.location.replace("https://www.ondorse.co");
    }
  }, [shouldRedirectToOndorse]);

  const coveredCountries = useMemo(() => {
    if (!selectedVendor) return null;
    if (selectedVendor.worldwide) {
      return new Set(getAllCountryCodes());
    }
    return new Set(selectedVendor.countries || []);
  }, [selectedVendor]);

  const showOnboarding = !selectedVendor && !selectedCountry && !tooltipDismissed;

  // Country click opens the modal (from map or sidebar search)
  const handleCountryClick = useCallback((alpha2, name) => {
    if (!alpha2) {
      // Click on empty area — deselect
      setSelectedCountry(null);
      setSelectedCountryName(null);
      setShowCountryModal(false);
      return;
    }
    setSelectedVendor(null);
    setSelectedCountry(alpha2);
    setSelectedCountryName(name);
    setShowCountryModal(true);
    setTooltipDismissed(true);
  }, []);

  const handleCloseCountryModal = useCallback(() => {
    setShowCountryModal(false);
    setSelectedCountry(null);
    setSelectedCountryName(null);
  }, []);

  const handleVendorSelect = useCallback((vendor) => {
    setSelectedCountry(null);
    setSelectedCountryName(null);
    setShowCountryModal(false);
    setSelectedVendor(vendor);
    setTooltipDismissed(true);
    if (isMobile) setSidebarOpen(false);
  }, [isMobile]);

  function handleZoomIn() {
    setZoom((z) => Math.min(z * 2, 4));
  }

  function handleZoomOut() {
    setZoom((z) => Math.max(z / 2, 0.4));
  }

  function handleCloseDetail() {
    setSelectedVendor(null);
  }

  if (shouldRedirectToOndorse) {
    return null;
  }

  return (
    <div style={styles.appContainer}>
      {/* Full-screen map */}
      <div style={styles.mapContainer}>
        <MapChart
          coveredCountries={coveredCountries}
          onCountryClick={handleCountryClick}
          selectedCountry={selectedCountry}
          zoom={zoom}
          center={center}
          onZoomChange={setZoom}
          onCenterChange={setCenter}
        />
      </div>

      {/* Sidebar overlay — always shows full vendor list */}
      <Sidebar
        vendors={vendors}
        selectedVendor={selectedVendor}
        onVendorSelect={handleVendorSelect}
        onCountrySelect={handleCountryClick}
        isMobile={isMobile}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((o) => !o)}
      />

      {/* Country modal */}
      {showCountryModal && selectedCountry && (
        <CountryModal
          countryCode={selectedCountry}
          countryName={selectedCountryName}
          vendors={vendors}
          onClose={handleCloseCountryModal}
          onVendorSelect={handleVendorSelect}
          isMobile={isMobile}
        />
      )}

      {/* Vendor detail overlay */}
      {selectedVendor && (
        <VendorDetail
          vendor={selectedVendor}
          countryNames={countryNames}
          isMobile={isMobile}
          onClose={handleCloseDetail}
        />
      )}

      {/* Onboarding tooltip */}
      {showOnboarding && (
        <OnboardingTooltip onDismiss={() => setTooltipDismissed(true)} />
      )}

      {/* Zoom controls */}
      <ZoomControls onZoomIn={handleZoomIn} onZoomOut={handleZoomOut} />
    </div>
  );
}

const styles = {
  appContainer: {
    position: "relative",
    width: "100vw",
    height: "100vh",
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    fontFamily: "Figtree, Inter, sans-serif",
  },
  mapContainer: {
    position: "absolute",
    inset: 0,
  },
};
