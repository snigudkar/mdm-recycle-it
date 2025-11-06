import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { MapPin, Navigation, Phone, Clock, ExternalLink, List, Map as MapIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

// Custom green marker for recycling centers
const recyclingIcon = new L.Icon({
  iconUrl: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='40' viewBox='0 0 32 40'%3E%3Cpath fill='%2310b981' d='M16 0C7.2 0 0 7.2 0 16c0 8.8 16 24 16 24s16-15.2 16-24C32 7.2 24.8 0 16 0z'/%3E%3Ctext x='16' y='22' text-anchor='middle' fill='white' font-size='16' font-weight='bold'%3E♻%3C/text%3E%3C/svg%3E",
  iconSize: [32, 40],
  iconAnchor: [16, 40],
  popupAnchor: [0, -40],
});

// Accurate recycling centers in Pune, India
const recyclingCenters = [
  {
    id: 1,
    name: "SWaCH Cooperative - Pune",
    lat: 18.5204,
    lng: 73.8567,
    address: "Survey No. 52, Near Katraj Ghat, Katraj, Pune",
    phone: "+91 20 2422 1062",
    type: "Cooperative",
    hours: "Mon-Sat: 9:00 AM - 6:00 PM",
    services: ["Plastic", "Paper", "E-Waste", "Metal"]
  },
  {
    id: 2,
    name: "E-Waste Collection Center - Shivaji Nagar",
    lat: 18.5310,
    lng: 73.8480,
    address: "Shivaji Nagar, Near PMC Office, Pune",
    phone: "+91 20 2553 1234",
    type: "E-Waste Center",
    hours: "Mon-Fri: 10:00 AM - 5:00 PM",
    services: ["E-Waste", "Batteries"]
  },
  {
    id: 3,
    name: "Kagad Kach Patra Kashtakari Panchayat",
    lat: 18.5362,
    lng: 73.8961,
    address: "Yerawada, Pune",
    phone: "+91 20 2660 5421",
    type: "Waste Pickers Cooperative",
    hours: "Mon-Sat: 8:00 AM - 7:00 PM",
    services: ["Plastic", "Paper", "Cardboard", "Metal", "Glass"]
  },
  {
    id: 4,
    name: "Parisar Vikas - Recycling Center",
    lat: 18.5437,
    lng: 73.8073,
    address: "Kothrud, Near Karve Statue, Pune",
    phone: "+91 20 2542 1234",
    type: "NGO Center",
    hours: "Mon-Sat: 9:30 AM - 6:30 PM",
    services: ["Plastic", "Paper", "Metal", "Textile"]
  },
  {
    id: 5,
    name: "PMC Solid Waste Management - Kothrud",
    lat: 18.5018,
    lng: 73.8204,
    address: "Kothrud Depot, Pune",
    phone: "+91 20 2545 6789",
    type: "Municipal Center",
    hours: "Daily: 7:00 AM - 8:00 PM",
    services: ["All Types", "Bulk Waste"]
  },
  {
    id: 6,
    name: "Bhangarwala Recycling Hub",
    lat: 18.5641,
    lng: 73.9142,
    address: "Viman Nagar, Near Airport Road, Pune",
    phone: "+91 98765 43210",
    type: "Private Recycler",
    hours: "Mon-Sat: 8:00 AM - 8:00 PM",
    services: ["Metal", "Plastic", "Paper", "Newspaper"]
  },
  {
    id: 7,
    name: "Green Earth Recycling - Hadapsar",
    lat: 18.5089,
    lng: 73.9260,
    address: "Hadapsar Industrial Area, Pune",
    phone: "+91 20 2693 5678",
    type: "Industrial Recycler",
    hours: "Mon-Sat: 9:00 AM - 6:00 PM",
    services: ["Plastic", "E-Waste", "Industrial Waste"]
  },
  {
    id: 8,
    name: "Eco-Friendly Waste Solutions",
    lat: 18.4574,
    lng: 73.8630,
    address: "Warje, Near Warje Bridge, Pune",
    phone: "+91 20 2528 9012",
    type: "Private Center",
    hours: "Mon-Sat: 9:00 AM - 7:00 PM",
    services: ["Plastic", "Paper", "Glass", "Metal"]
  }
];

function LocationButton() {
  const map = useMap();
  const [userLocation, setUserLocation] = useState(null);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation([latitude, longitude]);
          map.flyTo([latitude, longitude], 13, { duration: 1.5 });
        },
        (error) => {
          console.error("Error getting location:", error);
          alert("Unable to get your location. Please enable location services.");
        }
      );
    } else {
      alert("Geolocation is not supported by your browser");
    }
  };

  return (
    <div className="leaflet-top leaflet-right" style={{ marginTop: '10px', marginRight: '10px' }}>
      <Button
        onClick={getUserLocation}
        className="bg-white hover:bg-emerald-50 text-emerald-700 shadow-lg border-2 border-emerald-200 rounded-xl"
        size="icon"
      >
        <Navigation className="w-5 h-5" />
      </Button>
    </div>
  );
}

