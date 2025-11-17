import React from "react";
import { Button, Modal } from "react-bootstrap";

const ServiceFormModal = ({ children, show, handleClose, title }) => {
  return (
    <Modal
      show={show}
      onHide={handleClose}
      centered
      className="service-modal "
      style={{ fontFamily: "Inter" }}
    >
      <Modal.Header className=" border-0 pb-1">
        <Modal.Title className="service-modal-header border-b-0">
          {title}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>{children}</Modal.Body>
    </Modal>
  );
};

export default ServiceFormModal;
