import { useEffect, useRef } from "react";
import { ComposableMap, Geographies, Geography, ZoomableGroup } from "react-simple-maps";
import { numericToAlpha2, countryNames } from "../data/countries";

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

// Ondorse brand colors
const GREEN_SELECTED = "#62915E";
const GREEN_HOVER = "#163828";
const WHITE_DEFAULT = "#FCFCFC";
const GREEN_LIGHT_HOVER = "#D4E5D2";
const STROKE_COLOR = "#D9D9D9";

function getCountryFill(alpha2, coveredCountries, selectedCountry) {
  if (selectedCountry) {
    return alpha2 === selectedCountry ? GREEN_SELECTED : WHITE_DEFAULT;
  }
  if (coveredCountries && coveredCountries.size > 0) {
    return coveredCountries.has(alpha2) ? GREEN_SELECTED : WHITE_DEFAULT;
  }
  return WHITE_DEFAULT;
}

function getCountryHoverFill(alpha2, coveredCountries, selectedCountry) {
  if (selectedCountry) {
    return alpha2 === selectedCountry ? GREEN_HOVER : GREEN_LIGHT_HOVER;
  }
  if (coveredCountries && coveredCountries.size > 0) {
    return coveredCountries.has(alpha2) ? GREEN_HOVER : GREEN_LIGHT_HOVER;
  }
  return GREEN_LIGHT_HOVER;
}

export default function MapChart({
  coveredCountries,
  onCountryClick,
  selectedCountry,
  zoom,
  center,
  onZoomChange,
  onCenterChange,
}) {
  const mapRef = useRef(null);

  // Force SVG to fill container (override preserveAspectRatio)
  useEffect(() => {
    const svg = mapRef.current?.querySelector("svg.rsm-svg");
    if (svg) {
      svg.removeAttribute("width");
      svg.removeAttribute("height");
      svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    }
  }, []);

  // Prevent browser zoom on trackpad pinch — let react-simple-maps handle it
  useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    const handler = (e) => {
      e.preventDefault();
    };
    el.addEventListener("wheel", handler, { passive: false });
    return () => el.removeEventListener("wheel", handler);
  }, []);

  return (
    <div ref={mapRef} style={{ width: "100%", height: "100%", backgroundColor: "#EEEEEE" }}>
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{ center: [10, 15], scale: 160 }}
        width={1200}
        height={600}
      >
        <ZoomableGroup
          zoom={zoom}
          center={center}
          minZoom={0.5}
          maxZoom={4}
          filterZoomEvent={() => true}
          onMoveEnd={({ coordinates, zoom: z }) => {
            onCenterChange(coordinates);
            onZoomChange(z);
          }}
        >
          {/* Transparent background rect for click-to-deselect */}
          <rect
            width="100%"
            height="100%"
            fill="transparent"
            transform="scale(10)"
            onClick={() => {
              if (onCountryClick) onCountryClick(null, null);
            }}
          />
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const alpha2 = numericToAlpha2[geo.id];
                const name = countryNames[alpha2] || geo.properties.name || "Unknown";
                const fill = getCountryFill(alpha2, coveredCountries, selectedCountry);
                const hoverFill = getCountryHoverFill(alpha2, coveredCountries, selectedCountry);

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    onClick={() => {
                      if (alpha2 && onCountryClick) {
                        onCountryClick(alpha2, name);
                      }
                    }}
                    style={{
                      default: {
                        fill,
                        stroke: STROKE_COLOR,
                        strokeWidth: 0.5,
                        outline: "none",
                        cursor: "pointer",
                      },
                      hover: {
                        fill: hoverFill,
                        stroke: STROKE_COLOR,
                        strokeWidth: 0.5,
                        outline: "none",
                        cursor: "pointer",
                      },
                      pressed: {
                        fill: GREEN_SELECTED,
                        stroke: STROKE_COLOR,
                        strokeWidth: 0.5,
                        outline: "none",
                        cursor: "pointer",
                      },
                    }}
                  />
                );
              })
            }
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>
    </div>
  );
}
