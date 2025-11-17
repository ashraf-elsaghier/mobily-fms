import axios from "axios";

// Report ID mapping based on API documentation
export const REPORT_IDS = {
  WORKING_HOURS_DAILY: 1,
  WORKING_HOURS_PERIOD: 2,
  TRIP_REPORT: 3,
  FUEL_SUMMARY: 4,
  DRIVER_LOGGING: 5,
  DRIVING_STATISTICS: 6,
  ZONE_ACTIVITY: 7,
  GEOFENCES_LOG: 8,
  ZONES_SUMMARY_ACTIVITIES: 9,
  ZONES_SUMMARY_ACTIVITIES_DAILY: 10,
  IN_ZONE_DETAILS: 11,
  IN_ZONE_SUMMARY: 12,
  NON_CONTRACTED_GEOFENCES: 13,
  LAST_VEHICLE_STATUS: 14,
  WEIGHT_STATISTICS: 15,
  WEIGHT_DETAILED: 16,
  TEMPERATURE_SUMMARY: 17,
  TEMPERATURE_DETAILED: 18,
  SPEED_OVER_DURATION: 19,
  OVER_SPEED: 20,
  OFFLINE_VEHICLES: 21,
  USER_VEHICLES: 22,
  VEHICLE_IDLING_PARKING: 23,
  SEAT_BELT_REPORT: 24,
  PARKING_GROUPS: 25,
  GEO_OVERSPEED: 29,
  IDLE_PARKING_SUMMARY: 31,
  INSIDE_WORKING_HOURS: 32,
  OUTSIDE_WORKING_HOURS: 33,
  TOTAL_UTILIZATION: 34,
  FUEL_SUMMARY_TRIPS: 36,
};

// Report categories for grouping
export const REPORT_CATEGORIES = {
  UTILIZATION: "Utilization",
  GEOFENCES: "Geofences", 
  SENSORS: "Sensors",
  SPEEDING: "Speeding",
  STATUS: "Status",
};

// Function to get report ID from report type (API endpoint)
export const getReportIdFromType = (reportType) => {
  const reportTypeMapping = {
    'hoursAndMilageDailyReports': REPORT_IDS.WORKING_HOURS_DAILY,
    'hoursAndMilagePeriodReports': REPORT_IDS.WORKING_HOURS_PERIOD,
    'tripReport': REPORT_IDS.TRIP_REPORT,
    'fuelSummary': REPORT_IDS.FUEL_SUMMARY,
    'driversLog': REPORT_IDS.DRIVER_LOGGING,
    'drivingStat': REPORT_IDS.DRIVING_STATISTICS,
    'zoneActivity': REPORT_IDS.ZONE_ACTIVITY,
    'geofencesLog': REPORT_IDS.GEOFENCES_LOG,
    'zonesSummaryActivities': REPORT_IDS.ZONES_SUMMARY_ACTIVITIES,
    'zonesSummaryActivitiesDaily': REPORT_IDS.ZONES_SUMMARY_ACTIVITIES_DAILY,
    'inZoneDetails': REPORT_IDS.IN_ZONE_DETAILS,
    'inZoneSummary': REPORT_IDS.IN_ZONE_SUMMARY,
    'nonContractedGeoFences': REPORT_IDS.NON_CONTRACTED_GEOFENCES,
    'lastVehicleStatus': REPORT_IDS.LAST_VEHICLE_STATUS,
    'weightStatistics': REPORT_IDS.WEIGHT_STATISTICS,
    'weightDetailed': REPORT_IDS.WEIGHT_DETAILED,
    'temperatureSummary': REPORT_IDS.TEMPERATURE_SUMMARY,
    'temperatureDetailed': REPORT_IDS.TEMPERATURE_DETAILED,
    'speedOverDuration': REPORT_IDS.SPEED_OVER_DURATION,
    'overSpeed': REPORT_IDS.OVER_SPEED,
    'offlineVehicles': REPORT_IDS.OFFLINE_VEHICLES,
    'userVehicles': REPORT_IDS.USER_VEHICLES,
    'vehicleIdling': REPORT_IDS.VEHICLE_IDLING_PARKING,
    'seatBeltReport': REPORT_IDS.SEAT_BELT_REPORT,
    'parkingGroups': REPORT_IDS.PARKING_GROUPS,
    'geoOverSpeed': REPORT_IDS.GEO_OVERSPEED,
    'idleParkingSummary': REPORT_IDS.IDLE_PARKING_SUMMARY,
    'insideWorkingHours': REPORT_IDS.INSIDE_WORKING_HOURS,
    'outsideWorkingHours': REPORT_IDS.OUTSIDE_WORKING_HOURS,
    'totalUtilization': REPORT_IDS.TOTAL_UTILIZATION,
    'fuelSummaryTrips': REPORT_IDS.FUEL_SUMMARY_TRIPS,
  };
  
  return reportTypeMapping[reportType] || null;
};

// fetch All scheduled Reports using new API
export const fetchAllScheduledReports = async () => {
  const response = await axios({
    method: "get",
    url: `dashboard/reports/userReport`,
  });
  return response.data;
};

// fetch specific scheduled report
export const fetchScheduledReport = async (id) => {
  const response = await axios({
    method: "get",
    url: `dashboard/reports/schedule/${id}`,
  });
  return response.data;
};

