import { useEffect, useState } from "react";
import { useTranslation } from "next-i18next";

// Bootstrap
import { Modal } from "react-bootstrap";

// Icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import moment from "moment";

export default function ShowCam({
  show,
  setShow,
  dateRange,
  deviceId,
  setDeviceId,
  vehicleId,
  setVehicleId,
  deviceTypeId,
  cameraOtp,
}) {
  const [startingDate, endingDate] = dateRange;
  const {
    config: { darkMode },
  } = useSelector((state) => state);
  const { t } = useTranslation("common");
  const Dark = darkMode ? "bg-dark" : "";
  const [loading, setLoading] = useState(true);
  const [cameraLink, setCameraLink] = useState("");
  const [hasCamera, setHasCamera] = useState(false);
  const formatUtcIso = (dateValue) =>
    moment(dateValue, "YYYYMMDDHHmmss").toISOString();
  const handleClose = () => {
    setShow(false);
    setDeviceId("");
    setVehicleId("");
  };
  useEffect(() => {
    const handleShowCam = async () => {
      try {
        setLoading(true);
        setHasCamera(true);
        const serialNumber = deviceTypeId == "22" ? `0${deviceId}` : deviceId;
        const camera = new URL(
          `${process.env.NEXT_PUBLIC_API_URL}/camera/history`
        );
        camera.searchParams.append("serialNumber", `${serialNumber}`);
        camera.searchParams.append("vehicleId", vehicleId);
        camera.searchParams.append("startDate", formatUtcIso(startingDate));
        camera.searchParams.append("endDate", formatUtcIso(endingDate));
        camera.searchParams.append("otp", cameraOtp);
        setCameraLink(camera);
      } catch (error) {
        toast.error(t("error_show_camera_key"));
      } finally {
        setLoading(false);
      }
    };
    show && handleShowCam();
  }, [show]);

  return (
    hasCamera && (
      <Modal
        show={show}
        onHide={handleClose}
        size={hasCamera ? "xl" : "md"}
        aria-labelledby="contained-modal-title-vcenter"
        centered
      >
        <Modal.Header closeButton className={`${Dark}`}>
          <Modal.Title id="contained-modal-title-vcenter">
            <p className="lead">{t("show_cameras_key")}</p>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body
          style={{
            height: hasCamera ? "80vh" : "auto",
            overflow: hasCamera ? "hidden scroll" : "auto",
          }}
        >
          <div className="d-flex justify-content-center">
            {!loading ? (
              hasCamera ? (
                <iframe
                  src={cameraLink}
                  id="CamIframe"
                  style={{
                    border: "0px #ffffff none",
                    height: "800px",
                    width: "100%",
                  }}
                  name="myiFrame"
                  scrolling="no"
                  frameborder="1"
                  marginheight="0px"
                  marginwidth="0px"
                  allowfullscreen=""
                />
              ) : (
                <p className="lead">
                  {t("this_device_have_not_any_cameras_key")}
                </p>
              )
            ) : (
              <FontAwesomeIcon className="fa-spin" icon={faSpinner} size="sm" />
            )}
          </div>
        </Modal.Body>
      </Modal>
    )
  );
}
