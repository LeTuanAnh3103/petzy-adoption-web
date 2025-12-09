// src/components/PetServicesPage.jsx

import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import {
  MapPin,
  Navigation,
  Phone,
  Search,
  Loader2,
  X,
  PawPrint,
  Store,
  Stethoscope,
  Scissors,
  Globe,
} from "lucide-react";
import "leaflet/dist/leaflet.css";

// --- FIX ICON LEAFLET ---
import iconMarker from "leaflet/dist/images/marker-icon.png";
import iconRetina from "leaflet/dist/images/marker-icon-2x.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

const defaultIcon = L.icon({
  iconRetinaUrl: iconRetina,
  iconUrl: iconMarker,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = defaultIcon;

const SERVICE_TYPES = [
  { id: "all", label: "Tất cả", Icon: PawPrint },
  { id: "store", label: "Cửa hàng", Icon: Store },
  { id: "vet", label: "Thú y", Icon: Stethoscope },
  { id: "grooming", label: "Spa", Icon: Scissors },
];

const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, 14);
  }, [center, map]);
  return null;
};

const PetServicesPage = () => {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [places, setPlaces] = useState([]);
  const [selectedType, setSelectedType] = useState("all");
  const [loading, setLoading] = useState(false);

  // State tìm kiếm
  const [searchTerm, setSearchTerm] = useState("");

  // 1. Khởi tạo vị trí
  useEffect(() => {
    const initLocation = async () => {
      let userPos = [16.047683, 108.242318]; // Mặc định Đà Nẵng
      try {
        if (navigator.geolocation) {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject);
          });
          userPos = [position.coords.latitude, position.coords.longitude];
        }
      } catch (error) {
        console.log("User từ chối định vị, dùng vị trí mặc định.");
      }
      setCurrentLocation(userPos);
    };
    initLocation();
  }, []);

  // 2. Kích hoạt Auto Load ngay khi có vị trí (currentLocation)
  useEffect(() => {
    if (currentLocation) {
      handleSearchAPI(currentLocation, ""); // Gọi hàm tìm kiếm với từ khóa rỗng
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLocation]);

  // 3. HÀM TÌM KIẾM API (Đã nâng cấp)
  // Nhận tham số (loc, term) để có thể gọi chủ động từ useEffect hoặc nút bấm
  const handleSearchAPI = async (loc = currentLocation, term = searchTerm) => {
    if (!loc) return;

    setLoading(true);

    try {
      const [lat, lon] = loc;
      let query = "";

      // LOGIC QUERY THÔNG MINH:
      if (!term.trim()) {
        const radius = 15000; // 15km
        // TRƯỜNG HỢP 1: AUTO LOAD (Không có từ khóa)
        // -> Chỉ tìm chính xác các Shop thú cưng, Thú y để tránh rác (tránh load tiệm tạp hóa, cafe...)
        query = `
          [out:json][timeout:25];
          (
            nwr(around:${radius},${lat},${lon})["shop"="pet"];
            nwr(around:${radius},${lat},${lon})["amenity"="veterinary"]; 
          );
          out center;
        `;
      } else {
        // TRƯỜNG HỢP 2: TÌM KIẾM THEO TÊN (Có từ khóa)
        // -> Tìm rộng hơn trong shop/amenity nhưng lọc theo tên
        const radius = 10000; // 10km
        query = `
          [out:json][timeout:25];
          (
            nwr(around:${radius},${lat},${lon})["shop"]["name"~"${term}", i];
            nwr(around:${radius},${lat},${lon})["amenity"]["name"~"${term}", i];
            nwr(around:${radius},${lat},${lon})["tourism"]["name"~"${term}", i]; 
          );
          out center;
        `;
      }

      const response = await fetch(
        `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(
          query
        )}`
      );

      if (!response.ok) {
        console.warn("Server chính quá tải, thử server backup...");
        // Bạn có thể implement logic retry ở đây nếu muốn,
        // nhưng thường giảm bán kính là đã fix được rồi.
        throw new Error(`Server quá tải (${response.status})`);
      }

      const data = await response.json();

      let apiResults = [];
      if (data.elements) {
        apiResults = data.elements
          .map((item) => {
            const pLat = item.lat || item.center?.lat;
            const pLon = item.lon || item.center?.lon;

            if (!pLat || !pLon) return null;
            if (!item.tags || !item.tags.name || item.tags.name.trim() === "") {
              return null;
            }
            // Phân loại
            let type = "store";
            if (item.tags.amenity === "veterinary") type = "vet";
            if (item.tags.shop === "pet_grooming") type = "grooming";

            // Xử lý thông tin liên hệ
            const rawTags = item.tags || {};
            const link = rawTags.link;
            const possiblePhone =
              rawTags.phone ||
              rawTags["contact:phone"] ||
              rawTags["contact:mobile"] ||
              rawTags["mobile"] ||
              rawTags["telephone"] ||
              "---";

            const websiteUrl =
              rawTags.website ||
              rawTags["contact:website"] ||
              rawTags.url ||
              rawTags["facebook"] ||
              null;

            // Fake nhẹ Website nếu là Marriott
            let finalWebsite = websiteUrl;
            if (!finalWebsite && rawTags.name?.includes("Marriott")) {
              finalWebsite = "https://www.marriott.com";
            }

            return {
              id: item.id,
              name: item.tags.name || "Địa điểm chưa có tên",
              lat: pLat,
              lon: pLon,
              address: item.tags["addr:street"]
                ? `${item.tags["addr:housenumber"] || ""} ${
                    item.tags["addr:street"]
                  }`
                : "Địa chỉ trên bản đồ",
              phone: possiblePhone,
              website: finalWebsite,
              tags: rawTags,
              type: type,
              isManual: false,
              link: link ? link : null,
            };
          })
          .filter((p) => p !== null);
      }

      console.log("Tìm thấy:", apiResults.length, "kết quả");
      setPlaces(apiResults);
    } catch (error) {
      console.error("Lỗi tìm kiếm:", error);
      // Không xóa list cũ nếu lỗi, để trải nghiệm tốt hơn
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearchAPI(currentLocation, searchTerm);
    }
  };

  const handleManualSearch = () => {
    handleSearchAPI(currentLocation, searchTerm);
  };

  // Lọc hiển thị theo Tabs
  const displayedPlaces = places.filter((p) => {
    if (selectedType === "all") return true;
    return p.type === selectedType;
  });

  return (
    <div className="services-container">
      <h2 className="page-title">Dịch vụ thú cưng</h2>

      {/* --- THANH TÌM KIẾM --- */}
      <div className="search-bar-wrapper">
        <div className="search-input-container">
          <input
            type="text"
            placeholder="Tìm kiếm theo tên dịch vụ hoặc địa điểm"
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          {searchTerm ? (
            <button
              className="clear-search-btn"
              onClick={() => {
                setSearchTerm("");
                // Khi xóa tìm kiếm -> Load lại danh sách mặc định (Auto load)
                handleSearchAPI(currentLocation, "");
              }}
            >
              <X size={16} />
            </button>
          ) : null}
          <button className="search-action-btn" onClick={handleManualSearch}>
            <Search size={18} />
          </button>
        </div>
      </div>

      {/* Bộ lọc Tabs */}
      <div className="filters-row">
        {SERVICE_TYPES.map((type) => (
          <button
            key={type.id}
            // Vẫn giữ className để tiện debug hoặc dùng cho hover (vì inline không hỗ trợ hover tốt)
            className="filter-btn"
            style={{
              padding: "10px 25px",
              fontFamily: '"Be Vietnam Pro", sans-serif',
              fontSize: "0.95rem",
              fontWeight: 600,
              border: "1px solid transparent",
              borderRadius: "50px",
              cursor: loading ? "wait" : "pointer", // Nếu đang loading thì đổi chuột
              transition: "all 0.3s ease",
              whiteSpace: "nowrap",

              // --- LOGIC MÀU SẮC (Active vs Normal) ---
              // Nếu nút này đang được chọn -> Màu xanh, chữ trắng
              // Nếu không -> Màu xám nhạt, chữ xám đậm
              backgroundColor: selectedType === type.id ? "#2a9d8f" : "#f3f4f6",
              color: selectedType === type.id ? "#fff" : "#666",
              borderColor: selectedType === type.id ? "#2a9d8f" : "transparent",
            }}
            onClick={() => setSelectedType(type.id)}
            disabled={loading}
          >
            <type.Icon
              size={16}
              style={{ marginRight: "8px", verticalAlign: "text-bottom" }}
            />
            {type.label}
          </button>
        ))}
      </div>

      <div className="content-layout">
        {/* Cột Danh Sách */}
        <div className="list-column">
          {loading && places.length === 0 ? (
            <div className="loading-state">
              <Loader2 size={40} className="spin" color="#2a9d8f" />
              <p>Đang quét dữ liệu xung quanh bạn...</p>
            </div>
          ) : displayedPlaces.length === 0 ? (
            <div className="empty-msg">
              <p>
                Không tìm thấy địa điểm nào xung quanh đây. <br />
                Hãy thử di chuyển bản đồ hoặc nhập từ khóa khác.
              </p>
            </div>
          ) : (
            displayedPlaces.map((place) => (
              <div
                key={place.id}
                className="place-card"
                onClick={() => setCurrentLocation([place.lat, place.lon])}
              >
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <h4 className="place-name">{place.name}</h4>
                </div>

                <div className="place-info">
                  <MapPin size={14} className="icon" /> {place.address}
                </div>

                {/* HIỂN THỊ PHONE HOẶC WEB */}
                <div className="place-info">
                  <Phone size={14} className="icon" /> {place.phone}
                </div>

                <div className="place-info">
                  <Globe size={14} className="icon" />
                  <a
                    href={place.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: "#007bff",
                      textDecoration: "none",
                      maxWidth: "300px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {place.website ? place.website : "Không có website"}
                  </a>
                </div>

                <a
                  href={`${place.link}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-direct"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Navigation size={14} /> Chỉ đường
                </a>
              </div>
            ))
          )}
        </div>

        {/* Cột Bản Đồ */}
        <div className="map-column">
          {currentLocation ? (
            <MapContainer
              center={currentLocation}
              zoom={14}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="© OpenStreetMap"
              />

              <MapUpdater center={currentLocation} />

              <Marker position={currentLocation}>
                <Popup>📍 Vị trí của bạn</Popup>
              </Marker>

              {displayedPlaces.map((place) => (
                <Marker key={place.id} position={[place.lat, place.lon]}>
                  <Popup>
                    <strong>{place.name}</strong>
                    <br />
                    {place.address}
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          ) : (
            <div className="map-placeholder">Đang tải bản đồ...</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PetServicesPage;
