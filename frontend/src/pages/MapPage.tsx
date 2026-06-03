import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useComplaintStore } from '../store/useComplaintStore';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import EmptyState from '../components/EmptyState';

// Fix Leaflet default marker icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Create custom icons based on severity
const getIcon = (severity: string) => {
  let color = 'green';
  if (severity === 'Medium') color = 'yellow';
  if (severity === 'High') color = 'orange';
  if (severity === 'Critical') color = 'red';

  return new L.DivIcon({
    className: 'custom-marker',
    html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

export default function MapPage() {
  const { complaints } = useComplaintStore();
  
  const visible = complaints.filter(c => !c.deleted);

  // Center on New York by default, or use first complaint location
  const center: [number, number] = visible.length > 0 
    ? [visible[0].latitude, visible[0].longitude]
    : [40.7128, -74.0060];

  return (
    <div className="h-full w-full relative z-0">
      <MapContainer 
        center={center} 
        zoom={13} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%' }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {visible.map((complaint) => (
          <Marker 
            key={complaint.id} 
            position={[complaint.latitude, complaint.longitude]}
            icon={getIcon(complaint.severity)}
          >
            <Popup className="custom-popup">
              <div className="w-64">
                <img 
                  src={complaint.imageUrl} 
                  alt={complaint.title}
                  className="w-full h-32 object-cover rounded-t-lg -mt-4 -mx-5 mb-3"
                  style={{ width: 'calc(100% + 40px)', maxWidth: 'none' }}
                />
                <h3 className="font-bold text-lg leading-tight mb-1">{complaint.title}</h3>
                <div className="flex gap-2 mb-2">
                  <span className="text-xs px-2 py-0.5 bg-gray-100 rounded text-gray-700">{complaint.category}</span>
                  <span className="text-xs px-2 py-0.5 bg-gray-100 rounded text-gray-700">{complaint.status}</span>
                </div>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {complaint.aiSummary || complaint.description}
                </p>
                <div className="flex justify-between items-center text-xs text-gray-500 mb-3">
                  <span>{formatDistanceToNow(complaint.createdAt, { addSuffix: true })}</span>
                  <span>👍 {complaint.votes}</span>
                </div>
                <Link 
                  to={`/complaint/${complaint.id}`}
                  className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition-colors"
                >
                  View Details
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {/* Empty State Overlay */}
      {complaints.length === 0 && (
        <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <EmptyState 
            type="map"
            showButton={true}
          />
        </div>
      )}
      
      {/* Legend Overlay */}
      {complaints.length > 0 && (
        <div className="absolute bottom-8 right-8 z-[1000] bg-white p-4 rounded-xl shadow-xl border border-gray-100">
          <h4 className="font-bold text-sm mb-3">Severity</h4>
          <div className="space-y-2">
            {[
              { label: 'Critical', color: 'red' },
              { label: 'High', color: 'orange' },
              { label: 'Medium', color: 'yellow' },
              { label: 'Low', color: 'green' }
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: item.color }}></div>
                <span className="text-sm">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
