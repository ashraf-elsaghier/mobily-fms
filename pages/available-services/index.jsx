import NoServiceAvailable from "components/available-services/NoServiceAvailable";
import ServiceCard from "components/available-services/ServiceCard";
import { getSession } from "next-auth/client";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import React, { useState } from "react";
import { Container, Row } from "react-bootstrap";

export default function AvailableServicesPage({ pageData }) {
  const [avaliableServices, setAvailableServices] = useState(pageData);
  return (
    <section className=" mx-4  py-4">
      <Row className="my-3 px-3">
        {avaliableServices.length > 0 ? (
          avaliableServices.map((service) => (
            <ServiceCard
              key={service._id}
              {...service}
              setAvailableServices={setAvailableServices}
            />
          ))
        ) : (
          <NoServiceAvailable />
        )}
      </Row>
    </section>
  );
}

export async function getServerSideProps(context) {
  const session = await getSession({ req: context.req });
  let pageData = null;
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/commercialServices/all`,
      {
        headers: {
          Authorization: `Bearer ${session?.user?.new_token}`,
          "Content-Type": "application/json",
        },
      }
    );
    if (response.ok) {
      pageData = await response.json();
    } else {
      throw new Error(`Failed to fetch data: ${response.statusText}`);
    }
  } catch (error) {
    console.error("Fetch error:", error);
  }

  return {
    props: {
      locale: context.locale,
      ...(await serverSideTranslations(context.locale, ["main"])),
      pageData: Array.isArray(pageData?.commercialServices)
        ? pageData?.commercialServices
        : [],
    },
  };
}
