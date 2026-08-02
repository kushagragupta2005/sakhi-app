import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GoogleMap,
  LoadScript,
  Marker,
  Circle,
  Polyline,
  OverlayView,
} from "@react-google-maps/api";
import {
  Shield,
  Home,
  Map,
  Radio,
  AlertTriangle,
  BarChart2,
  MapPin,
  Navigation2,
  CheckCircle2,
  Mic,
  Signal,
  Zap,
  TrendingUp,
  Eye,
  Phone,
} from "lucide-react";
import { createModel, trainModel, predictRisk, getRiskLevel, getRiskInsight } from "./ai/model.js";

/* Design tokens */
const C = {
  bg: "#080c12",
  surface: "#0f1520",
  card: "rgba(255,255,255,0.04)",
  cardBorder: "rgba(255,255,255,0.08)",
  amber: "#f59e0b",
  amberDim: "rgba(245,158,11,0.12)",
  amberBorder: "rgba(245,158,11,0.25)",
  green: "#10b981",
  greenDim: "rgba(16,185,129,0.1)",
  greenBorder: "rgba(16,185,129,0.25)",
  red: "#ef4444",
  redDim: "rgba(239,68,68,0.1)",
  redBorder: "rgba(239,68,68,0.25)",
  blue: "#60a5fa",
  purple: "#a78bfa",
  pink: "#f472b6",
  text: "#f1f5f9",
  muted: "rgba(255,255,255,0.45)",
  dim: "rgba(255,255,255,0.25)",
};

/* Google Maps config */
const GMAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

async function apiFetch(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  const response = await fetch(path, {
    ...options,
    credentials: "include",
    headers,
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || data.error || `Request failed: ${response.status}`);
  }

  return data;
}

// Fixed locations
const HOSTEL = { lat: 12.843720, lng: 80.151804 };
const AB3 = { lat: 12.843700, lng: 80.154787 };

// Route from AB3 back to hostel.
const BREADCRUMB_PATH = [
  HOSTEL,
  { lat: 12.843718, lng: 80.15245 },
  { lat: 12.843712, lng: 80.15315 },
  { lat: 12.843706, lng: 80.15395 },
  AB3,
];

// Safe spots around the area.
const SAFE_SPOTS = [
  {
    ...HOSTEL,
    label: "Hostel",
    type: "home",
    color: "#10b981",
  },
  {
    ...AB3,
    label: "AB3",
    type: "class",
    color: "#a78bfa",
  },
  {
    lat: 12.84423,
    lng: 80.15335,
    label: "Campus Security",
    type: "security",
    color: "#60a5fa",
  },
  {
    lat: 12.84298,
    lng: 80.15415,
    label: "Main Gate",
    type: "gate",
    color: "#f59e0b",
  },
];

// Threat location - simulated follower position just behind the user.
const THREAT_LOCATION = { lat: 12.843705, lng: 80.15435 };

const ROUTE_DISTANCE_KM = "0.3";
const ROUTE_ETA = "4 min";
const ROUTINE_GRACE_MS = 15 * 60 * 1000;
const OFF_ROUTE_THRESHOLD_M = 50;

// Dark Google Maps style
const DARK_MAP_STYLE = [
  { elementType: "geometry", stylers: [{ color: "#0f1520" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0d1117" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#6b7280" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#1e2736" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#161b27" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#4b5563" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#243049" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#1e2736" }] },
  { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#6b7280" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#080c12" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#374151" }] },
  { featureType: "poi", elementType: "geometry", stylers: [{ color: "#161b27" }] },
  { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#4b5563" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#0a1a10" }] },
  { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#1f4a2a" }] },
  { featureType: "transit", elementType: "geometry", stylers: [{ color: "#161b27" }] },
  { featureType: "transit.station", elementType: "labels.text.fill", stylers: [{ color: "#4b5563" }] },
  { featureType: "administrative", elementType: "geometry", stylers: [{ color: "#1e2736" }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#6b7280" }] },
];

const MAP_OPTIONS = {
  disableDefaultUI: true,
  zoomControl: false,
  mapTypeControl: false,
  streetViewControl: false,
  fullscreenControl: false,
  gestureHandling: "cooperative",
  styles: DARK_MAP_STYLE,
};

/* Custom SVG marker icons */
function makeIcon(color, symbol, size = 32) {
  const svg = `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 2}" fill="${color}" fill-opacity="0.9" stroke="white" stroke-width="2"/>
      <text x="${size / 2}" y="${size / 2 + 5}" text-anchor="middle" fill="white" font-size="${size * 0.38}" font-weight="bold" font-family="sans-serif">${symbol}</text>
    </svg>
  `.trim();
  return {
    url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg),
    scaledSize: { width: size, height: size },
    anchor: { x: size / 2, y: size / 2 },
  };
}

function makeUserIcon(pulse = false) {
  const svg = `
    <svg width="48" height="48" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      ${pulse ? `<circle cx="24" cy="24" r="22" fill="#f59e0b" fill-opacity="0.15"/>` : ""}
      <circle cx="24" cy="24" r="16" fill="#f59e0b" fill-opacity="0.25" stroke="#f59e0b" stroke-width="1" stroke-opacity="0.5"/>
      <circle cx="24" cy="24" r="9" fill="#f59e0b" stroke="white" stroke-width="2.5"/>
      <circle cx="24" cy="24" r="4" fill="white" fill-opacity="0.9"/>
    </svg>
  `.trim();
  return {
    url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg),
    scaledSize: { width: 48, height: 48 },
    anchor: { x: 24, y: 24 },
  };
}

function makeThreatIcon() {
  const svg = `
    <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="20" r="18" fill="#ef4444" fill-opacity="0.15" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="4,3"/>
      <circle cx="20" cy="20" r="10" fill="#ef4444" fill-opacity="0.9" stroke="white" stroke-width="2"/>
      <text x="20" y="26" text-anchor="middle" fill="white" font-size="14" font-weight="bold" font-family="sans-serif">!</text>
    </svg>
  `.trim();
  return {
    url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg),
    scaledSize: { width: 40, height: 40 },
    anchor: { x: 20, y: 20 },
  };
}

const CONTACTS = [
  { id: 1, name: "Kushagra", relation: "Emergency Contact", color: C.purple },
  { id: 2, name: "Divya S", relation: "Best Friend", color: C.pink },
  { id: 3, name: "Rajan Uncle", relation: "Family", color: C.blue },
];

const NAV = [
  { id: "home", icon: Home, label: "Home" },
  { id: "map", icon: Map, label: "Map" },
  { id: "checkin", icon: Radio, label: "Check In" },
  { id: "sos", icon: AlertTriangle, label: "SOS" },
  { id: "insights", icon: BarChart2, label: "Insights" },
];

function distanceMeters(a, b) {
  const toRad = (value) => (value * Math.PI) / 180;
  const earthRadiusM = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * earthRadiusM * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function minDistanceToPathMeters(point, path) {
  if (path.length < 2) return path.length ? distanceMeters(point, path[0]) : Infinity;

  return Math.min(
    ...path.slice(0, -1).map((start, index) => {
      const end = path[index + 1];
      const meanLat = ((start.lat + end.lat + point.lat) / 3) * Math.PI / 180;
      const metersPerDegreeLat = 111320;
      const metersPerDegreeLng = metersPerDegreeLat * Math.cos(meanLat);
      const px = (point.lng - start.lng) * metersPerDegreeLng;
      const py = (point.lat - start.lat) * metersPerDegreeLat;
      const ex = (end.lng - start.lng) * metersPerDegreeLng;
      const ey = (end.lat - start.lat) * metersPerDegreeLat;
      const segmentLengthSq = ex * ex + ey * ey;
      const t = segmentLengthSq ? Math.max(0, Math.min(1, (px * ex + py * ey) / segmentLengthSq)) : 0;
      const closest = {
        lat: start.lat + (end.lat - start.lat) * t,
        lng: start.lng + (end.lng - start.lng) * t,
      };

      return distanceMeters(point, closest);
    }),
  );
}

function parseRoutineTime(time, now) {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time || "");
  if (!match) return null;

  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3].toUpperCase();

  if (period === "PM" && hour !== 12) hour += 12;
  if (period === "AM" && hour === 12) hour = 0;

  const routineDate = new Date(now);
  routineDate.setHours(hour, minute, 0, 0);
  return routineDate;
}

function routineAppliesToday(routine, now) {
  const day = now.toLocaleDateString("en-US", { weekday: "short" });
  const days = routine.days || "";

  if (days === "Daily") return true;
  if (days === "Mon-Fri") return !["Sat", "Sun"].includes(day);
  return days.split(",").map((part) => part.trim()).includes(day);
}

function hasMissedRoutine(routines, now = new Date()) {
  return routines.some((routine) => {
    if (!routineAppliesToday(routine, now)) return false;
    const routineTime = parseRoutineTime(routine.time, now);
    return routineTime ? now.getTime() > routineTime.getTime() + ROUTINE_GRACE_MS : false;
  });
}

/* Shared components */
function Avatar({ name, color, size = 40 }) {
  const init = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: color + "20",
        border: `1.5px solid ${color}50`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.32,
        fontWeight: 700,
        color,
        flexShrink: 0,
      }}
    >
      {init}
    </div>
  );
}

function GlassCard({ children, style = {}, glow }) {
  return (
    <div
      style={{
        background: C.card,
        border: `1px solid ${C.cardBorder}`,
        borderRadius: 20,
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        boxShadow: glow
          ? `0 0 40px ${glow}15, 0 8px 32px rgba(0,0,0,0.3)`
          : "0 4px 24px rgba(0,0,0,0.25)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Pill({ children, color, style = {} }) {
  const rgb =
    color === C.amber
      ? "245,158,11"
      : color === C.green
        ? "16,185,129"
        : color === C.red
          ? "239,68,68"
          : "255,255,255";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "4px 10px",
        borderRadius: 99,
        background: `rgba(${rgb},0.1)`,
        border: `1px solid rgba(${rgb},0.25)`,
        color,
        fontSize: 11,
        fontWeight: 600,
        ...style,
      }}
    >
      {children}
    </span>
  );
}

function AmbientBg({ color = C.amber, intensity = 0.06 }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
        background: `radial-gradient(ellipse 70% 45% at 50% 20%, ${color}${Math.round(
          intensity * 255,
        )
          .toString(16)
          .padStart(2, "0")} 0%, transparent 70%)`,
      }}
    />
  );
}