// fetch schedule execution history
export const fetchScheduleHistory = async (scheduleId) => {
  const response = await axios({
    method: "get",
    url: `dashboard/reports/schedule/${scheduleId}/history`,
  });
  return response.data;
};

// getting Reports types - updated to use new structure
export const fetchAllReportsTypes = async () => {
  // Return the predefined report types based on API documentation
  return [
    // Utilization Reports
    { id: 1, name: "Working Hours And Mileage Daily", category: "Utilization", available: true },
    { id: 2, name: "Working Hours And Mileage Period", category: "Utilization", available: true },
    { id: 3, name: "Trip Report", category: "Utilization", available: true },
    { id: 4, name: "Fuel Summary Report", category: "Utilization", available: true },
    { id: 5, name: "Driver Logging", category: "Utilization", available: true },
    { id: 6, name: "Driving Statistics", category: "Utilization", available: true },
    { id: 32, name: "Inside Working Hours", category: "Utilization", available: true },
    { id: 33, name: "Outside Working Hours", category: "Utilization", available: true },
    { id: 34, name: "Total Utilization", category: "Utilization", available: true },
    { id: 36, name: "Fuel Summary Trips", category: "Utilization", available: true },
    
    // Geofences Reports
    { id: 7, name: "Zone Activity Report", category: "Geofences", available: true },
    { id: 8, name: "Geofences Log", category: "Geofences", available: true },
    { id: 9, name: "Zones Summary Activities", category: "Geofences", available: true },
    { id: 10, name: "Zones Summary Activities Daily", category: "Geofences", available: true },
    { id: 11, name: "In Zone Details", category: "Geofences", available: true },
    { id: 12, name: "In Zone Summary", category: "Geofences", available: true },
    { id: 13, name: "Non Contracted GeoFences", category: "Geofences", available: true },
    { id: 29, name: "Geo OverSpeed", category: "Geofences", available: true },
    
    // Status Reports
    { id: 14, name: "Last Vehicle Status", category: "Status", available: true },
    { id: 21, name: "Offline Vehicles", category: "Status", available: true },
    { id: 22, name: "User Vehicles", category: "Status", available: true },
    { id: 23, name: "Vehicle Idling and Parking", category: "Status", available: true },
    { id: 24, name: "Seat Belt Report", category: "Status", available: true },
    { id: 25, name: "Parking Groups", category: "Status", available: true },
    { id: 31, name: "Idle Parking Summary", category: "Status", available: true },
    
    // Sensors Reports
    { id: 15, name: "Weight Statistics", category: "Sensors", available: true },
    { id: 16, name: "Weight Detailed", category: "Sensors", available: true },
    { id: 17, name: "Temperature Summary", category: "Sensors", available: true },
    { id: 18, name: "Temperature Detailed", category: "Sensors", available: true },
    
    // Speeding Reports
    { id: 19, name: "Speed Over Duration", category: "Speeding", available: true },
    { id: 20, name: "Over Speed", category: "Speeding", available: true },
  ];
};

// getting uservehicle
export const fetchAllUserVehicles = async () => {
  const response = await axios({
    method: "get",
    url: `/dashboard/reports/usersVehicles`,
  });
  return response.data;
};

// getting users
export const fetchAllUsers = async () => {
  const response = await axios({
    method: "get",
    url: `dashboard/reports/allusers`,
  });
  return response.data;
};

// create new scheduled report using new API
export const addNewReport = async (reportData) => {
  const response = await axios({
    method: "post",
    url: `/dashboard/reports/schedule`,
    data: JSON.stringify({ data: reportData }),
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response;
};

// deactivate report using new API
export const deactivateReport = async (id) => {
  const response = await axios({
    method: "patch",
    url: `/dashboard/reports/schedule/${id}/deactivate`,
  });
  return response.data;
};

// activate report using new API
export const activateReport = async (id) => {
  const response = await axios({
    method: "patch",
    url: `/dashboard/reports/schedule/${id}/reactivate`,
  });
  return response.data;
};

// update report using new API
export const updateReport = async (id, data) => {
  const response = await axios({
    method: "put",
    url: `/dashboard/reports/schedule/${id}`,
    data: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.data;
};

// delete report using new API
export const deleteReport = async (id) => {
  const response = await axios({
    method: "delete",
    url: `/dashboard/reports/schedule/${id}`,
    headers: {
      "Content-Type": "application/json",
    },
  });
  
  
  return response.data;
};

// delete multiple reports using new API
export const deleteMultipleReports = async (ids) => {
  const deletePromises = ids.map(id => deleteReport(id));
  const results = await Promise.allSettled(deletePromises);
  
  const successful = results.filter(result => result.status === 'fulfilled').length;
  const failed = results.filter(result => result.status === 'rejected').length;
  
  // Check if all deletions were successful
  const allSuccessful = failed === 0;
  
  return {
    message: allSuccessful ? "Reports deleted successfully" : `Deleted ${successful} of ${ids.length} reports`,
    successful,
    failed,
    results,
    success: allSuccessful
  };
};

// download report from history
export const downloadReportFromHistory = async (downloadUrl) => {
  const response = await axios({
    method: "get",
    url: downloadUrl,
    responseType: 'blob',
  });
  return response;
};
