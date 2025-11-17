import NoService from "components/icons/NoService";
import React from "react";
import { Container, Row } from "react-bootstrap";

export default function NoServiceAvailable() {
  return (
    <Container className="text-center py-5">
      <Row className="justify-content-center">
        <NoService />
        <h1 className="text-secondary mt-4 mb-3" style={{ fontSize: "2.5rem" }}>
          No Services Right Now
        </h1>
        <p className="text-secondary fs-5">
          There are No Servicers Right Now So please Try again later
        </p>
      </Row>
    </Container>
  );
}
