import { useState } from "react";
import { Modal, Button, Form, Spinner } from "react-bootstrap";
import { Formik, Form as FormikForm, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { toast } from "react-toastify";

const validationSchema = Yup.object().shape({
  notes: Yup.string().required().trim().min(10),
  agreeTerms: Yup.boolean()
    .oneOf([true], "You must agree to the terms and conditions")
    .required("You must agree to the terms and conditions"),
});

export default function RequestServiceModal({
  show,
  onHide,
  serviceName,
  serviceId,
  description,
  setAvailableServices,
}) {
  const [submitError, setSubmitError] = useState("");

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    setSubmitError("");

    try {
      await axios.post("/commercialServices/requestServiceDemo", {
        serviceId: serviceId,
        notes: values.notes,
      });
      setAvailableServices((prevServices) => {
        return prevServices.map((service) =>
          service._id === serviceId
            ? { ...service, isRequested: true }
            : service
        );
      });
      toast.success("Service has been requested");
      resetForm();
      onHide();
    } catch (error) {
      console.error("Error submitting service request:", error);
      setSubmitError("Failed to submit request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      style={{ fontFamily: "Inter" }}
      size="lg"
    >
      <Formik
        initialValues={{
          notes: "",
          agreeTerms: false,
        }}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({
          isSubmitting,
          errors,
          touched,
          values,
          setFieldValue,
          isValid,
          dirty,
        }) => (
          <FormikForm>
            <Modal.Header closeButton>
              <Modal.Title as="h5" className="text-muted">
                {serviceName}
              </Modal.Title>
            </Modal.Header>

            <Modal.Body>
              <p className="text-secondary   mb-4">{description}</p>

              <Form.Group className="mb-4">
                <Form.Label className="form-label">Leave a Comment</Form.Label>
                <Field
                  as="textarea"
                  name="notes"
                  className="form-control"
                  placeholder="Enter Your Notes..."
                  rows={4}
                />
                <ErrorMessage
                  name="notes"
                  component="div"
                  className="text-danger small"
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <div className="d-flex align-items-start gap-2">
                  <Field
                    type="checkbox"
                    name="agreeTerms"
                    as={Form.Check}
                    id="agreeTerms"
                    checked={values.agreeTerms}
                    onChange={(e) =>
                      setFieldValue("agreeTerms", e.target.checked)
                    }
                    isInvalid={errors.agreeTerms && touched.agreeTerms}
                    label={
                      <div className="ms-2">
                        <span className="form-label">
                          Agree With All Acknowledge and allow us (Saferoad) to
                          disclose personal information to our third-party
                          contractors and payment processors who perform
                          services for us in connection with the Websites, or to
                          complete or confirm a transaction or series of
                          transactions that you conduct with us. We may also
                          disclose personal information to service providers or
                          suppliers if the disclosure will enable that party to
                          perform business, professional or technical support
                          for us.
                        </span>
                      </div>
                    }
                  />
                </div>
                <ErrorMessage
                  name="agreeTerms"
                  component="div"
                  className="text-danger small"
                />
              </Form.Group>

              {submitError && (
                <div className="alert alert-danger">{submitError}</div>
              )}
            </Modal.Body>

            <Modal.Footer className="d-flex flex-row gap-2  justify-content-center">
              <Button
                variant="outline-secondary rounded-2 "
                onClick={onHide}
                style={{ width: "194px", height: "38px" }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary rounded-2 "
                disabled={!(isValid && dirty) || isSubmitting}
                style={{ width: "194px", height: "38px" }}
              >
                {isSubmitting ? (
                  <>
                    <Spinner
                      as="span"
                      animation="border"
                      size="sm"
                      role="status"
                      aria-hidden="true"
                      className="me-2"
                    />
                    Submitting...
                  </>
                ) : (
                  "Get Now"
                )}
              </Button>
            </Modal.Footer>
          </FormikForm>
        )}
      </Formik>
    </Modal>
  );
}
