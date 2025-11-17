import React, { useState } from "react";
import { Modal } from "react-bootstrap";
import { useSelector } from "react-redux";
import { useTranslation } from "next-i18next";
import { FaWhatsapp } from "react-icons/fa";
import { Formik, Form, Field, ErrorMessage } from "formik";
import axios from "axios";
import { useSession } from "next-auth/client";

export default function SuspendedAccountModal({ show }) {
  const { t } = useTranslation("main");
  const [showForm, setShowForm] = useState(false);
  const [appealData, setAppealData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const session = useSession();
  const user = session[0]?.user?.user;

  const darkMode = useSelector((state) => state.config.darkMode);
  const Dark = darkMode ? "bg-dark text-white" : "";

  const handleFormSubmit = async (values) => {
    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await axios.post(
        "/dashboard/mainDashboard/addDataToSpreedSheet",
        {
          data: {
            Username: user.username,
            Region: values.region,
            MainCR: values.mainCR,
            PhoneNumber: `966${values.phone}`, // Combine prefix with input
          },
        }
      );
      setAppealData(values);
      setShowForm(false);
    } catch (error) {
      setSubmitError(error.message || "An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  const getWhatsappLink = () => {
    if (!appealData) return "https://wa.me/966920005982";

    const message = `
        ${t("username")}: ${user.username}
        ${t("region")}: ${appealData.region}
        ${t("mainCR")}: ${appealData.mainCR}
        ${t("phone")}: 966${appealData.phone}
            `.trim();

    return `https://wa.me/966920005982?text=${encodeURIComponent(message)}`;
  };

  return (
    <Modal
      show={show}
      onHide={() => {}}
      backdrop="static"
      keyboard={false}
      centered
      className="border-0"
    >
      <Modal.Header className={`${Dark} border-0`}>
        <h5 className="w-100 text-center">{t("accountSuspendedTitle")}</h5>
      </Modal.Header>

      <Modal.Body className={`${Dark} border-0`}>
        {showForm ? (
          <Formik
            initialValues={{
              username: "",
              region: "",
              mainCR: "",
              phone: "",
            }}
            validate={(values) => {
              const errors = {};
              if (!values.region) errors.region = t("required");
              if (!values.mainCR) errors.mainCR = t("required");
              if (!values.phone) {
                errors.phone = t("required");
              }  else if (!/^9665\d{8}$/.test(`966${values.phone.trim()}`)) {
                errors.phone = t("phoneSaudiFormat");
              }
              return errors;
            }}
            onSubmit={handleFormSubmit}
          >
            {({ isSubmitting, errors, touched }) => (
              <Form>
                {submitError && (
                  <div className="alert alert-danger">{submitError}</div>
                )}

                <div className="mb-3">
                  <label htmlFor="region" className="form-label">
                    {t("region")}
                  </label>
                  <Field
                    name="region"
                    as="select"
                    className={`form-select ${Dark} ${
                      errors.region && touched.region ? "is-invalid" : ""
                    }`}
                  >
                    <option value="">{t("selectRegion")}</option>
                    <option value="east">{t("east")}</option>
                    <option value="west">{t("west")}</option>
                    <option value="center">{t("center")}</option>
                  </Field>
                  <ErrorMessage
                    name="region"
                    component="div"
                    className="invalid-feedback"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="mainCR" className="form-label">
                    {t("mainCR")}
                  </label>
                  <Field
                    name="mainCR"
                    type="text"
                    className={`form-control ${Dark} ${
                      errors.mainCR && touched.mainCR ? "is-invalid" : ""
                    }`}
                    placeholder={t("mainCRPlaceholder")}
                  />
                  <ErrorMessage
                    name="mainCR"
                    component="div"
                    className="invalid-feedback"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="phone" className="form-label">
                    {t("phone")}
                  </label>
                  <div className="input-group">
                    <span className="input-group-text">+966</span>
                    <Field
                      name="phone"
                      type="tel"
                      className={`form-control ${Dark} ${
                        errors.phone && touched.phone ? "is-invalid" : ""
                      }`}
                      placeholder={t("phonePlaceholder")}
                    />
                  </div>
                  <ErrorMessage
                    name="phone"
                    component="div"
                    className="invalid-feedback"
                  />
                  <small className="form-text text-muted">
                    {t("phoneFormatHint")}
                  </small>
                </div>

                <div className="d-flex justify-content-between mt-4 gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary w-50 py-1 fs-5"
                    onClick={() => setShowForm(false)}
                    disabled={submitting}
                  >
                    {t("back")}
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary w-50 py-1 fs-5"
                    disabled={submitting}
                  >
                    {submitting ? t("submitting") : t("submit")}
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        ) : (
          <p className="text-center" style={{ fontSize: "1rem" }}>
            {t("accountSuspendedMessage")}
          </p>
        )}
      </Modal.Body>

      <Modal.Footer
        className={`d-flex flex-column gap-3 justify-content-center ${Dark} border-0`}
      >
        {!showForm && (
          <>
            {appealData ? (
              <a
                href={getWhatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="text-success d-flex align-items-center gap-2"
                style={{ fontWeight: "bold", textDecoration: "none" }}
              >
                <FaWhatsapp size={20} />
                {t("contactSupportOnWhatsapp")}
              </a>
            ) : (
              <button
                className="btn btn-primary w-100 py-2"
                onClick={() => setShowForm(true)}
              >
                {t("submitAppeal")}
              </button>
            )}
          </>
        )}
      </Modal.Footer>
    </Modal>
  );
}
