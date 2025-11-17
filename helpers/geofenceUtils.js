function parseGeofencePath(path) {
  return path
    .split("|")
    .filter(Boolean)
    .map((coord) => {
      const [lat, lng] = coord.split(",").map(Number);
      return { lat, lng };
    });
}

function isPointInCircle(pointLat, pointLng, centerLat, centerLng, radius) {
  const R = 6371e3; // Earth’s radius in meters
  const toRadians = (angle) => angle * (Math.PI / 180);
  const dLat = toRadians(pointLat - centerLat);
  const dLng = toRadians(pointLng - centerLng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(centerLat)) *
      Math.cos(toRadians(pointLat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance <= radius;
}

function isPointInPolygon(pointLat, pointLng, polygonPath) {
  let isInside = false;
  const x = pointLng,
    y = pointLat;
  for (let i = 0, j = polygonPath.length - 1; i < polygonPath.length; j = i++) {
    const xi = polygonPath[i].lng,
      yi = polygonPath[i].lat;
    const xj = polygonPath[j].lng,
      yj = polygonPath[j].lat;

    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) isInside = !isInside;
  }
  return isInside;
}

export function getGeofenceStatuses(vehicleID, pointLat, pointLng, geofences) {
  const results = [];

  for (const geofence of geofences) {
    if (!geofence?.Vehicles?.includes(vehicleID)) continue;

    let isInside = false;

    if (geofence.GeoFenceType === 1) {
      isInside = isPointInCircle(
        pointLat,
        pointLng,
        geofence.GeofenceCenterPoint.lat,
        geofence.GeofenceCenterPoint.lng,
        geofence.GeofenceRadius
      );
    } else if (geofence.GeoFenceType === 2) {
      const polygonPath = parseGeofencePath(geofence.GeofencePath);
      isInside = isPointInPolygon(pointLat, pointLng, polygonPath);
    }

    if (pointLat === "N/A" || pointLng === "N/A") {
      results.push({
        geoID: geofence.GeofenceID,
        geoName: geofence.GeofenceName,
        status: "N/A",
      });
    } else {
      results.push({
        geoID: geofence.GeofenceID,
        geoName: geofence.GeofenceName,
        status: isInside ? "in" : "out",
      });
    }
  }

  return results;
}
