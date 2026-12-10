import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { Navigation, MapPin } from 'lucide-react';

// Perbaikan ikon marker bawaan Leaflet pada bundler Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const DEFAULT_CENTER = [-6.4025, 106.7942]; // Pusat Kota Depok

const parseCoord = (val) => {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
};

/** Memastikan viewport peta terpusat ulang saat koordinat berubah */
const RecenterMap = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
};

/** Handler klik peta untuk mode picker koordinat di Dashboard Admin */
const MapClickHandler = ({ onPickCoordinates }) => {
  useMapEvents({
    click(e) {
      if (onPickCoordinates) {
        onPickCoordinates(
          Number(e.latlng.lat.toFixed(6)),
          Number(e.latlng.lng.toFixed(6))
        );
      }
    },
  });
  return null;
};

/**
 * DirectoryMap
 * Komponen peta geolokasi interaktif berbasis Leaflet & React-Leaflet.
 * Mendukung 3 mode:
 * 1. Single location (latitude, longitude, title, subtitle, badge)
 * 2. Multi-marker catalog (markers: [{ id, lat, lng, title, subtitle, badge, linkTo }])
 * 3. Interactive coordinate picker (interactive=true, onPickCoordinates)
 */
const DirectoryMap = ({
  latitude,
  longitude,
  title = 'Lokasi Terpilih',
  subtitle = '',
  badge = '',
  markers = null,
  height = 'h-72',
  zoom = 15,
  interactive = false,
  onPickCoordinates,
}) => {
  const lat = parseCoord(latitude);
  const lng = parseCoord(longitude);
  const hasValidCoord = lat !== null && lng !== null;

  const validMarkers = Array.isArray(markers)
    ? markers
        .map((m) => ({
          ...m,
          lat: parseCoord(m.latitude ?? m.lat),
          lng: parseCoord(m.longitude ?? m.lng),
        }))
        .filter((m) => m.lat !== null && m.lng !== null)
    : null;

  const center =
    validMarkers && validMarkers.length > 0
      ? [validMarkers[0].lat, validMarkers[0].lng]
      : hasValidCoord
      ? [lat, lng]
      : DEFAULT_CENTER;

  return (
    <div className="space-y-2">
      <div className={`relative w-full ${height} rounded-2xl overflow-hidden border border-slate-200 dark:border-emerald-900/40 shadow-sm z-0`}>
        <MapContainer
          center={center}
          zoom={validMarkers ? 12 : zoom}
          scrollWheelZoom={interactive}
          className="w-full h-full z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <RecenterMap center={center} />

          {interactive && <MapClickHandler onPickCoordinates={onPickCoordinates} />}

          {validMarkers ? (
            validMarkers.map((m) => (
              <Marker key={m.id} position={[m.lat, m.lng]}>
                <Popup>
                  <div className="min-w-[180px] space-y-1.5 text-xs">
                    {m.badge && (
                      <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        {m.badge}
                      </span>
                    )}
                    <p className="font-bold text-slate-900 text-sm m-0">{m.title}</p>
                    {m.subtitle && <p className="text-slate-600 m-0">{m.subtitle}</p>}
                    <div className="pt-1 flex items-center gap-2">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${m.lat},${m.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-700 font-bold hover:underline inline-flex items-center gap-1"
                      >
                        <Navigation className="w-3 h-3" /> Google Maps
                      </a>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))
          ) : (
            <Marker position={center}>
              <Popup>
                <div className="min-w-[180px] space-y-1.5 text-xs">
                  {badge && (
                    <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                      {badge}
                    </span>
                  )}
                  <p className="font-bold text-slate-900 text-sm m-0">{title}</p>
                  {subtitle && <p className="text-slate-600 m-0">{subtitle}</p>}
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${center[0]},${center[1]}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 font-bold hover:underline inline-flex items-center gap-1 pt-1"
                  >
                    <Navigation className="w-3 h-3" /> Buka di Google Maps
                  </a>
                </div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {!hasValidCoord && !validMarkers && (
        <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1.5 font-medium">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          Titik koordinat presisi belum disematkan; menampilkan pusat wilayah Depok sebagai posisi awal.
        </p>
      )}
    </div>
  );
};

export default DirectoryMap;
