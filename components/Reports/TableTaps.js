import { useTranslation } from "next-i18next";
import { useEffect, useMemo, useRef, useState } from "react";
import { Card, Col, FormControl, Row } from "react-bootstrap";
import UseTableColumns from "hooks/UseTableColumns";
import AgGridDT from "../AgGridDT";
import axios from "axios";

import { useSelector } from "react-redux";
import CurrentActiveReportOptions from "./CurrentActiveReportOptions";
import { toast } from "react-toastify";
import Model from "components/UI/Model";
import useReverseTranslate from "hooks/useReverseTrans";
import { parseQueryToReportParams, validateEmail } from "helpers/helpers";
import Pagination from "components/history/Pagination";

const TableTaps = ({
  fullSelectedReportData,
  handleTap,
  treeData,
  setTreeData,
  handleCloseTab,
  style,
  reportsTitleSelectedId,
  reportsDataSelected,

  reportsTitleSelected,
  dateChange,
  setDataChange,
  //////////////
  show,
  setShow,
  ShowReports,
  loadingShowCurrentReport,
  dateStatus,
  setDateStatus,
  setVehiclesError,
  vehiclesError,
  setFullSelectedReportData,
  vehChecked,
  setVehChecked,
  setAccounts,
  accounts,
  paginationSize,
  setPaginationSize,
  currentPage,
  setCurrentPage,
  skipNextPageEffect,
  setSkipNextPageEffect
}) => {
  const { t } = useTranslation(["reports", "main", "Table"]);
  const [gridApi, setGridApi] = useState(null);
  const [gridColumnApi, setGridColumnApi] = useState(null);
  const [listDCurr, setListDCurr] = useState([]);
  const [filterListDCurr, setFilterListDCurr] = useState([]);
  const [filterColumns, setFilterColumns] = useState([]);
  const [checkedCol, setCheckedCol] = useState([]);
  const [loading, setLoading] = useState(false);
  const [emailPopup, setEmailPopup] = useState(false);
  const [email, setEmail] = useState("");
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [allData, setAllData] = useState({
    id: "Math.random().toString(32).substring(3)",
    data: [],
    currentPage: 1,
  });
  const isPaginationSizeChangeRef = useRef(false);
  const downloadFile = (blob, fileName) => {
    const downloadLink = document.createElement("a");
    downloadLink.href = URL.createObjectURL(blob);
    downloadLink.download = fileName;
    downloadLink.style.display = "none";
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(downloadLink.href);
  };
  const { darkMode, language } = useSelector((state) => state.config);
  const {
    Working_Hours_and_Mileage_Daily_BasisColumn,
    Working_Hours_and_Mileage_PeriodColumn,
    Custom_Running_TimeColumn,
    Trip_ReportColumn,
    Fuel_Summary_ReportColumn,
    Driver_LoggingColumn,
    Driving_Statistics_Per_PeriodColumn,
    Zone_ActivityColumn,
    Geofences_LogColumn,
    geoOverSpeedColumn,
    Zones_Summary_ActivitiesColumn,
    Zones_Summary_Activities_DailyColumn,
    In_Zone_DetailsColumn,
    In_Zone_SummaryColumn,
    non_Contracted_GeoFencesColumn,
    Weight_Statistics_ReportColumn,
    Weight_Detailed_ReportColumn,
    Temperature_Summary_ReportColumn,
    Temperature_Detailed_ReportColumn,
    Speed_Over_Duration_ReportColumn,
    Over_Speed_ReportColumn,
    Offline_Vehicles_ReportColumn,
    User_VehiclesColumn,
    Vehicle_Idling_and_Parking_ReportsColumn,
    Seatbelt_and_Door_ReportColumn,
    Active_Devices_SummaryColumn,
    Alarms_and_NotificationsColumn,
    Ai_AlarmColumn,
    Parking_Group_ReportColumn,
    last_vehicle_statusColumn,
    Parked_Vehicles_Summary,
    Idle_Parking_Summary_Report,
    Utilization_ReportColumn,
    Inside_Working_Hours_ReportColumn,
    Outside_Working_Hours_ReportColumn,
    Fuel_Summary_Trips,
  } = UseTableColumns();

  const filterdColumns = JSON.parse(
    localStorage.getItem(reportsDataSelected?.name) || "[]"
  ).map((obj) => ({ ...obj, label: t(`Table:${obj.label}`) }));

  useEffect(() => {
    if (filterdColumns.length > 0) {
      setCheckedCol(filterdColumns);
      return;
    }

    setCheckedCol(
      filterColumns.map((col) => ({
        label: t(`Table:${useReverseTranslate(col.headerName)}`),
        value: col.field,
      }))
    );
  }, [filterColumns]);
  useEffect(() => {
    if (filterdColumns?.length > 0) {
      setFilterListDCurr(
        filterdColumns?.map((el) =>
          filterColumns.find((col) => col.field === el?.value)
        )
      );
    }
  }, [listDCurr, filterColumns]);
  useEffect(() => {
    setFilterListDCurr(listDCurr);
    setFilterColumns(listDCurr);
  }, [listDCurr]);

  async function getWholeReportApi() {
    setLoading(true);
    const activeReportVehicles = reportsDataSelected.vehChecked;
    let wholeReportApi = reportsDataSelected?.api;
    if (
      wholeReportApi
        .split("&")
        .filter((query) => query.startsWith("vehIDs"))
        .join("&")
        .split("=")[1]
        .split(",").length === treeData?.length
    ) {
      wholeReportApi = reportsDataSelected?.api
        ?.split("&")
        .filter((query) => !query.startsWith("vehIDs"))
        .join("&");
    }
    const translatedKeys = checkedCol
      .filter((obj) => obj.label !== "history playback")
      .map((obj) => ({
        [obj.value]: obj.label,
      }));
    const source = axios.CancelToken.source();
    if (reportsDataSelected.name === "Driving_Statistics_Per_Period_key") {
      const customOrder = [
        "PlateNumber",
        "DisplayName",
        "Period",
        "VehicleID",
        "Distance",
        "W_Hours",
        "RapidAccel",
        "HarshBraking",
        "OverSpeed",
        "MaxSpeed",
        "DriverName",
        "DAT_Score",
        "DriverID",
        "Group_Name",
      ];

      // Sort the array based on the custom order
      translatedKeys.sort((a, b) => {
        const indexA = customOrder.indexOf(Object.keys(a)[0]);
        const indexB = customOrder.indexOf(Object.keys(b)[0]);
        return indexA - indexB;
      });
    }

    if (!translatedKeys.length || wholeReportApi === "") {
      setLoading(false);
      return toast.info("There is no data to export");
    }
    try {
      const res = await axios.post(
        "dashboard/reports/downloadExcel",
        {
          data: {
            url: wholeReportApi,
            headers: translatedKeys,
            zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
        },
        {
          cancelToken: source.token,
          timeout:
            t(`${reportsDataSelected.name}`) === "Driving Statistics Per Period"
              ? 0
              : activeReportVehicles.length > 4000
              ? 120000
              : 25000,
          responseType: "blob",
        }
      );

      const fileName = t(`${reportsDataSelected.name}`);
      downloadFile(res.data, fileName);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      if (axios.isCancel(error)) {
        console.log("Request canceled:", error.message);
      } else {
        if (error?.response?.data) {
          toast.error(error?.response?.data?.message || "Something Went Wrong");
          return;
        }
        setEmailPopup(true);
      }
    }
  }

  const GetReportsOnEmail = async () => {
    setLoadingEmail(true);
    setEmailPopup(false);
    let wholeReportApi = reportsDataSelected?.api;
    if (
      wholeReportApi
        .split("&")
        .filter((query) => query.startsWith("vehIDs"))
        .join("&")
        .split("=")[1]
        .split(",").length === treeData?.length
    ) {
      wholeReportApi = reportsDataSelected?.api
        ?.split("&")
        .filter((query) => !query.startsWith("vehIDs"))
        .join("&");
    }
    const reportId = reportsDataSelected?.reportId || fullSelectedReportData?.reportId;
    
    axios
      .post("dashboard/reports/downloadExcel", {
        data: {
          reportId,
          reportParams: parseQueryToReportParams(wholeReportApi),
          email,
          zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
      })
      .then((res) => {
        toast.success(res?.data?.message);
      })
      .catch((error) => {
        toast.error(error?.response?.data?.message);
      })
      .finally(() => {
        setEmail("");
        setLoadingEmail(false);
      });
  };

  // this to set settings for the currnet report
  useEffect(() => {
    if (
      t(reportsTitleSelected) === t("last_vehicle_status_key") ||
      (reportsTitleSelectedId && allData?.data.length)
    ) {
      setListDCurr([]);
      switch (t(reportsTitleSelected)) {
        case t("hours_And_Mileage_Daily_Reports"):
          setListDCurr(Working_Hours_and_Mileage_Daily_BasisColumn);
          break;
        case t("hours_And_Milage_Period_Reports"):
          setListDCurr(Working_Hours_and_Mileage_PeriodColumn);
          break;
        case t("Custom_Running_Time_key"):
          setListDCurr(Custom_Running_TimeColumn);

          break;
        case t("trip_Report"):
          setListDCurr(Trip_ReportColumn);

          break;
        case t("Fuel_Summary_Report_key"):
          setListDCurr(Fuel_Summary_ReportColumn);

          break;
        case t("Fuel_Summary_Trips"):
          setListDCurr(Fuel_Summary_Trips);

          break;
        case t("Driver_Logging_key"):
          setListDCurr(Driver_LoggingColumn);

          break;
        case t("Driving_Statistics_Per_Period_key"):
          setListDCurr(Driving_Statistics_Per_PeriodColumn);

          break;
        case t("Zone_Activity_key"):
          setListDCurr(Zone_ActivityColumn);

          break;
        case t("Geofences_Log_key"):
          // here
          setListDCurr(Geofences_LogColumn);

          break;
        case t("Geo_OverSpeed"):
          setListDCurr(geoOverSpeedColumn);

          break;
        case t("Zones_Summary_Activities_key"):
          setListDCurr(Zones_Summary_ActivitiesColumn);

          break;
        case t("Zones_Summary_Activities_Daily_key"):
          setListDCurr(Zones_Summary_Activities_DailyColumn);

          break;
        case t("In_Zone_Details_key"):
          setListDCurr(In_Zone_DetailsColumn);
          break;
        case t("In_Zone_Summary_key"):
          setListDCurr(In_Zone_SummaryColumn);

          break;
        case t("non_Contracted_GeoFences_key"):
          setListDCurr(non_Contracted_GeoFencesColumn);
          break;
        case t("last_vehicle_status_key"):
          setListDCurr(last_vehicle_statusColumn);
          break;
        case t("Weight_Statistics_Report_key"):
          setListDCurr(Weight_Statistics_ReportColumn);
          break;
        case t("Weight_Detailed_Report_key"):
          setListDCurr(Weight_Detailed_ReportColumn);

          break;
        case t("Temperature_Summary_Report_key"):
          setListDCurr(Temperature_Summary_ReportColumn);

          break;
        case t("Temperature_Detailed_Report_key"):
          setListDCurr(Temperature_Detailed_ReportColumn);
          break;
        case t("Speed_Over_Duration_Report_key"):
          setListDCurr(Speed_Over_Duration_ReportColumn);

          break;
        case t("Over_Speed_Report_key"):
          setListDCurr(Over_Speed_ReportColumn);

          break;
        case t("Offline_Vehicles_Report_key"):
          setListDCurr(Offline_Vehicles_ReportColumn);

          break;
        case t("User_Vehicles_key"):
          setListDCurr(User_VehiclesColumn);

          break;
        case t("Vehicle_Idling_and_Parking_Reports_key"):
          setListDCurr(Vehicle_Idling_and_Parking_ReportsColumn);

          break;
        case t("Idle_Parking_Summary_Report"):
          setListDCurr(Idle_Parking_Summary_Report);

          break;

        case t("Seat_Belt_Report_Key"):
          setListDCurr(Seatbelt_and_Door_ReportColumn);

          break;
        case t("Parking_Group_Reports_key"):
          setListDCurr(Parking_Group_ReportColumn);
          break;
        case t("Parked_Vehicles_Summary"):
          setListDCurr(Parked_Vehicles_Summary);
          break;
        case t("Active_Devices_Summary_Key"):
          setListDCurr(Active_Devices_SummaryColumn);
          break;
        case t("Alarms_and_Notifications_key"):
          setListDCurr(Alarms_and_NotificationsColumn);
          break;
        case t("Ai_Alarm_Key"):
          setListDCurr(Ai_AlarmColumn);
          break;
        case t("Total_Utilization_Report"):
          setListDCurr(Utilization_ReportColumn);
          break;
        case t("Inside_Working_Hours_Report"):
          setListDCurr(Inside_Working_Hours_ReportColumn);
          break;
        case t("Outside_Working_Hours_Report"):
          setListDCurr(Outside_Working_Hours_ReportColumn);
          break;
        default:
          console.log("no data");
      }
    }
  }, [reportsTitleSelectedId, allData?.data]);

  const rowHeight = "auto";

  // this to set data for the currnet report and currnet report page number
  useEffect(() => {
    if (Object.keys(reportsDataSelected ?? {}).length) {
      setAllData(reportsDataSelected);
      setDateStatus(reportsDataSelected?.dateStatus);
    }
  }, [reportsDataSelected]);

  // this to cache common columns settings
  const defaultColDef = useMemo(() => {
    return {
      resizable: true,
    };
  }, []);

  // Start AG grid Settings
  const columns = useMemo(() => filterListDCurr, [filterListDCurr]);

  //set the Api of the AG grid table
  const onGridReady = (params) => {
    setGridApi(params.api);
    setGridColumnApi(params.columnApi);
  };

  const handleSelectTabs = (id) =>
    reportsTitleSelectedId === id ? "active" : "";

  const handleSelectContentTabs = (id) =>
    reportsTitleSelectedId === id ? "show active" : "";

  const handlePageChange = (page) => {
    isPaginationSizeChangeRef.current = false;
    setCurrentPage(page)
  };
  const hasReportData =
    reportsDataSelected && Object.keys(reportsDataSelected).length > 0;

  useEffect(() => {
    if (!hasReportData) {
      return;
    }
    // Skip fetch if we explicitly requested to skip after resetting pagination state
    if (skipNextPageEffect) {
      setSkipNextPageEffect(false);
      isPaginationSizeChangeRef.current = false;
      return;
    }
    // Skip fetch if this is triggered by pagination size change (it already fetches in paginationHandleChange)
    if (isPaginationSizeChangeRef.current) {
      isPaginationSizeChangeRef.current = false;
      return;
    }
    if (reportsDataSelected) {
    setSkipNextPageEffect(true);
      ShowReports(
        "updateCurrentActiveReportOptions",
        reportsDataSelected.name,
        fullSelectedReportData,
        undefined,
        paginationSize,
        currentPage
      );
    }
  }, [currentPage, hasReportData]);
  return (
    <Row>
      <Col sm="12">
        <Card>
          <Card.Body>
            <ul
              className="nav nav-tabs bg-transparent"
              id="myTab"
              role="tablist"
            >
              <div
                className="d-flex horizontal-scrollable w-100"
                style={{
                  overflowX: "auto",
                  whiteSpace:
                    fullSelectedReportData?.data?.length > 0
                      ? "nowrap"
                      : "normal",
                }}
              >
                {fullSelectedReportData?.data?.length
                  ? fullSelectedReportData?.data?.map((item, key) => (
                      <li
                        className={`nav-item ${
                          darkMode ? "btn-dark" : "btn-light"
                        } report_tab p-2 ${handleSelectTabs(item?.id)} `}
                        role="presentation"
                        key={item?.id}
                      >
                        <button
                          className="nav-link bg-transparent text-primary btnLink  rounded-0 position-relative p-0 ps-2 pe-4"
                          id={`data-${item?.id}`}
                          data-bs-toggle="tab"
                          data-bs-target={`#data-${item?.id}`}
                          type="button"
                          role="tab"
                          onClick={() => {
                            handleTap(
                              item?.name,
                              item?.id,
                              item?.api,
                              item?.startDate,
                              item?.endDate,
                              item?.vehChecked,
                              item.accounts
                            );
                            setActiveIndex(key);
                          }}
                        >
                          <span
                            dir={language === "ar" ? "rtl" : "ltr"}
                            className="report_name"
                          >
                            {t(item?.name)}
                          </span>
                          <div
                            onClick={(e) => handleCloseTab(e, item?.id)}
                            className={`${style.closeTab} ${style.active}`}
                          >
                            <span
                              className={`${style.closeTab__patty} bg-primary`}
                            />
                            <span
                              className={`${style.closeTab__patty} bg-primary`}
                            />
                            <span
                              className={`${style.closeTab__patty} bg-primary`}
                            />
                          </div>
                        </button>
                      </li>
                    ))
                  : ""}
              </div>
            </ul>
            {Object.keys(reportsDataSelected ?? {}).length ? (
              <CurrentActiveReportOptions
                show={show}
                listDCurr={listDCurr}
                setListDCurr={setListDCurr}
                filterColumns={filterColumns}
                checkedCol={checkedCol}
                setCheckedCol={setCheckedCol}
                setShow={setShow}
                onHide={ShowReports}
                loadingShowCurrentReport={loadingShowCurrentReport}
                dateStatus={dateStatus}
                setVehiclesError={setVehiclesError}
                vehiclesError={vehiclesError}
                setFullSelectedReportData={setFullSelectedReportData}
                reportsDataSelected={reportsDataSelected}
                reportsTitleSelectedId={reportsTitleSelectedId}
                fullSelectedReportData={fullSelectedReportData}
                vehChecked={vehChecked}
                treeData={treeData}
                setTreeData={setTreeData}
                setVehChecked={setVehChecked}
                getWholeReportApi={getWholeReportApi}
                loading={loading}
                setDataChange={setDataChange}
                dateChange={dateChange}
                setAccounts={setAccounts}
                accounts={accounts}
                activeIndex={activeIndex}
                ShowReports={ShowReports}
                setFilterListDCurr={setFilterListDCurr}
                paginationSize={paginationSize}
                setPaginationSize={setPaginationSize}
                gridApi={gridApi}
                setCurrentPage={setCurrentPage}
                setIsPaginationSizeChange={(value) => {
                  isPaginationSizeChangeRef.current = value;
                }}
              />
            ) : (
              ""
            )}
            <div className="tab-content" id="myTabContent">
              {fullSelectedReportData?.data?.length
                ? fullSelectedReportData?.data?.map((item, key) => (
                    <>
                      {item?.id === reportsTitleSelectedId && (
                        <div
                          key={item?.id}
                          className={`tab-pane fade ${handleSelectContentTabs(
                            item?.id
                          )}`}
                          id={`data-${item?.id}`}
                          role="tabpanel"
                        >
                          <AgGridDT
                            reportName={allData.name}
                            getWholeReportApi={getWholeReportApi}
                            rowHeight={rowHeight}
                            columnDefs={columns}
                            rowData={allData?.data}
                            defaultColDef={defaultColDef}
                            onGridReady={onGridReady}
                            overlayLoadingTemplate={
                              '<span class="ag-overlay-loading-center">Please wait while your rows are loading</span>'
                            }
                            suppressMenuHide={false}
                            gridApi={gridApi}
                            gridColumnApi={gridColumnApi}
                            customPaganition={false}
                            loading={loading}
                            paginationPageSize={paginationSize}
                            suppressPaginationPanel={true}
                            paginationPageComponent={
                              <Pagination
                                totalPages={Math.ceil(
                                  (reportsDataSelected?.pagination
                                    ?.totalCount ?? 0) / paginationSize
                                )}
                                currentPage={+reportsDataSelected?.pagination?.currentPage ?? +currentPage}
                                onPageChange={handlePageChange}
                                size="lg"
                                variant="primary"
                                showFirstLast={true}
                                showPrevNext={true}
                              />
                            }
                          />
                        </div>
                      )}
                    </>
                  ))
                : ""}
            </div>
          </Card.Body>
        </Card>
      </Col>

      {/* Email Popup */}

      {emailPopup && (
        <Model
          header={t("Confirm")}
          show={emailPopup}
          onHide={() => setEmailPopup(false)}
          updateButton={t("Send")}
          size={"md"}
          className={"mt-5"}
          onUpdate={GetReportsOnEmail}
          disabled={!email}
        >
          <h5 className="mb-3 " style={{ letterSpacing: "1.1px" }}>
            {t("asking_To_Export")}
          </h5>

          <FormControl
            placeholder={t("Enter_Email")}
            value={email}
            isInvalid={!validateEmail(email) && email.trim() !== ""}
            onChange={(e) => setEmail(e.target.value)}
          />
          {!validateEmail(email) && email.trim() !== "" && (
            <p className="text-danger">Email is not valid</p>
          )}
        </Model>
      )}

      {loadingEmail && (
        <Model
          header={t("reports:Confirm")}
          show={loadingEmail}
          onHide={() => setLoadingEmail(false)}
          size={"md"}
          footer={false}
          className={"mt-5"}
        >
          <h5 className="mb-3 " style={{ letterSpacing: "1.1px" }}>
            {t("reports:confirm")}
          </h5>
        </Model>
      )}
    </Row>
  );
};

export default TableTaps;