/* Real Google Maps component */
function LiveMap({ alertMode, userPos }) {
  const [mapRef, setMapRef] = useState(null);
  const [selectedSpot, setSelectedSpot] = useState(null);

  const onLoad = useCallback((map) => {
    setMapRef(map);
    const bounds = new window.google.maps.LatLngBounds();
    BREADCRUMB_PATH.forEach((point) => bounds.extend(point));
    SAFE_SPOTS.forEach((spot) => bounds.extend({ lat: spot.lat, lng: spot.lng }));
    map.fitBounds(bounds, 56);
  }, []);

  useEffect(() => {
    if (!mapRef || !userPos) return;
    if (alertMode) {
      mapRef.panTo(userPos);
      mapRef.setZoom(18);
    }
  }, [alertMode, mapRef, userPos]);

  const typeSymbol = {
    home: "H",
    class: "C",
    security: "S",
    gate: "G",
  };

  const centerPos = userPos || HOSTEL;

  return (
    <GoogleMap
      mapContainerStyle={{ width: "100%", height: "100%", borderRadius: 14 }}
      center={centerPos}
      zoom={17}
      options={MAP_OPTIONS}
      onLoad={onLoad}
    >
      {/* Breadcrumb trail */}
      <Polyline
        path={BREADCRUMB_PATH}
        options={{
          strokeColor: C.amber,
          strokeOpacity: 0,
          icons: [
            {
              icon: {
                path: "M 0,-1 0,1",
                strokeOpacity: 0.8,
                scale: 4,
                strokeColor: C.amber,
              },
              offset: "0",
              repeat: "16px",
            },
          ],
        }}
      />

      <Polyline
        path={BREADCRUMB_PATH}
        options={{
          strokeColor: C.amber,
          strokeOpacity: 0.35,
          strokeWeight: 2,
        }}
      />

      {SAFE_SPOTS.map((spot) => (
        <Marker
          key={spot.label}
          position={{ lat: spot.lat, lng: spot.lng }}
          icon={makeIcon(spot.color, typeSymbol[spot.type], spot.type === "home" ? 34 : 30)}
          title={spot.label}
          onClick={() => setSelectedSpot(spot)}
        />
      ))}

      {alertMode && (
        <>
          <Circle
            center={THREAT_LOCATION}
            radius={60}
            options={{
              fillColor: "#ef4444",
              fillOpacity: 0.1,
              strokeColor: "#ef4444",
              strokeOpacity: 0.4,
              strokeWeight: 1.5,
            }}
          />
          <Marker
            position={THREAT_LOCATION}
            icon={makeThreatIcon()}
            title="Potential threat detected"
          />
        </>
      )}

      <Marker position={centerPos} icon={makeUserIcon(alertMode)} title="You are here" zIndex={999} />

      <Circle
        center={centerPos}
        radius={30}
        options={{
          fillColor: C.amber,
          fillOpacity: 0.07,
          strokeColor: C.amber,
          strokeOpacity: 0.25,
          strokeWeight: 1,
        }}
      />

      {selectedSpot && (
        <OverlayView
          position={{ lat: selectedSpot.lat, lng: selectedSpot.lng }}
          mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
        >
          <div
            onClick={() => setSelectedSpot(null)}
            style={{
              background: "#0f1520",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: 10,
              padding: "8px 12px",
              whiteSpace: "nowrap",
              color: "#f1f5f9",
              fontSize: 12,
              fontWeight: 600,
              boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
              transform: "translate(-50%, -130%)",
              cursor: "pointer",
            }}
          >
            {selectedSpot.label || "You"}
            <div
              style={{
                color: "rgba(255,255,255,0.4)",
                fontSize: 10,
                fontWeight: 400,
                marginTop: 1,
              }}
            >
              Tap to dismiss
            </div>
          </div>
        </OverlayView>
      )}
    </GoogleMap>
  );
}

function MapFallback({ children }) {
  return (
    <div
      style={{
        height: "100%",
        minHeight: 280,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        color: C.muted,
        background: "#0f1520",
        textAlign: "center",
        fontSize: 13,
        lineHeight: 1.6,
      }}
    >
      {children}
    </div>
  );
}

