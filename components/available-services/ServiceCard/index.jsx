import React, { useState } from "react";
import { Button, Col } from "react-bootstrap";
import { AiFillSetting } from "react-icons/ai";
import RequestServiceModal from "../RequestServiceModal";

export default function ServiceCard(props) {
  const [showModal, setShowModal] = useState(false);
  const {
    serviceName,
    description,
    salePercentage,
    isSuperAdmin,
    _id,
    setShowServiceModal,
    setIsEdit,
    isRequested = false,
    setSelectedId,
    setDeleteModal,
    setAvailableServices,
  } = props;

  return (
    <>
      <Col
        sm="6"
        md="6"
        lg="4"
        xl="3"
        className="mt-3 service-card overflow-hidden p-0 px-2"
      >
        <div
          className=" service-container h-100  w-100 d-flex flex-column justify-content-between align-items-center border p-4   bg-white rounded-3 overflow-hidden  position-relative "
          style={{ fontFamily: "Inter" }}
        >
          <span className="offer-badge  position-absolute text-center d-flex justify-content-center align-items-center">
            {salePercentage}% Offer
          </span>

          <span
            className="text-white bg-primary  d-flex justify-content-center align-items-center rounded-2 d-inline-block  "
            style={{
              width: "48px",
              height: "48px",
            }}
          >
            <AiFillSetting size="28" />
          </span>
          <h5 className=" text-capitalize my-4 text-center px-2">
            {serviceName}{" "}
          </h5>
          <p className="service-desc text-center  mb-4">{description}</p>
          <div className="d-flex justify-content-center gap-3 align-items-center  service-actions-buttons   w-100">
            {isSuperAdmin ? (
              <>
                <Button
                  variant="primary"
                  className="w-100"
                  onClick={() => {
                    setIsEdit(true);
                    setShowServiceModal(true);
                    setSelectedId(_id);
                  }}
                >
                  Edit
                </Button>
                <Button
                  variant="outline-danger"
                  className="w-100"
                  onClick={() => {
                    setDeleteModal(true);
                    setSelectedId(_id);
                  }}
                >
                  Delete
                </Button>
              </>
            ) : isRequested ? (
              <Button variant="outline-secondary" className="w-100" disabled>
                Requested
              </Button>
            ) : (
              <Button
                variant="primary"
                className="w-100"
                onClick={() => setShowModal(true)}
              >
                Explore
              </Button>
            )}
          </div>
        </div>
      </Col>
      <RequestServiceModal
        show={showModal}
        onHide={() => setShowModal(false)}
        serviceName={serviceName}
        serviceId={_id}
        description={description}
        setAvailableServices={setAvailableServices}
      />
    </>
  );
}
