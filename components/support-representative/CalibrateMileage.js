import React, { useState } from "react";
import axios from "axios";
import { Col, Form, Modal } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { useTranslation } from "next-i18next";

export default function CalibrateMileage({ show, setShow, selectedVehicles }) {
  const {
    config: { darkMode },
  } = useSelector((state) => state);

  const [loading, setloading] = useState(false);
  const [Mileage, setMileage] = useState("");
  const { t } = useTranslation("common");
  const Dark = darkMode ? "bg-dark" : "";
  const handleClose = () => setShow(false);

  const handleRq = (e) => {
    e.preventDefault();
    setloading(true);
    const updated_data = {
      serialnumber: selectedVehicles.SerialNumber,
      status: "stop",
      devicetype: selectedVehicles?.DeviceTypeID,
      command: "setmileage",
      params: {
        value: Number(Mileage),
      },
    };
    axios
      .post(`vehicles/setMileage`, {
        data: updated_data,
      })
      .then(() => {
        toast.success("Mileage updated Successfully.");
      })
      .catch((er) => {
        toast.error(er.message);
      })
      .finally(() => {
        setloading(false);
        handleClose();
      });
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
      size="md"
      aria-labelledby="contained-modal-title-vcenter"
      centered
    >
      <Modal.Header closeButton className={`${Dark}`}>
        <Modal.Title id="contained-modal-title-vcenter">
          <h3>{t("calibrate_mileage_key")}</h3>
        </Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleRq}>
        <Modal.Body className={`p-3 ${Dark}`}>
          <Form.Group className="form-group">
            <Form.Label className="fs-5" htmlFor="Mileage">
              {t("mileage_key")}
            </Form.Label>
            <Form.Control
              name="Mileage"
              type="text"
              id="Mileage"
              placeholder={t("Set Mileage in KM")}
              value={Mileage}
              onChange={(e) => setMileage(e.target.value)}
              required
              className="py-2 fs-5"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer className={`${Dark}`}>
          <Col sm="6">
            <button
              disabled={loading}
              className="btn btn-primary rounded fs-5 py-2 w-100"
              type="submit"
            >
              {loading ? (
                <FontAwesomeIcon
                  className="mx-2  fa-spin"
                  icon={faSpinner}
                  size="sm"
                />
              ) : (
                t("calibrate_key")
              )}
            </button>
          </Col>
          <Col>
            <button
              className="btn btn-outline-primary rounded fs-5 py-2 w-100"
              onClick={(e) => {
                e.preventDefault();
                handleClose();
              }}
            >
              {t("cancel_key")}
            </button>
          </Col>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