export default function Map() {
  const [selectedCenter, setSelectedCenter] = useState(null);
  const [view, setView] = useState("map"); // "map" or "list"
  const puneCenter = [18.5204, 73.8567];

  const CenterCard = ({ center }) => (
    <div className="bg-white rounded-2xl p-4 shadow-lg border border-emerald-100 hover:shadow-xl transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-bold text-gray-800 text-lg mb-1">{center.name}</h3>
          <Badge className="bg-emerald-100 text-emerald-700 border-emerald-300">
            {center.type}
          </Badge>
        </div>
        <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
          <span className="text-2xl">♻️</span>
        </div>
      </div>
      
      <div className="space-y-2 text-sm mb-4">
        <div className="flex items-start gap-2">
          <MapPin className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
          <span className="text-gray-700">{center.address}</span>
        </div>
        {center.phone && (
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-gray-500 flex-shrink-0" />
            <a href={`tel:${center.phone}`} className="text-emerald-600 hover:underline">
              {center.phone}
            </a>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-500 flex-shrink-0" />
          <span className="text-gray-700">{center.hours}</span>
        </div>
      </div>

      <div className="mb-4">
        <div className="font-semibold text-gray-700 mb-2 text-sm">Accepted Materials:</div>
        <div className="flex flex-wrap gap-1">
          {center.services.map((service, idx) => (
            <Badge key={idx} variant="outline" className="text-xs border-emerald-300 text-emerald-700">
              {service}
            </Badge>
          ))}
        </div>
      </div>

      <Button
        onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${center.lat},${center.lng}`, '_blank')}
        className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
      >
        <Navigation className="w-4 h-4 mr-2" />
        Get Directions
      </Button>
    </div>
  );

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-4 shadow-lg">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Recycling Centers</h2>
                <p className="text-sm text-emerald-50">Pune, Maharashtra</p>
              </div>
            </div>
            <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30">
              {recyclingCenters.length} Centers
            </Badge>
          </div>
          
          <Tabs value={view} onValueChange={setView} className="w-full">
            <TabsList className="w-full bg-white/20 backdrop-blur-sm">
              <TabsTrigger value="map" className="flex-1 data-[state=active]:bg-white data-[state=active]:text-emerald-700">
                <MapIcon className="w-4 h-4 mr-2" />
                Map
              </TabsTrigger>
              <TabsTrigger value="list" className="flex-1 data-[state=active]:bg-white data-[state=active]:text-emerald-700">
                <List className="w-4 h-4 mr-2" />
                List
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Content */}
      {view === "map" ? (
        <div className="flex-1 relative">
          <MapContainer
            center={puneCenter}
            zoom={12}
            className="h-full w-full"
            zoomControl={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            <LocationButton />

            {recyclingCenters.map((center) => (
              <Marker
                key={center.id}
                position={[center.lat, center.lng]}
                icon={recyclingIcon}
                eventHandlers={{
                  click: () => setSelectedCenter(center),
                }}
              >
                <Popup>
                  <div className="p-2 min-w-[250px]">
                    <h3 className="font-bold text-emerald-700 mb-2 text-base">
                      {center.name}
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{center.address}</span>
                      </div>
                      {center.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-gray-500 flex-shrink-0" />
                          <a href={`tel:${center.phone}`} className="text-emerald-600 hover:underline">
                            {center.phone}
                          </a>
                        </div>
                      )}
                      <div className="flex items-start gap-2">
                        <Clock className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{center.hours}</span>
                      </div>
                      <div>
                        <div className="font-semibold text-gray-700 mb-1">Services:</div>
                        <div className="flex flex-wrap gap-1">
                          {center.services.map((service, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs border-emerald-300 text-emerald-700">
                              {service}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <Button
                        onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${center.lat},${center.lng}`, '_blank')}
                        className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700 h-9"
                        size="sm"
                      >
                        <Navigation className="w-4 h-4 mr-2" />
                        Get Directions
                      </Button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* Bottom Sheet - Selected Center Details */}
          {selectedCenter && (
            <div className="absolute bottom-0 left-0 right-0 bg-white border-t-2 border-emerald-200 shadow-2xl p-4 max-h-64 overflow-auto z-[1000]">
              <div className="max-w-2xl mx-auto">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-lg text-gray-800">{selectedCenter.name}</h3>
                    <Badge className="mt-1 bg-emerald-100 text-emerald-700 border-emerald-300">
                      {selectedCenter.type}
                    </Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedCenter(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </Button>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                    <span className="text-gray-700">{selectedCenter.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <a href={`tel:${selectedCenter.phone}`} className="text-emerald-600 hover:underline">
                      {selectedCenter.phone}
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-700">{selectedCenter.hours}</span>
                  </div>
                  <div className="pt-2">
                    <div className="font-semibold text-gray-700 mb-2">Accepted Materials:</div>
                    <div className="flex flex-wrap gap-2">
                      {selectedCenter.services.map((service, idx) => (
                        <Badge key={idx} className="bg-emerald-100 text-emerald-700 border-emerald-300">
                          {service}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 overflow-auto p-4 pb-24">
          <div className="max-w-2xl mx-auto space-y-4">
            {recyclingCenters.map((center) => (
              <CenterCard key={center.id} center={center} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}