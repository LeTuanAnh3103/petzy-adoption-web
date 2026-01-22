// src/components/PetServicesPage.jsx

import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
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
  { id: "all", labelKey: "services.all", Icon: PawPrint },
  { id: "store", labelKey: "services.store", Icon: Store },
  { id: "vet", labelKey: "services.vet", Icon: Stethoscope },
  { id: "pet_grooming", labelKey: "services.grooming", Icon: Scissors },
];

const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, 14);
  }, [center, map]);
  return null;
};

const PetServicesPage = () => {
  const { t } = useTranslation();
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

  // 3. HÀM TÌM KIẾM API
  // 3. HÀM TÌM KIẾM API (Đã sửa lỗi: Tìm Shop + Tự động tìm Địa điểm nếu không thấy Shop)
  const handleSearchAPI = async (loc = currentLocation, term = searchTerm) => {
    if (!loc) return;
    setLoading(true);

    // Helper: Hàm gọi Overpass để tìm Shop/Dịch vụ
    const fetchOverpass = async (centerLat, centerLon, queryTerm) => {
      let query = "";
      const t = queryTerm.trim();

      // 1. AUTO LOAD (Không từ khóa) -> Quét tất cả
      if (!t) {
        const radius = 20000;
        query = `
            [out:json][timeout:25];
            (
              nwr(around:${radius},${centerLat},${centerLon})["shop"="pet"];
              nwr(around:${radius},${centerLat},${centerLon})["amenity"="veterinary"]; 
              nwr(around:${radius},${centerLat},${centerLon})["shop"="pet_grooming"];
              nwr(around:${radius},${centerLat},${centerLon})["craft"="pet_grooming"];
              nwr(around:${radius},${centerLat},${centerLon})["grooming"="yes"];
            );
            out center;
          `;
      }
      // 2. TÌM THEO TÊN SHOP (Có từ khóa)
      else {
        const radius = 20000;
        // Cú pháp chuẩn: [tag][name~"từ khóa", i]
        query = `
            [out:json][timeout:25];
            (
              nwr(around:${radius},${centerLat},${centerLon})["shop"][name~"${t}", i];
              nwr(around:${radius},${centerLat},${centerLon})["amenity"][name~"${t}", i];
              nwr(around:${radius},${centerLat},${centerLon})["craft"][name~"${t}", i];
              nwr(around:${radius},${centerLat},${centerLon})["tourism"][name~"${t}", i];
            );
            out center;
          `;
      }

      return fetch(
        `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(
          query
        )}`
      ).then((res) => {
        if (!res.ok) throw new Error("Overpass Error");
        return res.json();
      });
    };

    // Helper: Xử lý dữ liệu trả về (Map & Filter)
    const processData = (data) => {
      if (!data.elements) return [];
      return data.elements
        .map((item) => {
          const pLat = item.lat || item.center?.lat;
          const pLon = item.lon || item.center?.lon;

          if (!pLat || !pLon) return null;
          // Lọc bỏ không tên
          if (!item.tags || !item.tags.name || item.tags.name.trim() === "")
            return null;

          const t = item.tags;
          let types = [];

          // Logic 1: Store
          if (t.shop === "pet" || t.name?.toLowerCase().includes("shop"))
            types.push("store");

          // Logic 2: Vet
          if (t.amenity === "veterinary") types.push("vet");

          // Logic 3: Spa (Logic bạn yêu cầu)
          if (
            t.shop === "pet_grooming" ||
            t.craft === "pet_grooming" ||
            t.service === "pet_grooming" ||
            t.grooming === "yes"
          ) {
            types.push("pet_grooming");
          }

          // Fallback
          if (types.length === 0) types.push("store");

          // Xử lý phone/web
          const rawTags = t;
          let finalWebsite =
            rawTags.website ||
            rawTags["contact:website"] ||
            rawTags.facebook ||
            null;
          if (!finalWebsite && rawTags.name?.includes("Marriott"))
            finalWebsite = "https://www.marriott.com";

          return {
            id: item.id,
            name: t.name,
            lat: pLat,
            lon: pLon,
            address: t["addr:street"]
              ? `${t["addr:housenumber"] || ""} ${t["addr:street"]}`
              : "Xem trên bản đồ",
            phone: t.phone || t["contact:phone"] || "---",
            website: finalWebsite,
            tags: rawTags,
            types: types,
            type: types[0],
            isManual: false,
            link: rawTags.link || null,
          };
        })
        .filter((p) => p !== null);
    };

    try {
      const [lat, lon] = loc;

      // --- BƯỚC 1: TÌM SHOP/DỊCH VỤ TRƯỚC ---
      // Ví dụ: Tìm "Pet Mart" xung quanh đây
      const shopData = await fetchOverpass(lat, lon, term);
      let results = processData(shopData);

      // --- BƯỚC 2: NẾU KHÔNG THẤY SHOP -> TÌM ĐỊA ĐIỂM (GEOCODING) ---
      // Ví dụ: Tìm "Đà Nẵng" hoặc "Hà Nội"
      if (results.length === 0 && term.trim() !== "") {
        console.log("Không thấy shop, thử tìm địa điểm:", term);

        // Gọi API Nominatim để lấy tọa độ địa điểm
        const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          term
        )}&countrycodes=vn&limit=1`;

        const locRes = await fetch(nominatimUrl);
        const locData = await locRes.json();

        if (locData && locData.length > 0) {
          const newLat = parseFloat(locData[0].lat);
          const newLon = parseFloat(locData[0].lon);

          console.log("Tìm thấy địa điểm mới:", locData[0].display_name);

          // 1. Di chuyển bản đồ đến đó
          setCurrentLocation([newLat, newLon]);

          // 2. Tự động load tất cả shop ở địa điểm mới (Query rỗng)
          const newShopData = await fetchOverpass(newLat, newLon, "");
          results = processData(newShopData);
        }
      }

      console.log(`Kết quả cuối cùng: ${results.length}`);
      setPlaces(results);
    } catch (error) {
      console.error("Lỗi tìm kiếm:", error);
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

  // --- SỬA LẠI ĐOẠN LỌC HIỂN THỊ Ở ĐÂY ---
  const displayedPlaces = places.filter((p) => {
    if (selectedType === "all") return true;

    // Lỗi cũ: return p.type === selectedType;
    // Lỗi này khiến nó chỉ so sánh với loại đầu tiên trong danh sách.

    // Fix mới: Kiểm tra xem loại đang chọn có nằm trong mảng types không
    return p.types && p.types.includes(selectedType);
  });
  // ---------------------------------------

  return (
    <div className="services-container">
      <h2 className="page-title">{t("services.title")}</h2>

      {/* --- THANH TÌM KIẾM --- */}
      <div className="search-bar-wrapper">
        <div className="search-input-container">
          <input
            type="text"
            placeholder={t("services.searchPlaceholder")}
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
            className="filter-btn"
            style={{
              padding: "10px 25px",
              fontFamily: '"Be Vietnam Pro", sans-serif',
              fontSize: "0.95rem",
              fontWeight: 600,
              border: "1px solid transparent",
              borderRadius: "50px",
              cursor: loading ? "wait" : "pointer",
              transition: "all 0.3s ease",
              whiteSpace: "nowrap",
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
            {t(type.labelKey)}
          </button>
        ))}
      </div>

      <div className="content-layout">
        {/* Cột Danh Sách */}
        <div className="list-column">
          {loading && places.length === 0 ? (
            <div className="loading-state">
              <Loader2 size={40} className="spin" color="#2a9d8f" />
              <p>{t("services.loadingMessage")}</p>
            </div>
          ) : displayedPlaces.length === 0 ? (
            <div className="empty-msg">
              <p>{t("services.noResults")}</p>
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
                    {place.website ? place.website : t("services.noWebsite")}
                  </a>
                </div>

                <a
                  href={`${place.link}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-direct"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Navigation size={14} /> {t("services.directions")}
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
                <Popup>{t("services.yourLocation")}</Popup>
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
            <div className="map-placeholder">{t("services.loadingMap")}</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PetServicesPage;
