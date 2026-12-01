import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";

const vehicleMarkerIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface VehicleMapProps {
  latitude: number;
  longitude: number;
  label: string;
  status: string;
}

export default function VehicleMap({ latitude, longitude, label, status }: VehicleMapProps) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <MapContainer
        key={`${latitude},${longitude}`}
        center={[latitude, longitude]}
        zoom={15}
        scrollWheelZoom={false}
        className="z-0 h-56 w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[latitude, longitude]} icon={vehicleMarkerIcon}>
          <Popup>
            <div className="text-xs">
              <p className="font-semibold">Armada {label}</p>
              <p>{status}</p>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
