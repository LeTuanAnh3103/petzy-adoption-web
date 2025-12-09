// 3. HÀM TÌM KIẾM API (Đã nâng cấp logic Địa điểm)
const handleSearchAPI = async (loc = currentLocation, term = searchTerm) => {
  if (!loc) return;
  setLoading(true);

  // Hàm bổ trợ: Gọi Overpass để tìm shop
  const fetchOverpass = async (centerLat, centerLon, queryTerm) => {
    let query = "";
    if (!queryTerm.trim()) {
      // Tìm tất cả (Auto load hoặc sau khi chuyển địa điểm)
      const radius = 15000;
      query = `
            [out:json][timeout:25];
            (
              nwr(around:${radius},${centerLat},${centerLon})["shop"="pet"];
              nwr(around:${radius},${centerLat},${centerLon})["amenity"="veterinary"]; 
            );
            out center;
          `;
    } else {
      // Tìm theo tên
      const radius = 10000;
      query = `
            [out:json][timeout:25];
            (
              nwr(around:${radius},${centerLat},${centerLon})["shop"]["name"~"${queryTerm}", i];
              nwr(around:${radius},${centerLat},${centerLon})["amenity"]["name"~"${queryTerm}", i];
              nwr(around:${radius},${centerLat},${centerLon})["tourism"]["name"~"${queryTerm}", i]; 
            );
            out center;
          `;
    }
    return fetch(
      `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(
        query
      )}`
    ).then((res) => res.json());
  };

  // Hàm bổ trợ: Xử lý dữ liệu trả về (Lọc tên, tạo link)
  const processData = (data) => {
    if (!data.elements) return [];
    return data.elements
      .map((item) => {
        const pLat = item.lat || item.center?.lat;
        const pLon = item.lon || item.center?.lon;

        if (!pLat || !pLon) return null;

        // 1. XÓA ĐỊA ĐIỂM KHÔNG CÓ TÊN
        if (!item.tags || !item.tags.name || item.tags.name.trim() === "") {
          return null;
        }

        // 2. Lấy Link (ưu tiên link bạn gắn -> website -> fallback)
        const myLink = item.tags.link || item.tags.website || null;
        const fallbackLink = `https://googleusercontent.com/maps.google.com/?q=B%E1%BB%87nh%20vi%E1%BB%87n%20th%C3%BA%20y%2024h%20%C4%90%C3%A0%20N%E1%BA%B5ng%20My%20Pet%27s%20Animal%20Hospital%2022%20%C4%90%C6%B0%E1%BB%9Dng%20L%C3%BD%20Th%C3%A1i%20T%E1%BB%95`;

        // Các xử lý khác
        let type = "store";
        if (item.tags.amenity === "veterinary") type = "vet";
        if (item.tags.shop === "pet_grooming") type = "grooming";

        const rawTags = item.tags;
        const possiblePhone =
          rawTags.phone || rawTags["contact:phone"] || rawTags.mobile || "---";

        let finalWebsite =
          rawTags.website ||
          rawTags["contact:website"] ||
          rawTags.facebook ||
          null;
        if (!finalWebsite && rawTags.name?.includes("Marriott"))
          finalWebsite = "https://www.marriott.com";

        return {
          id: item.id,
          name: item.tags.name,
          lat: pLat,
          lon: pLon,
          address: rawTags["addr:street"]
            ? `${rawTags["addr:housenumber"] || ""} ${rawTags["addr:street"]}`
            : "Xem vị trí trên bản đồ",
          phone: possiblePhone,
          website: finalWebsite,
          tags: rawTags,
          type: type,
          // Link dùng cho nút Chỉ đường
          link: myLink || fallbackLink,
        };
      })
      .filter((p) => p !== null);
  };

  try {
    const [lat, lon] = loc;

    // BƯỚC 1: Tìm kiếm Shop theo tên tại vị trí hiện tại
    const data = await fetchOverpass(lat, lon, term);
    let results = processData(data);

    // BƯỚC 2: Nếu không tìm thấy shop nào VÀ có từ khóa -> Thử tìm xem có phải là ĐỊA ĐIỂM không?
    if (results.length === 0 && term.trim() !== "") {
      console.log("Không thấy shop, đang thử tìm địa điểm...");

      const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        term
      )}&limit=1`;
      const locationRes = await fetch(nominatimUrl);
      const locationData = await locationRes.json();

      if (locationData && locationData.length > 0) {
        const newLat = parseFloat(locationData[0].lat);
        const newLon = parseFloat(locationData[0].lon);

        console.log(`Tìm thấy địa điểm mới: ${locationData[0].display_name}`);

        // Cập nhật vị trí bản đồ sang địa điểm mới
        setCurrentLocation([newLat, newLon]);

        // BƯỚC 3: Tìm tất cả shop tại địa điểm mới (Query rỗng)
        const newData = await fetchOverpass(newLat, newLon, "");
        results = processData(newData);
      }
    }

    console.log("Kết quả hiển thị:", results.length);
    setPlaces(results);
  } catch (error) {
    console.error("Lỗi:", error);
  } finally {
    setLoading(false);
  }
};
