import { useEffect, useState } from "react";
import { useTranslation } from "next-i18next";
import { Modal } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

export default function ShowCam({
  show,
  setShow,
  deviceId,
  setDeviceId,
  vehicleId,
  setVehicleId,
  deviceTypeId,
  cameraOtp,
}) {
  const {
    config: { darkMode },
  } = useSelector((state) => state);
  const { t } = useTranslation("common");

  const Dark = darkMode ? "bg-dark" : "";
  const [loading, setLoading] = useState(false);
  const [cameraLink, setCameraLink] = useState("");
  const [hasCamera, setHasCamera] = useState(false);
  const handleClose = () => {
    setShow(false);
    setDeviceId("");
    setVehicleId("");
  };

  useEffect(() => {
    if (!show) return;

    let isMounted = true;

    const handleShowCam = async () => {
      try {
        setLoading(true);
        setHasCamera(true);
        const serialNumber = deviceTypeId == "22" ? `0${deviceId}` : deviceId;
        const camera = new URL(
          `${process.env.NEXT_PUBLIC_API_URL}/camera/live`
        );
        camera.searchParams.append("serialNumber", `${serialNumber}`);
        camera.searchParams.append("vehicleId", vehicleId);
        camera.searchParams.append("otp", cameraOtp);
        setCameraLink(camera);
      } catch (error) {
        if (isMounted) toast.error(t("error_show_camera_key"));
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    handleShowCam();
    return () => {
      isMounted = false;
    };
  }, [show, deviceId, vehicleId, deviceTypeId, t]);

  return (
    <Modal
      show={show}
      onHide={handleClose}
      size={hasCamera ? "xl" : "lg"}
      aria-labelledby="contained-modal-title-vcenter"
      centered
    >
      <Modal.Header closeButton className={Dark}>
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
          {loading ? (
            <FontAwesomeIcon className="fa-spin" icon={faSpinner} size="sm" />
          ) : hasCamera ? (
            deviceTypeId == "22" ? (
              <iframe
                src={cameraLink}
                id="CamIframe"
                style={{
                  border: "none",
                  height: "800px",
                  width: "100%",
                }}
                scrolling="no"
                allowFullScreen
              />
            ) : (
              <iframe
                src={cameraLink}
                id="CamIframe"
                style={{
                  border: "none",
                  height: "800px",
                  width: "100%",
                }}
                scrolling="no"
                allowFullScreen
              />
            )
          ) : (
            <p>{t("no_camera_available_key")}</p>
          )}
        </div>
      </Modal.Body>
    </Modal>
  );
}