function MapCanvas({ alertMode, userPos }) {
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadTimedOut, setLoadTimedOut] = useState(false);
  const hasGoogleMaps = Boolean(window.google?.maps);

  useEffect(() => {
    if (!GMAPS_KEY || hasGoogleMaps) return undefined;

    const timer = setTimeout(() => setLoadTimedOut(true), 5000);
    return () => clearTimeout(timer);
  }, [hasGoogleMaps]);

  if (!GMAPS_KEY) {
    return <MapFallback>Add VITE_GOOGLE_MAPS_API_KEY to .env.local to load the live map.</MapFallback>;
  }

  if (loadFailed || loadTimedOut) {
    return (
      <MapFallback>
        Map unavailable right now. Safety tracking and mock location tests still work in the background.
      </MapFallback>
    );
  }

  if (hasGoogleMaps) {
    return <LiveMap alertMode={alertMode} userPos={userPos} />;
  }

  return (
    <LoadScript
      googleMapsApiKey={GMAPS_KEY}
      onError={() => setLoadFailed(true)}
      loadingElement={<MapFallback>Loading map...</MapFallback>}
      preventGoogleFontsLoading
    >
      <LiveMap alertMode={alertMode} userPos={userPos} />
    </LoadScript>
  );
}

/* Map Screen */
function MapScreen({ setScreen, userPos, riskLevel = 0, onRiskSignal }) {
  const [alertMode, setAlertMode] = useState(false);
  const risk = getRiskLevel(riskLevel);
  const effectiveAlertMode = alertMode || riskLevel >= 0.7;

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden", position: "relative" }}>
      <AmbientBg color={effectiveAlertMode ? C.red : C.amber} intensity={0.04} />

      <AnimatePresence>
        {effectiveAlertMode && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              background: "rgba(239,68,68,0.08)",
              borderBottom: "1px solid rgba(239,68,68,0.2)",
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              zIndex: 2,
              position: "relative",
            }}
          >
            <AlertTriangle size={16} color={C.red} />
            <div>
              <p style={{ color: C.red, fontSize: 13, fontWeight: 700 }}>{risk.status}</p>
              <p style={{ color: "rgba(239,68,68,0.65)", fontSize: 11 }}>
                {risk.description}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ padding: "12px 16px 8px", flex: 1, display: "flex", flexDirection: "column", position: "relative", zIndex: 1 }}>
        <GlassCard style={{ padding: 4, marginBottom: 12, overflow: "hidden", flex: 1, display: "flex", flexDirection: "column" }}>
          <div style={{ flex: 1, position: "relative", borderRadius: 16, overflow: "hidden", minHeight: 280 }}>
            <MapCanvas alertMode={effectiveAlertMode} userPos={userPos} />

            <div
              style={{
                position: "absolute",
                top: 10,
                left: 10,
                background: "rgba(8,12,18,0.85)",
                backdropFilter: "blur(8px)",
                borderRadius: 10,
                padding: "7px 10px",
                border: "1px solid rgba(255,255,255,0.08)",
                pointerEvents: "none",
              }}
            >
              <span style={{ color: C.text, fontSize: 11, fontWeight: 700 }}>{ROUTE_ETA}</span>
              <span style={{ color: C.dim, fontSize: 10, marginLeft: 6 }}>{ROUTE_DISTANCE_KM} km to home</span>
            </div>

            <div
              style={{
                position: "absolute",
                bottom: 10,
                left: 10,
                right: 10,
                background: "rgba(8,12,18,0.85)",
                backdropFilter: "blur(8px)",
                borderRadius: 10,
                padding: "7px 10px",
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
                border: "1px solid rgba(255,255,255,0.08)",
                pointerEvents: "none",
              }}
            >
              {[
                { c: C.green, l: "Home" },
                { c: C.purple, l: "AB3" },
                { c: C.blue, l: "Security" },
                { c: C.amber, l: "You" },
                ...(effectiveAlertMode ? [{ c: C.red, l: "Threat" }] : []),
              ].map((l) => (
                <div key={l.l} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <div style={{ width: 7, height: 7, borderRadius: "50%", background: l.c }} />
                  <span style={{ color: C.dim, fontSize: 10 }}>{l.l}</span>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {!effectiveAlertMode && (
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setAlertMode(true);
                onRiskSignal?.({ wrongMoves: 4, speed: 0.2, isSecluded: true });
              }}
              style={{
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.25)",
                color: C.red,
                borderRadius: 16,
                padding: "14px 16px",
                fontSize: 14,
                fontWeight: 600,
                width: "100%",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <AlertTriangle size={16} color={C.red} /> Someone is following me
            </motion.button>
          )}
          {effectiveAlertMode && (
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setScreen("sos")}
              animate={{
                boxShadow: [
                  "0 0 20px rgba(239,68,68,0.2)",
                  "0 0 40px rgba(239,68,68,0.4)",
                  "0 0 20px rgba(239,68,68,0.2)",
                ],
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
              style={{
                background: "linear-gradient(135deg, #ef4444, #dc2626)",
                border: "none",
                color: "white",
                borderRadius: 16,
                padding: "16px",
                fontSize: 14,
                fontWeight: 700,
                width: "100%",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <AlertTriangle size={16} /> Activate SOS Now
            </motion.button>
          )}
          <motion.button
            whileTap={{ scale: 0.97 }}
            style={{
              background: C.amberDim,
              border: `1px solid ${C.amberBorder}`,
              color: C.amber,
              borderRadius: 16,
              padding: "14px 16px",
              fontSize: 14,
              fontWeight: 600,
              width: "100%",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <Navigation2 size={16} /> Suggest Safest Route Home
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            style={{
              background: "rgba(96,165,250,0.08)",
              border: "1px solid rgba(96,165,250,0.2)",
              color: C.blue,
              borderRadius: 16,
              padding: "14px 16px",
              fontSize: 14,
              fontWeight: 600,
              width: "100%",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <Signal size={16} /> Share Live Location
          </motion.button>
        </div>
      </div>
    </div>
  );
}

/* Home Screen */
function HomeScreen({ setScreen, contacts = CONTACTS, riskLevel = 0, riskInsight, apiStatus, checkInCount = 0 }) {
  const [time, setTime] = useState("");
  const risk = getRiskLevel(riskLevel);
  const riskPercent = Math.round(riskLevel * 100);

  useEffect(() => {
    const update = () =>
      setTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  const actions = [
    { icon: Signal, label: "Share Location", color: C.blue, fn: () => setScreen("map") },
    { icon: CheckCircle2, label: "Check In", color: C.green, fn: () => setScreen("checkin") },
    { icon: Navigation2, label: "Safe Route", color: C.amber, fn: () => setScreen("map") },
    { icon: AlertTriangle, label: "SOS", color: C.red, fn: () => setScreen("sos") },
  ];

  return (
    <div style={{ overflowY: "auto", padding: "16px 16px 8px", position: "relative" }}>
      <AmbientBg color={C.green} intensity={0.05} />
      <div style={{ position: "relative", zIndex: 1 }}>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <GlassCard
            glow={risk.color}
            style={{
              padding: 18,
              marginBottom: 12,
              background: `linear-gradient(135deg, ${risk.color}18 0%, rgba(255,255,255,0.03) 100%)`,
              border: `1px solid ${risk.color}40`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
              <div>
                <p style={{ color: C.muted, fontSize: 10, letterSpacing: "0.12em", marginBottom: 6, fontWeight: 600 }}>
                  CURRENT STATUS
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <motion.div
                    style={{ width: 10, height: 10, borderRadius: "50%", background: risk.color }}
                    animate={{
                      boxShadow: [
                        `0 0 0 4px ${risk.color}30`,
                        `0 0 0 8px ${risk.color}08`,
                        `0 0 0 4px ${risk.color}30`,
                      ],
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  <span style={{ color: risk.color, fontWeight: 800, fontSize: 17, letterSpacing: "0.03em" }}>
                    {risk.status.toUpperCase()}
                  </span>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ color: C.text, fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1 }}>{time}</p>
                <p style={{ color: C.muted, fontSize: 11, marginTop: 3 }}>Monday, 27 Apr</p>
              </div>
            </div>
            <div
              style={{
                background: "rgba(255,255,255,0.05)",
                borderRadius: 12,
                padding: "10px 14px",
                display: "flex",
                gap: 10,
                alignItems: "center",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <MapPin size={14} color={C.green} />
              <div>
                <p style={{ color: C.text, fontSize: 13, fontWeight: 600 }}>AB3 Classes</p>
                <p style={{ color: C.muted, fontSize: 11, marginTop: 1 }}>
                  {ROUTE_DISTANCE_KM} km from home - {ROUTE_ETA} route - On usual route
                </p>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        <p style={{ color: C.dim, fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", marginBottom: 10 }}>QUICK ACTIONS</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
          {actions.map((a, i) => {
            const Icon = a.icon;
            return (
              <motion.button
                key={a.label}
                onClick={a.fn}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.07 }}
                whileTap={{ scale: 0.95 }}
                style={{
                  background: `${a.color}12`,
                  border: `1px solid ${a.color}30`,
                  borderRadius: 16,
                  padding: "14px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  cursor: "pointer",
                  textAlign: "left",
                  backdropFilter: "blur(12px)",
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    background: `${a.color}18`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon size={16} color={a.color} strokeWidth={2} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 600, color: a.color, lineHeight: 1.2 }}>{a.label}</span>
              </motion.button>
            );
          })}
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}>
          <GlassCard
            glow={C.amber}
            style={{
              padding: 16,
              marginBottom: 14,
              background: "linear-gradient(135deg, rgba(245,158,11,0.08) 0%, rgba(245,158,11,0.02) 100%)",
              border: "1px solid rgba(245,158,11,0.2)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 8,
                  background: C.amberDim,
                  border: `1px solid ${C.amberBorder}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Zap size={13} color={C.amber} strokeWidth={2.5} />
              </div>
              <span style={{ color: C.amber, fontSize: 10, fontWeight: 700, letterSpacing: "0.12em" }}>SAKHI AI - INSIGHT</span>
              <motion.div
                style={{ width: 5, height: 5, borderRadius: "50%", background: C.amber, marginLeft: "auto" }}
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            </div>
            <p style={{ color: C.text, fontSize: 13, lineHeight: 1.7, opacity: 0.9 }}>
              {riskLevel > 0
                ? `Current AI risk score is ${riskPercent}%. ${riskInsight || risk.description}`
                : "You usually leave AB3 by 8:30 PM. You're still on the expected campus route, so I've kept the status quiet and ready to check in if there is a delay."}
            </p>
            <p style={{ color: C.dim, fontSize: 11, lineHeight: 1.6, marginTop: 8 }}>
              API {apiStatus || "checking"} - {checkInCount} saved check-ins
            </p>
          </GlassCard>
        </motion.div>

        <p style={{ color: C.dim, fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", marginBottom: 10 }}>TRUSTED CONTACTS</p>
        <GlassCard style={{ padding: "4px 16px" }}>
          {contacts.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.08 }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "14px 0",
                borderBottom: i < contacts.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
              }}
            >
              <Avatar name={c.name} color={c.color} />
              <div style={{ flex: 1 }}>
                <p style={{ color: C.text, fontSize: 14, fontWeight: 600 }}>{c.name}</p>
                <p style={{ color: C.dim, fontSize: 12, marginTop: 1 }}>
                  {c.relation}{c.phoneMasked ? ` - ${c.phoneMasked}` : ""}
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <motion.div
                  style={{ width: 6, height: 6, borderRadius: "50%", background: C.green }}
                  animate={{ opacity: [1, 0.4, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                />
                <span style={{ color: C.green, fontSize: 10 }}>{c.hasPhone === false ? "No SMS" : "Active"}</span>
              </div>
            </motion.div>
          ))}
        </GlassCard>
      </div>
    </div>
  );
}

/* Check-in Screen */
function CheckinScreen({ setScreen, userPos, riskLevel = 0, onCheckIn }) {
  const [phase, setPhase] = useState("loading");
  const [aiMsg, setAiMsg] = useState("");
  const [aiReply, setAiReply] = useState("");
  const [busy, setBusy] = useState(false);
  const initialRiskLevel = useRef(riskLevel);

  useEffect(() => {
    const init = async () => {
      const risk = getRiskLevel(initialRiskLevel.current);
      try {
        const data = await apiFetch("/api/ai", {
          method: "POST",
          body: JSON.stringify({
            riskLevel: risk.label.toUpperCase(),
            context:
              `Write a warm 2 sentence safety check-in for a student leaving AB3. ` +
              `Current app status is ${risk.status}. End by asking if she is okay.`,
          }),
        });
        setAiMsg(data.advice);
        setPhase("prompt");
      } catch {
        setAiMsg("Hey! You're usually on the way home from AB3 by now. Did class run late, or do you need a little more time? Let me know you're okay.");
        setPhase("prompt");
      }
    };
    init();
  }, []);

  const handleChoice = async (choice) => {
    setBusy(true);
    const risk = getRiskLevel(riskLevel);
    const fallback = {
      "I'm safe": "So glad! I've kept your status safe and saved this check-in.",
      "I need help": "Alerting contacts now. Stay calm, keep moving toward a public place, and help is being notified.",
      "Need more time": "Got it. I'll check again soon and keep your status quiet for now.",
    };
    let reply = fallback[choice] || "Got it, stay safe!";

    try {
      const data = await apiFetch("/api/ai", {
        method: "POST",
        body: JSON.stringify({
          riskLevel: risk.label.toUpperCase(),
          context:
            `The user replied "${choice}" to a Sakhi safety check-in. ` +
            "Write a short warm follow-up. If she needs help, be calm and action-oriented.",
        }),
      });
      reply = data.advice || reply;
    } catch {
      reply = fallback[choice] || reply;
    }

    try {
      await onCheckIn?.({
        status: choice,
        message: aiMsg,
        reply,
        riskLevel,
        location: userPos,
      });
    } catch (error) {
      reply = `${reply} Check-in could not be saved locally: ${error.message}`;
    }

    setAiReply(reply);
    setBusy(false);
    setPhase("done");
  };

  return (
    <div style={{ overflowY: "auto", padding: "24px 16px 16px", display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
      <AmbientBg color={C.amber} intensity={0.05} />
      <div style={{ position: "relative", zIndex: 1, width: "100%" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 24 }}>
          <div style={{ position: "relative", width: 90, height: 90, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
            {[80, 65, 52].map((s, i) => (
              <motion.div
                key={s}
                style={{
                  position: "absolute",
                  width: s,
                  height: s,
                  borderRadius: "50%",
                  border: `1px solid rgba(245,158,11,${0.08 + i * 0.08})`,
                }}
                animate={{ scale: [1, 1.08, 1], opacity: [0.6, 0.3, 0.6] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
            <motion.div
              style={{
                width: 54,
                height: 54,
                borderRadius: "50%",
                background: C.amberDim,
                border: `1.5px solid ${C.amberBorder}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              animate={{
                boxShadow: [
                  "0 0 20px rgba(245,158,11,0.15)",
                  "0 0 40px rgba(245,158,11,0.35)",
                  "0 0 20px rgba(245,158,11,0.15)",
                ],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Shield size={26} color={C.amber} strokeWidth={1.5} />
            </motion.div>
          </div>
          <p style={{ color: C.amber, fontWeight: 800, fontSize: 14, letterSpacing: "0.1em" }}>SAKHI AI</p>
          <p style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>Your safety companion</p>
        </div>

        {phase === "loading" && (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <motion.div
              style={{
                width: 32,
                height: 32,
                border: `2px solid rgba(245,158,11,0.3)`,
                borderTopColor: C.amber,
                borderRadius: "50%",
                margin: "0 auto 14px",
              }}
              animate={{ rotate: 360 }}
              transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
            />
            <p style={{ color: C.muted, fontSize: 14 }}>Sakhi is checking on you...</p>
          </div>
        )}

        {phase === "prompt" && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={{ width: "100%" }}>
            <GlassCard
              glow={C.amber}
              style={{
                padding: 18,
                marginBottom: 20,
                background: "linear-gradient(135deg, rgba(245,158,11,0.08) 0%, rgba(245,158,11,0.02) 100%)",
                border: "1px solid rgba(245,158,11,0.2)",
              }}
            >
              <p style={{ color: C.text, fontSize: 14, lineHeight: 1.75, opacity: 0.9 }}>{aiMsg}</p>
            </GlassCard>
            <p style={{ color: C.dim, fontSize: 12, textAlign: "center", marginBottom: 12 }}>How are you doing right now?</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "I'm safe", color: C.green },
                { label: "I need help", color: C.red },
                { label: "Need more time", color: C.amber },
              ].map((choice, i) => (
                <motion.button
                  key={choice.label}
                  onClick={() => handleChoice(choice.label)}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.07 }}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    padding: "16px",
                    borderRadius: 16,
                    fontSize: 15,
                    fontWeight: 600,
                    cursor: "pointer",
                    background: `${choice.color}10`,
                    border: `1px solid ${choice.color}30`,
                    color: choice.color,
                  }}
                >
                  {choice.label}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {phase === "done" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ width: "100%" }}>
            {busy ? (
              <div style={{ textAlign: "center", padding: 20 }}>
                <motion.div
                  style={{
                    width: 32,
                    height: 32,
                    border: `2px solid rgba(245,158,11,0.3)`,
                    borderTopColor: C.amber,
                    borderRadius: "50%",
                    margin: "0 auto",
                  }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                />
              </div>
            ) : (
              <GlassCard
                glow={C.green}
                style={{
                  padding: 18,
                  marginBottom: 16,
                  background: "linear-gradient(135deg, rgba(16,185,129,0.1) 0%, rgba(16,185,129,0.02) 100%)",
                  border: "1px solid rgba(16,185,129,0.2)",
                }}
              >
                <p style={{ color: C.text, fontSize: 14, lineHeight: 1.75 }}>{aiReply}</p>
              </GlassCard>
            )}
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setScreen("home")}
              style={{
                width: "100%",
                padding: 16,
                background: C.amber,
                border: "none",
                borderRadius: 16,
                color: "#080c12",
                fontWeight: 800,
                fontSize: 15,
                cursor: "pointer",
              }}
            >
              Back to Home
            </motion.button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

/* SOS Screen */
function SOSScreen({ setScreen, userPos, contacts = CONTACTS, riskLevel = 0, onSosComplete }) {
  const [phase, setPhase] = useState("countdown");
  const [count, setCount] = useState(10);
  const [delivery, setDelivery] = useState({
    status: "idle",
    message: "SOS is ready",
    results: [],
  });
  const sosSentRef = useRef(false);

  useEffect(() => {
    if (phase !== "countdown") return;
    const timer = setTimeout(() => {
      if (count <= 1) setPhase("active");
      else setCount((c) => c - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [count, phase]);

  // Send SOS alert via Twilio API
  useEffect(() => {
    if (phase !== "active" || sosSentRef.current) return;
    sosSentRef.current = true;

    const sendSOS = async () => {
      setDelivery({
        status: "sending",
        message: "Sending SMS alerts to emergency contacts...",
        results: [],
      });

      try {
        const data = await apiFetch("/api/sos", {
          method: "POST",
          body: JSON.stringify({
            lat: userPos?.lat,
            lng: userPos?.lng,
            riskLevel,
          }),
        });

        setDelivery({
          status: "sent",
          message: data.message || "SOS sent successfully",
          results: data.results || [],
        });
        onSosComplete?.(data);
      } catch (error) {
        setDelivery({
          status: "failed",
          message: error.message || "Failed to send SOS",
          results: [],
        });
      }
    };

    sendSOS();
  }, [phase, riskLevel, userPos, onSosComplete]);

  const getContactDelivery = (contact) => {
    return delivery.results.find(
      (result) => result.contactId === contact.id || result.name === contact.name,
    );
  };

  const getContactStatus = (contact) => {
    const result = getContactDelivery(contact);

    if (result?.status === "sent") {
      return { label: "Sent", color: C.green };
    }

    if (result?.status === "failed") {
      return { label: "Failed", color: C.red };
    }

    if (delivery.status === "sending") {
      return { label: "Sending", color: C.amber };
    }

    return { label: "Queued", color: C.blue };
  };

  const radius = 45;
  const circ = 2 * Math.PI * radius;

  return (
    <div style={{ overflowY: "auto", padding: "20px 16px 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 16, position: "relative" }}>
      <AmbientBg color={C.red} intensity={0.07} />
      <div style={{ position: "relative", zIndex: 1, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {phase === "countdown" && (
          <>
            <motion.p
              style={{ color: C.red, fontWeight: 800, fontSize: 16, letterSpacing: "0.15em" }}
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              SOS ACTIVATING
            </motion.p>
            <div style={{ position: "relative", width: 140, height: 140 }}>
              <svg width="140" height="140" style={{ transform: "rotate(-90deg)" }}>
                <circle cx="70" cy="70" r={radius} fill="none" stroke="rgba(239,68,68,0.15)" strokeWidth="8" />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={C.red}
                  strokeWidth="8"
                  strokeDasharray={circ}
                  strokeDashoffset={circ * (1 - count / 10)}
                  strokeLinecap="round"
                  style={{ transition: "stroke-dashoffset 1s linear" }}
                />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <span style={{ color: C.red, fontSize: 40, fontWeight: 800 }}>{count}</span>
                <span style={{ color: "rgba(239,68,68,0.5)", fontSize: 11, fontWeight: 600 }}>seconds</span>
              </div>
            </div>
            <GlassCard style={{ padding: 16, width: "100%", background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)" }}>
              <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 13, lineHeight: 1.7 }}>
                SOS will automatically alert your 3 trusted contacts, share your live GPS location from AB3, and begin silent audio recording.
              </p>
            </GlassCard>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setPhase("active")}
              style={{
                background: "linear-gradient(135deg, #ef4444, #dc2626)",
                border: "none",
                borderRadius: 18,
                color: "white",
                fontWeight: 800,
                fontSize: 17,
                padding: "18px",
                width: "100%",
                cursor: "pointer",
                boxShadow: "0 8px 32px rgba(239,68,68,0.35)",
              }}
            >
              SEND NOW
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setScreen("home")}
              style={{
                background: "transparent",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 14,
                color: C.muted,
                fontSize: 14,
                padding: "13px",
                width: "100%",
                cursor: "pointer",
              }}
            >
              Cancel - I'm Safe
            </motion.button>
          </>
        )}

        {phase === "active" && (
          <>
            <div style={{ position: "relative", width: 130, height: 130, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {[130, 105].map((s, i) => (
                <motion.div
                  key={s}
                  style={{
                    position: "absolute",
                    width: s,
                    height: s,
                    borderRadius: "50%",
                    background: `rgba(239,68,68,${0.05 + i * 0.05})`,
                    border: "1px solid rgba(239,68,68,0.2)",
                  }}
                  animate={{ scale: [1, 1.15, 1], opacity: [0.8, 0.2, 0.8] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
                />
              ))}
              <motion.div
                style={{
                  width: 82,
                  height: 82,
                  borderRadius: "50%",
                  background: "rgba(239,68,68,0.12)",
                  border: "2px solid rgba(239,68,68,0.4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                animate={{
                  boxShadow: [
                    "0 0 20px rgba(239,68,68,0.3)",
                    "0 0 50px rgba(239,68,68,0.6)",
                    "0 0 20px rgba(239,68,68,0.3)",
                  ],
                }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <AlertTriangle size={36} color={C.red} />
              </motion.div>
            </div>
            <p style={{ color: C.red, fontWeight: 800, fontSize: 20, letterSpacing: "0.12em" }}>SOS ACTIVE</p>
            <p style={{ color: delivery.status === "failed" ? C.red : C.muted, fontSize: 13 }}>
              {delivery.message}
            </p>
            <GlassCard style={{ padding: "4px 16px", width: "100%", background: "rgba(16,185,129,0.04)", border: "1px solid rgba(16,185,129,0.15)" }}>
              {contacts.map((c, i) => {
                const status = getContactStatus(c);

                return (
                  <div
                    key={c.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "13px 0",
                      borderBottom: i < contacts.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
                    }}
                  >
                    <Avatar name={c.name} color={c.color || C.blue} size={36} />
                    <div style={{ flex: 1 }}>
                      <p style={{ color: C.text, fontSize: 13, fontWeight: 600 }}>{c.name}</p>
                      <p style={{ color: C.dim, fontSize: 11 }}>
                        {c.relation}{c.phoneMasked ? ` - ${c.phoneMasked}` : ""}
                      </p>
                    </div>
                    <Pill color={status.color}>
                      <CheckCircle2 size={10} /> {status.label}
                    </Pill>
                  </div>
                );
              })}
            </GlassCard>
            <GlassCard style={{ padding: "4px 16px", width: "100%" }}>
              {[
                { icon: Mic, label: "Audio recording started", color: C.red },
                { icon: Signal, label: "Live location shared", color: C.blue },
                {
                  icon: Phone,
                  label:
                    delivery.status === "sent"
                      ? `SMS sent to ${delivery.results.filter((r) => r.status === "sent").length} contacts`
                      : delivery.status === "failed"
                        ? "SMS delivery failed"
                        : "SMS delivery in progress",
                  color: delivery.status === "failed" ? C.red : C.green,
                },
              ].map((s, i) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.label}
                    style={{
                      display: "flex",
                      gap: 12,
                      alignItems: "center",
                      padding: "13px 0",
                      borderBottom: i < 2 ? "1px solid rgba(255,255,255,0.05)" : "none",
                    }}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        background: `${s.color}15`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon size={14} color={s.color} />
                    </div>
                    <span style={{ color: s.color, fontSize: 13, fontWeight: 500 }}>{s.label}</span>
                  </div>
                );
              })}
            </GlassCard>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setScreen("home")}
              style={{
                background: "transparent",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 14,
                color: C.muted,
                fontSize: 14,
                padding: "13px",
                width: "100%",
                cursor: "pointer",
              }}
            >
              I Am Now Safe - Cancel SOS
            </motion.button>
          </>
        )}
      </div>
    </div>
  );
}

/* Insights Screen */
function InsightsScreen({ checkIns = [], sosEvents = [], riskHistory = [], routines = [] }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const times = [19.5, 20.2, 19.8, 20.5, 20.1, 21.2, 20.8];
  const avg = 20.3;
  const highRiskCount = riskHistory.filter((item) => item.probability >= 0.7).length;
  const learnedRoutines = routines.length ? routines : [
    { from: "Home", to: "AB3 Classes", time: "8:45 AM", days: "Mon-Fri", freq: "Daily" },
    { from: "AB3 Classes", to: "Home", time: "8:30 PM", days: "Mon-Fri", freq: "Daily" },
    { from: "Home", to: "Main Gate", time: "6:00 PM", days: "Sat", freq: "Weekly" },
  ];

  return (
    <div style={{ overflowY: "auto", padding: "16px 16px 8px", position: "relative" }}>
      <AmbientBg color={C.purple} intensity={0.04} />
      <div style={{ position: "relative", zIndex: 1 }}>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <GlassCard style={{ padding: 20, marginBottom: 12, textAlign: "center" }}>
            <p style={{ color: C.dim, fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", marginBottom: 14 }}>WEEKLY SAFETY SCORE</p>
            <div style={{ position: "relative", width: 100, height: 100, margin: "0 auto 12px" }}>
              <svg width="100" height="100" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke={C.green}
                  strokeWidth="8"
                  strokeDasharray="251"
                  strokeDashoffset="30"
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                />
                <text x="50" y="56" textAnchor="middle" fill={C.text} fontSize="22" fontWeight="700">
                  88
                </text>
              </svg>
            </div>
            <Pill color={C.green}>Good</Pill>
            <p style={{ color: C.muted, fontSize: 12, marginTop: 8 }}>Based on routine adherence & check-ins</p>
          </GlassCard>
        </motion.div>

        <GlassCard style={{ padding: 16, marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <p style={{ color: C.dim, fontSize: 10, fontWeight: 700, letterSpacing: "0.12em" }}>HOME ARRIVAL - THIS WEEK</p>
            <div style={{ display: "flex", gap: 10 }}>
              {[
                { c: C.green, l: "On time" },
                { c: C.red, l: "Late" },
              ].map((l) => (
                <div key={l.l} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <div style={{ width: 7, height: 7, borderRadius: 2, background: `${l.c}30`, border: `1px solid ${l.c}60` }} />
                  <span style={{ color: C.dim, fontSize: 10 }}>{l.l}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 64 }}>
            {days.map((d, i) => {
              const late = times[i] > avg;
              const pct = (times[i] - 19) / (21.5 - 19);
              const h = Math.round(16 + pct * 44);
              return (
                <div key={d} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
                  <motion.div
                    style={{
                      width: "100%",
                      borderRadius: 6,
                      background: late ? "rgba(239,68,68,0.18)" : "rgba(16,185,129,0.18)",
                      border: `1px solid ${late ? "rgba(239,68,68,0.35)" : "rgba(16,185,129,0.35)"}`,
                    }}
                    initial={{ height: 0 }}
                    animate={{ height: h }}
                    transition={{ delay: 0.1 + i * 0.06, duration: 0.4, ease: "easeOut" }}
                  />
                  <span style={{ color: C.dim, fontSize: 9 }}>{d}</span>
                </div>
              );
            })}
          </div>
        </GlassCard>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
          {[
            { label: "Check-ins sent", value: String(checkIns.length), color: C.blue, icon: Radio },
            { label: "Routes learned", value: String(learnedRoutines.length), color: C.purple, icon: Navigation2 },
            { label: "High risk events", value: String(highRiskCount), color: C.amber, icon: Eye },
            { label: "SOS activated", value: String(sosEvents.length), color: C.green, icon: Shield },
          ].map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div key={s.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 + i * 0.07 }}>
                <GlassCard style={{ padding: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                    <Icon size={14} color={s.color} opacity={0.7} />
                    <TrendingUp size={11} color={C.dim} />
                  </div>
                  <p style={{ color: s.color, fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1 }}>{s.value}</p>
                  <p style={{ color: C.muted, fontSize: 11, marginTop: 6, lineHeight: 1.3 }}>{s.label}</p>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>

        <p style={{ color: C.dim, fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", marginBottom: 10 }}>LEARNED ROUTINES</p>
        <GlassCard style={{ padding: "4px 16px" }}>
          {learnedRoutines.map((r, i) => (
            <div
              key={`${r.from}-${r.to}`}
              style={{
                padding: "14px 0",
                borderBottom: i < learnedRoutines.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <p style={{ color: C.text, fontSize: 13, fontWeight: 600 }}>
                  {r.from} {"->"} {r.to}
                </p>
                <p style={{ color: C.dim, fontSize: 11, marginTop: 2 }}>
                  {r.days} - {r.time}
                </p>
              </div>
              <Pill color={C.amber} style={{ fontSize: 10 }}>
                {r.freq}
              </Pill>
            </div>
          ))}
        </GlassCard>
      </div>
    </div>
  );
}

/* Root */
export default function SakhiGuardian() {
  const [screen, setScreen] = useState("home");
  const [userPos, setUserPos] = useState(null);
  const [aiReady, setAiReady] = useState(false);
  const [riskLevel, setRiskLevel] = useState(0);
  const [contacts, setContacts] = useState(CONTACTS);
  const [routines, setRoutines] = useState([]);
  const [checkIns, setCheckIns] = useState([]);
  const [sosEvents, setSosEvents] = useState([]);
  const [riskHistory, setRiskHistory] = useState([]);
  const [apiStatus, setApiStatus] = useState("checking");
  const [riskMetrics, setRiskMetrics] = useState({
    wrongMoves: 0,
    hour: 12,
    speed: 5,
    isSecluded: false
  });
  const aiInitRef = useRef(false);
  const lastRiskSaveRef = useRef(0);
  const autoCheckinArmedRef = useRef(true);
  const riskBand = getRiskLevel(riskLevel);
  const riskInsight = getRiskInsight(
    {
      routeDeviation: riskMetrics.wrongMoves,
      hour: riskMetrics.hour,
      speed: riskMetrics.speed,
      areaType: riskMetrics.isSecluded ? "secluded" : "public",
    },
    riskLevel,
  );

  const applyServerState = useCallback((state) => {
    if (!state) return;

    setContacts(
      (state.contacts?.length ? state.contacts : CONTACTS).map((contact, index) => ({
        ...contact,
        color: contact.color || CONTACTS[index]?.color || C.blue,
      })),
    );
    setRoutines(state.routines || []);
    setCheckIns(state.checkIns || []);
    setSosEvents(state.sosEvents || []);
    setRiskHistory(state.riskHistory || []);
  }, []);

  const refreshState = useCallback(async () => {
    const data = await apiFetch("/api/state");
    applyServerState(data.state);
    setApiStatus("online");
    return data.state;
  }, [applyServerState]);

  const handleCheckInSave = useCallback(
    async (payload) => {
      const data = await apiFetch("/api/checkins", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      applyServerState(data.state);
      setApiStatus("online");
      return data.checkIn;
    },
    [applyServerState],
  );

  const handleSosComplete = useCallback(
    (data) => {
      if (data?.event) {
        setSosEvents((current) => [data.event, ...current].slice(0, 100));
      }
      refreshState().catch((error) => {
        console.warn("State refresh after SOS failed:", error);
        setApiStatus("offline");
      });
    },
    [refreshState],
  );

  const handleRiskSignal = useCallback((signal) => {
    setRiskMetrics((prev) => ({
      ...prev,
      ...signal,
    }));
  }, []);

  const applyTrackedPosition = useCallback(
    (nextPos, speed = null) => {
      setUserPos(nextPos);

      const distanceToPath = minDistanceToPathMeters(nextPos, BREADCRUMB_PATH);

      if (distanceToPath > OFF_ROUTE_THRESHOLD_M) {
        handleRiskSignal({ wrongMoves: 5 });
      } else if (distanceToPath < 10) {
        handleRiskSignal({ wrongMoves: 0 });
      }

      if (speed !== null) {
        setRiskMetrics((prev) => ({
          ...prev,
          speed: speed || 0,
        }));
      }

      return distanceToPath;
    },
    [handleRiskSignal],
  );

  useEffect(() => {
    let active = true;

    const loadState = async () => {
      try {
        const data = await apiFetch("/api/state");
        if (!active) return;
        applyServerState(data.state);
        setApiStatus("online");
      } catch (error) {
        if (!active) return;
        console.warn("Sakhi API unavailable:", error);
        setApiStatus("offline");
      }
    };

    loadState();

    return () => {
      active = false;
    };
  }, [applyServerState]);

  // Initialize AI Model on component mount
  useEffect(() => {
    if (aiInitRef.current) return;
    aiInitRef.current = true;

    const initAI = async () => {
      try {
        console.log("Initializing Sakhi AI...");
        createModel();
        await trainModel();
        setAiReady(true);
        console.log("Sakhi AI ready for predictions");
      } catch (error) {
        console.error("AI Initialization Error:", error);
      }
    };

    initAI();
  }, []);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .slice(event.resultIndex)
        .map((result) => result[0]?.transcript || "")
        .join(" ")
        .toLowerCase();

      if (/\b(help|sos)\b/.test(transcript)) {
        setScreen("sos");
      }
    };

    recognition.onerror = (event) => {
      if (event.error !== "no-speech" && event.error !== "aborted") {
        console.warn("Speech recognition error:", event.error);
      }
    };

    try {
      recognition.start();
    } catch (error) {
      console.warn("Speech recognition unavailable:", error);
    }

    return () => {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.stop();
    };
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;

    window.sakhiSetMockLocation = (lat, lng, speed = 1) => {
      const distanceToPath = applyTrackedPosition({ lat: Number(lat), lng: Number(lng) }, Number(speed));
      console.info(`Sakhi mock location set. Distance to route: ${Math.round(distanceToPath)}m`);
      return distanceToPath;
    };

    window.sakhiTestOffRoute = () => {
      setScreen("map");
      const distanceToPath = window.sakhiSetMockLocation(12.8448, 80.1535, 0.1);
      handleRiskSignal({ wrongMoves: 5, speed: 0.1, isSecluded: true });
      return distanceToPath;
    };

    window.sakhiTestRecovery = () => {
      const distanceToPath = window.sakhiSetMockLocation(12.843712, 80.15315, 1);
      handleRiskSignal({ wrongMoves: 0, speed: 1, isSecluded: false });
      return distanceToPath;
    };

    return () => {
      delete window.sakhiSetMockLocation;
      delete window.sakhiTestOffRoute;
      delete window.sakhiTestRecovery;
    };
  }, [applyTrackedPosition, handleRiskSignal]);

  // Real-time risk prediction based on conditions
  useEffect(() => {
    if (!aiReady) return;
    const canUseSmartPing =
      riskLevel < 0.1 &&
      screen === "home" &&
      riskMetrics.wrongMoves === 0 &&
      riskMetrics.speed >= 0.5 &&
      !riskMetrics.isSecluded;
    const predictionIntervalMs = canUseSmartPing ? 30000 : 5000;

    const interval = setInterval(() => {
      const now = new Date();
      const hour = now.getHours();
      const routineLate = hasMissedRoutine(routines, now);
      const metrics = { ...riskMetrics, hour };
      
      // Simulate realistic metrics (in real app, these come from sensors)
      const input = [
        metrics.wrongMoves >= 3 ? 1 : 0,      // offRoute
        hour > 21 || routineLate ? 1 : 0,      // night/routine late
        metrics.speed < 0.5 ? 1 : 0,           // speedDrop
        metrics.isSecluded ? 1 : 0             // secluded
      ];

      const prediction = predictRisk(input);
      setRiskLevel(prediction);
      setRiskMetrics((prev) => (prev.hour === hour ? prev : { ...prev, hour }));

      if (Date.now() - lastRiskSaveRef.current > 15000) {
        lastRiskSaveRef.current = Date.now();
        apiFetch("/api/risk-snapshots", {
          method: "POST",
          body: JSON.stringify({
            probability: prediction,
            level: getRiskLevel(prediction).id,
            metrics: { ...metrics, routineLate },
          }),
        })
          .then((data) => {
            if (data.snapshot) {
              setRiskHistory((current) => [data.snapshot, ...current].slice(0, 200));
              setApiStatus("online");
            }
          })
          .catch(() => setApiStatus((current) => (current === "online" ? "degraded" : current)));
      }

      // Log risk assessment
      if (prediction > 0.7) {
        console.warn("High Risk Detected:", Math.round(prediction * 100) + "%");
      }
    }, predictionIntervalMs);

    return () => clearInterval(interval);
  }, [aiReady, riskLevel, riskMetrics, routines, screen]);

  useEffect(() => {
    if (riskLevel <= 0.7) {
      autoCheckinArmedRef.current = true;
      return undefined;
    }

    if (screen === "checkin" || screen === "sos") {
      autoCheckinArmedRef.current = false;
      return undefined;
    }

    if (!autoCheckinArmedRef.current) return undefined;

    autoCheckinArmedRef.current = false;
    const transition = setTimeout(() => setScreen("checkin"), 0);
    return () => clearTimeout(transition);
  }, [riskLevel, screen]);

  // Real-time geolocation tracking
  useEffect(() => {
    if (!navigator.geolocation) {
      console.error("Geolocation not supported");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        applyTrackedPosition(
          {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          },
          pos.coords.speed,
        );
      },
      (err) => console.error("Geolocation error:", err),
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 5000
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [applyTrackedPosition]);

  const screens = {
    home: (
      <HomeScreen
        setScreen={setScreen}
        contacts={contacts}
        riskLevel={riskLevel}
        riskInsight={riskInsight}
        apiStatus={apiStatus}
        checkInCount={checkIns.length}
      />
    ),
    map: (
      <MapScreen
        setScreen={setScreen}
        userPos={userPos}
        riskLevel={riskLevel}
        onRiskSignal={handleRiskSignal}
      />
    ),
    checkin: (
      <CheckinScreen
        setScreen={setScreen}
        userPos={userPos}
        riskLevel={riskLevel}
        onCheckIn={handleCheckInSave}
      />
    ),
    sos: (
      <SOSScreen
        setScreen={setScreen}
        userPos={userPos}
        contacts={contacts}
        riskLevel={riskLevel}
        onSosComplete={handleSosComplete}
      />
    ),
    insights: (
      <InsightsScreen
        checkIns={checkIns}
        sosEvents={sosEvents}
        riskHistory={riskHistory}
        routines={routines}
      />
    ),
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        background: "#04060a",
        fontFamily: "'DM Sans','Segoe UI',sans-serif",
      }}
    >
      <div
        style={{
          width: 390,
          height: 844,
          background: C.bg,
          borderRadius: 46,
          boxShadow:
            "0 0 0 1px rgba(255,255,255,0.07), 0 40px 120px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.05)",
          display: "flex",
          flexDirection: "column",
          color: C.text,
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 22px 10px", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Shield size={18} color={C.amber} strokeWidth={1.5} />
            <div>
              <p style={{ fontWeight: 800, fontSize: 14, color: C.text, letterSpacing: "-0.01em", lineHeight: 1.1 }}>Sakhi Guardian</p>
              <p style={{ fontSize: 9, color: C.dim, letterSpacing: "0.03em" }}>Privacy-first - Always with you</p>
            </div>
          </div>
          <motion.div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              background: `${riskBand.color}18`,
              border: `1px solid ${riskBand.color}40`,
              borderRadius: 99,
              padding: "5px 10px",
            }}
            animate={{
              boxShadow: [
                `0 0 0px ${riskBand.color}00`,
                `0 0 12px ${riskBand.color}35`,
                `0 0 0px ${riskBand.color}00`,
              ],
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <motion.div
              style={{ width: 6, height: 6, borderRadius: "50%", background: riskBand.color }}
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <span style={{ color: riskBand.color, fontSize: 10, fontWeight: 700, letterSpacing: "0.06em" }}>
              {aiReady ? riskBand.label.toUpperCase() : "AI"}
            </span>
          </motion.div>
        </div>

        <div style={{ height: 1, background: "rgba(255,255,255,0.05)", flexShrink: 0 }} />

        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative" }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={screen}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}
            >
              {screens[screen]}
            </motion.div>
          </AnimatePresence>
        </div>

        <div style={{ height: 1, background: "rgba(255,255,255,0.05)", flexShrink: 0 }} />

        <div style={{ display: "flex", background: "rgba(8,12,18,0.95)", backdropFilter: "blur(20px)", padding: "10px 4px 20px", flexShrink: 0 }}>
          {NAV.map((n) => {
            const Icon = n.icon;
            const isActive = screen === n.id;
            const isSOS = n.id === "sos";
            return (
              <motion.button
                key={n.id}
                onClick={() => setScreen(n.id)}
                whileTap={{ scale: 0.88 }}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 4,
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  padding: "4px 0",
                }}
              >
                <motion.div
                  style={{
                    width: 36,
                    height: 30,
                    borderRadius: 10,
                    background: isSOS
                      ? isActive
                        ? "rgba(239,68,68,0.2)"
                        : "rgba(239,68,68,0.1)"
                      : isActive
                        ? C.amberDim
                        : "transparent",
                    border: isSOS ? "1px solid rgba(239,68,68,0.3)" : "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  animate={
                    isSOS
                      ? {
                          boxShadow: [
                            "0 0 0px rgba(239,68,68,0)",
                            "0 0 10px rgba(239,68,68,0.3)",
                            "0 0 0px rgba(239,68,68,0)",
                          ],
                        }
                      : {}
                  }
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Icon
                    size={19}
                    color={isSOS ? C.red : isActive ? C.amber : "rgba(255,255,255,0.3)"}
                    strokeWidth={isActive || isSOS ? 2 : 1.5}
                  />
                </motion.div>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: isActive || isSOS ? 700 : 400,
                    color: isSOS ? C.red : isActive ? C.amber : "rgba(255,255,255,0.3)",
                  }}
                >
                  {n.label}
                </span>
                {isActive && !isSOS && <motion.div layoutId="navIndicator" style={{ width: 4, height: 4, borderRadius: "50%", background: C.amber }} />}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
