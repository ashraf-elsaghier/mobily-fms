import React, { useState, useEffect } from "react";
import { Modal, Button, Spinner } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload, faTimes, faHistory } from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "next-i18next";
import moment from "moment";
import { fetchScheduleHistory, downloadReportFromHistory } from "services/scheduledReports";
import { toast } from "react-toastify";

const ReportHistoryModal = ({ show, onHide, scheduleId, scheduleName }) => {
  const { t } = useTranslation(["scheduledReports", "common"]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState({});

  useEffect(() => {
    if (show && scheduleId) {
      fetchHistory();
    }
  }, [show, scheduleId]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await fetchScheduleHistory(scheduleId);
      setHistory(response.data || []);
    } catch (error) {
      console.error("Error fetching history:", error);
      toast.error(t("Error_Fetching_History"));
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (historyItem) => {
    if (!historyItem.downloadUrl) {
      toast.error(t("No_Download_Available"));
      return;
    }
    window.open(historyItem.downloadUrl, "_blank");
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Completed":
        return (
          <span
            className="badge rounded-pill"
            style={{
              backgroundColor: "#28a745",
              color: "white",
              fontSize: "0.75rem",
              padding: "0.25rem 0.5rem",
            }}
          >
            {t("Completed")}
          </span>
        );
      case "failed":
        return (
          <span
            className="badge rounded-pill"
            style={{
              backgroundColor: "#dc3545",
              color: "white",
              fontSize: "0.75rem",
              padding: "0.25rem 0.5rem",
            }}
          >
            {t("Failed")}
          </span>
        );
      case "running":
        return (
          <span
            className="badge rounded-pill"
            style={{
              backgroundColor: "#ffc107",
              color: "black",
              fontSize: "0.75rem",
              padding: "0.25rem 0.5rem",
            }}
          >
            {t("Running")}
          </span>
        );
      default:
        return (
          <span
            className="badge rounded-pill"
            style={{
              backgroundColor: "#6c757d",
              color: "white",
              fontSize: "0.75rem",
              padding: "0.25rem 0.5rem",
            }}
          >
            {status}
          </span>
        );
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header
        style={{
          borderBottom: "1px solid #e9ecef",
          padding: "1rem 1.5rem",
        }}
      >
        <Modal.Title
          style={{
            fontSize: "1.25rem",
            fontWeight: "600",
            color: "#212529",
            margin: 0,
          }}
        >
          History for '{scheduleName}'
        </Modal.Title>
        <button
          type="button"
          className="btn-close"
          onClick={onHide}
          style={{
            background: "none",
            border: "none",
            fontSize: "1.5rem",
            cursor: "pointer",
            padding: 0,
            marginLeft: "auto",
          }}
        >
          ×
        </button>
      </Modal.Header>

      <Modal.Body style={{ padding: 0 }}>
        {loading ? (
          <div className="text-center py-5">
            <Spinner
              animation="border"
              role="status"
              style={{ color: "#007bff" }}
            >
              <span className="visually-hidden">{t("Loading")}...</span>
            </Spinner>
            <p className="mt-3 mb-0" style={{ color: "#6c757d" }}>
              {t("Loading_History")}...
            </p>
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-5">
            <FontAwesomeIcon
              icon={faHistory}
              size="3x"
              style={{ color: "#6c757d", marginBottom: "1rem" }}
            />
            <p style={{ color: "#6c757d", margin: 0 }}>
              {t("No_History_Found")}
            </p>
          </div>
        ) : (
          <div style={{ maxHeight: "400px", overflowY: "auto" }}>
            {history.map((item, index) => (
              <div
                key={item._id}
                style={{
                  padding: "1rem 1.5rem",
                  borderBottom:
                    index < history.length - 1 ? "1px solid #e9ecef" : "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                {/* Date and Time */}
                <div style={{ flex: "1" }}>
                  <div
                    style={{
                      fontSize: "0.9rem",
                      fontWeight: "500",
                      color: "#212529",
                      marginBottom: "0.25rem",
                    }}
                  >
                    {moment(item.runAt).format("MMM DD, YYYY, hh:mm A")}
                  </div>
                </div>

                {/* Status Badge */}
                <div style={{ margin: "0 1rem" }}>
                  {getStatusBadge(item.status)}
                </div>

                {/* Action/Download */}
                <div>
                  {item.status === "Completed" && item.downloadUrl ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleDownload(item)}
                      disabled={downloading[item._id]}
                      style={{
                        backgroundColor: "#007bff",
                        borderColor: "#007bff",
                        borderRadius: "0.375rem",
                        padding: "0.375rem 0.75rem",
                        fontSize: "0.875rem",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.25rem",
                      }}
                    >
                      {downloading[item._id] ? (
                        <Spinner
                          size="sm"
                          animation="border"
                          style={{ color: "white" }}
                        />
                      ) : (
                        <FontAwesomeIcon
                          icon={faDownload}
                          style={{ fontSize: "0.75rem" }}
                        />
                      )}
                      {t("Download")}
                    </Button>
                  ) : (
                    <span
                      style={{
                        color: "#6c757d",
                        fontSize: "0.875rem",
                        fontStyle: "italic",
                      }}
                    >
                      No file
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal.Body>

      <Modal.Footer
        style={{
          borderTop: "1px solid #e9ecef",
          padding: "1rem 1.5rem",
          justifyContent: "flex-end",
        }}
      >
        <Button
          variant="secondary"
          onClick={onHide}
          style={{
            backgroundColor: "#6c757d",
            borderColor: "#6c757d",
            borderRadius: "0.375rem",
            padding: "0.5rem 1rem",
            fontSize: "0.875rem",
          }}
        >
          {t("Close")}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ReportHistoryModal;
