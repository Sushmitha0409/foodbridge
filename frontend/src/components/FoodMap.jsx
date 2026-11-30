import { useEffect } from 'react';
import L from 'leaflet';
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Vite does not find Leaflet's default pin images by itself, so we point to them
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const youIcon = L.divIcon({
  className: '',
  html: '<div class="you-dot"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function zoomFor(radiusKm) {
  if (radiusKm <= 2) return 14;
  if (radiusKm <= 5) return 13;
  if (radiusKm <= 10) return 12;
  return 11;
}

// Moves the map when the location, radius, or selected listing changes
function MapController({ lat, lng, radiusKm, focusId, focusLat, focusLng }) {
  const map = useMap();

  useEffect(() => {
    map.setView([lat, lng], zoomFor(radiusKm));
  }, [map, lat, lng, radiusKm]);

  useEffect(() => {
    if (focusId !== null) {
      map.flyTo([focusLat, focusLng], 15);
    }
  }, [map, focusId, focusLat, focusLng]);

  return null;
}

// Lets the user click the map to set their location
function ClickToSetLocation({ onPick }) {
  useMapEvents({
    click: (e) => onPick(e.latlng.lat, e.latlng.lng),
  });
  return null;
}

export default function FoodMap({ position, radiusKm, listings, selectedId, onSelect, onPick }) {
  const selected = listings.find((item) => item.id === selectedId);

  return (
    <div className="map-box">
      <MapContainer center={[position.lat, position.lng]} zoom={13} scrollWheelZoom>
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController
          lat={position.lat}
          lng={position.lng}
          radiusKm={radiusKm}
          focusId={selected ? selected.id : null}
          focusLat={selected ? Number(selected.latitude) : 0}
          focusLng={selected ? Number(selected.longitude) : 0}
        />
        <ClickToSetLocation onPick={onPick} />

        <Marker position={[position.lat, position.lng]} icon={youIcon}>
          <Popup>You are here</Popup>
        </Marker>

        <Circle
          center={[position.lat, position.lng]}
          radius={radiusKm * 1000}
          pathOptions={{ color: '#16a34a', fillOpacity: 0.05, interactive: false }}
        />

        {listings.map((item) => (
          <Marker
            key={item.id}
            position={[Number(item.latitude), Number(item.longitude)]}
            eventHandlers={{ click: () => onSelect(item.id) }}
          >
            <Popup>
              <strong>{item.title}</strong>
              <br />
              {item.quantity} {item.unit} · {item.distance_km} km away
              <br />
              {item.address}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}