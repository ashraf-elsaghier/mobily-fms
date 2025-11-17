import AddServiceCard from "components/available-services/AddServiceCard";
import ServiceCard from "components/available-services/ServiceCard";
import ServiceFormModal from "components/available-services/ServiceFormModal";
import ServiceForm from "components/available-services/ServiceFormModal/ServiceForm";
import { getSession } from "next-auth/client";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React, { useState } from "react";
import { Button, Container, Row } from "react-bootstrap";
import { GoPlus } from "react-icons/go";
import axios from "axios";
import { toast } from "react-toastify";
import NoServiceAvailable from "components/available-services/NoServiceAvailable";
export default function NewServicesOffersPage({ servicesData }) {
  const [showerviceModal, setShowServiceModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [allServicesState, setAllServicesState] = useState(servicesData);
  const [selectedId, setSelectedId] = useState("");
  const handleCloseModal = () => {
    // setIsEdit(false);
    setShowServiceModal(false);
    setSelectedId("");
    setDeleteModal(false);
  };

  const deleteHandler = async (id) => {
    try {
      const res = await axios.delete(`commercialServices/delete/${selectedId}`);
      if (res.status == 200) {
        setAllServicesState((prevServices) => [
          ...prevServices.filter((service) => service._id !== selectedId),
        ]);
        handleCloseModal();
        toast.success("Service Is Deleted Successfully");
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <section className=" mt-4 mx-4 pb-2">
      <div className="d-flex justify-content-between align-items-center pt-3">
        <h3>Current Offers</h3>
        <Button
          className="d-flex align-items-center px-3 py-2 fs-5 gap-2 rounded-2"
          onClick={() => {
            setIsEdit(false);
            setShowServiceModal(true);
          }}
        >
          <GoPlus /> Add New Offer
        </Button>
      </div>

      <Row className="my-3 px-3">
        {allServicesState.length > 0 ? (
          allServicesState.map((service) => (
            <ServiceCard
              key={service._id}
              {...service}
              isSuperAdmin={true}
              setAllServicesState={setAllServicesState}
              setShowServiceModal={setShowServiceModal}
              setIsEdit={setIsEdit}
              setSelectedId={setSelectedId}
              setDeleteModal={setDeleteModal}
            />
          ))
        ) : (
          <NoServiceAvailable />
        )}
      </Row>

      <ServiceFormModal
        show={showerviceModal}
        handleClose={handleCloseModal}
        title={isEdit ? "Update Offer" : "Add New Offer"}
      >
        <ServiceForm
          handleClose={handleCloseModal}
          setAllServicesState={setAllServicesState}
          isEdit={isEdit}
          allServicesState={allServicesState}
          selectedId={selectedId}
        />
      </ServiceFormModal>
      <ServiceFormModal
        show={deleteModal}
        handleClose={handleCloseModal}
        title={"Delete Offer"}
      >
        <div className="my-3 text-center">
          <img alt="delete icon" src="/delete-icon.svg" />
        </div>
        <p className="fs-5 text-center   mb-4" style={{ color: "#F05252" }}>
          Are You Sure , You want to delete this Service{" "}
        </p>
        <div className="w-100 d-flex justify-content-center align-items-center gap-3 ">
          <Button
            variant="outline-secondary rounded-2"
            onClick={handleCloseModal}
          >
            Cancel
          </Button>
          <Button
            variant="none  text-white rounded-2"
            style={{ background: "#F05252" }}
            type="submit"
            onClick={deleteHandler}
          >
            Delete
          </Button>
        </div>
      </ServiceFormModal>
    </section>
  );
}

export async function getServerSideProps(context) {
  const session = await getSession({ req: context.req });

  if (session?.user?.user?.role.toLowerCase() !== "support") {
    return {
      redirect: {
        destination: "/",
        permanent: false,
      },
    };
  }
  let servicesData = null;

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/commercialServices/all`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session?.user?.new_token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (response.ok) {
      servicesData = await response.json();
    } else {
      throw new Error(`Failed to fetch data: ${response.statusText}`);
    }
  } catch (error) {
    console.error("Error:", error);
  }

  return {
    props: {
      locale: context.locale,
      ...(await serverSideTranslations(context.locale, ["main"])),
      servicesData: servicesData?.commercialServices || [],
    },
  };
}
