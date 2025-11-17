import React, { useEffect, useState } from "react";
import { Container } from "react-bootstrap";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { getSession } from "next-auth/client";
import NoReport from "icons/NoReport";
import ReportsContent from "components/history/ReportsContent";
import { useSelector } from "react-redux";
const Reports = ({ dataSideBar }) => {
 
  const [treeData, setTreeData] = useState(VehFullData);
  const VehFullData = useSelector((state) => state.streamData.VehFullData);
  const { darkMode } = useSelector((state) => state.config);
  useEffect(() => {
    setTreeData(VehFullData);
  }, [VehFullData]);

  if (!dataSideBar?.length) {
    return (
      <Container
        className="mt-5 p-0 d-flex  justify-content-center w-50 mt-5"
        style={{ height: "500px" }}
      >
        <div className="text-center mt-5">
          <NoReport
            mainColor={darkMode ? "#41414B" : "#D9D9DE"}
            secondaryColor={darkMode ? "#91939f" : "#91939F"}
            shadowMainColor={darkMode ? "#22273899" : "#d9d9de"}
            shadowSecondaryColor={darkMode ? "#13151f00" : "#fff"}
          />
          <h6 className="fs-5 mb-1">There are no reports assigned to you</h6>
          <p className="fs-6">At this time, there are no reports available.</p>
        </div>
      </Container>
    );
  }
  return (
    <div id="reports">
      <ReportsContent
        dataSideBar={dataSideBar}
        treeData={treeData}
        setTreeData={setTreeData}
      />
      ;
    </div>
  );
};

export async function getServerSideProps(context) {
  const session = await getSession({ req: context.req });
  let reportData = null;
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/dashboard/management/users/reports`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session?.user?.new_token}`,
          "Content-Type": "application/json",
        },
      }
    );
    if (response.ok) {
      reportData = await response.json();
      const groupedReports = {};

      reportData?.reports.forEach((report, index) => {
        const {
          ReportCategory,
          imgGreen,
          imgWhite,
          ReportName,
          ReportApi,
          DateStatus,
        } = report;

        if (!groupedReports[ReportCategory]) {
          groupedReports[ReportCategory] = {
            id: index + 1,
            imgGreen,
            imgWhite,
            title: `${ReportCategory}_reports_key`,
            subTitle: [],
          };
        }

        groupedReports[ReportCategory].subTitle.push({
          id: report.ReportId,
          name: ReportName,
          api: ReportApi,
          dateStatus: DateStatus ? "two" : "one",
          pagination: true,
        });
      });
      const reportsData = Object.values(groupedReports).sort(
        (a, b) => a.id - b.id
      );
      reportData = reportsData;
    } else {
      throw new Error(`Failed to fetch report data: ${response.statusText}`);
    }
  } catch (error) {
    console.error("Error fetching report data:", error);
  }
  if (reportData) {
    reportData.forEach((report) => {
      report.subTitle.sort((a, b) => a.id - b.id);
    });
  }
  return {
    props: {
      dataSideBar: reportData || [],
      locale: context.locale,
      ...(await serverSideTranslations(context.locale, [
        "reports",
        "preventiveMaintenance",
        "Table",
        "main",
        "Tour",
        "common",
      ])),
    },
  };
}
export default Reports;
