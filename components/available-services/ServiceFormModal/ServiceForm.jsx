import { useEffect } from "react";
import { Button, Form, Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import { useState } from "react";
import { Formik, Form as FormikForm, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import axios from "axios";

const validationSchema = Yup.object().shape({
  serviceName: Yup.string().required().trim().min(3).max(50),
  salePercentage: Yup.number().integer().min(1).max(100),
  description: Yup.string().required().trim().min(10).max(230),
});
const ServiceForm = ({
  handleClose,
  isEdit,
  allServicesState,
  selectedId,
  setAllServicesState,
}) => {
  const [serviceData, setServiceData] = useState({
    serviceName: "",
    description: "",
    salePercentage: "",
  });

  useEffect(() => {
    if (isEdit && selectedId) {
      const selectedService = allServicesState.find(
        (service) => service._id === selectedId
      );
      if (selectedService) {
        const { serviceName, salePercentage, description } = selectedService;
        setServiceData({ serviceName, salePercentage, description });
      }
    }
  }, [isEdit, selectedId, allServicesState]);

  const [submitError, setSubmitError] = useState("");

  const submitServiceHandler = async (values, { setSubmitting, resetForm }) => {
    setSubmitError("");
    try {
      if (isEdit && selectedId) {
        const res = await axios.put(
          `/commercialServices/update/${selectedId}`,
          values
        );
        if (res?.data?.commercialService) {
          setAllServicesState((prevServices) => {
            return prevServices.map((service) =>
              service._id === selectedId ? res.data.commercialService : service
            );
          });
          resetForm();
          handleClose();
          toast.success("New Service has been Updated Successfully");
        }
      } else {
        const res = await axios.post("/commercialServices/create", values);
        if (res?.data?.commercialService) {
          setAllServicesState((prevServices) => [
            ...prevServices,
            res?.data?.commercialService,
          ]);
          handleClose();
          toast.success("New Service has been Created Successfully");
          resetForm();
        }
      }
    } catch (error) {
      console.error("Error submitting service request:", error);
      setSubmitError("Failed to submit request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Formik
      initialValues={serviceData}
      validationSchema={validationSchema}
      onSubmit={submitServiceHandler}
      enableReinitialize={true}
    >
      {({
        isSubmitting,
        errors,
        touched,
        values,

        isValid,
        dirty,
      }) => (
        <FormikForm>
          <Form.Group className="mb-3">
            <Form.Label className="form-label">Services Name</Form.Label>
            <Field
              type="text"
              name="serviceName"
              className="form-control"
              placeholder="Enter a Service Name..."
            />
            <ErrorMessage
              name="serviceName"
              component="div"
              className="text-danger small"
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="form-label">Sale Percentage</Form.Label>
            <Field
              type="number"
              name="salePercentage"
              className="form-control"
              placeholder="Enter a Sale Percentage..."
            />
            <ErrorMessage
              name="salePercentage"
              component="div"
              className="text-danger small"
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="form-label">Description</Form.Label>
            <Field
              as="textarea"
              name="description"
              className="form-control"
              placeholder="Enter a Description..."
              rows="3"
            />
            <ErrorMessage
              name="description"
              component="div"
              className="text-danger small"
            />
          </Form.Group>

          {submitError && (
            <div className="alert alert-danger">{submitError}</div>
          )}

          <div className="w-100 d-flex justify-content-center align-items-center gap-3 ">
            <Button variant="outline-primary" onClick={handleClose}>
              Cancel
            </Button>
            {/*
             <Button variant="primary" type="submit">
              {isEdit ? "Update" : "Save"}
            </Button> */}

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
              ) : isEdit ? (
                "Update"
              ) : (
                "Save"
              )}
            </Button>
          </div>
        </FormikForm>
      )}
    </Formik>
  );
};

export default ServiceForm;
