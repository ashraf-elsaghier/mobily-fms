import { Suspense, memo, useState } from "react";
import { Button } from "react-bootstrap";
import CalibrateMileage from "./CalibrateMileage";
import SubmitACommand from "./SubmitCommand";

const PopupActions = ({ selectedVehicles }) => {
  const [showCalibrateMileage, setShowCalibrateMileage] = useState(false);
  const [showSubmitACommand, setShowSubmitACommand] = useState(false);
  return (
    <>
      <div className="w-100 d-flex gap-3 support-representative-btns justify-content-center">
        <Button
          variant="outline-primary"
          onClick={() => setShowCalibrateMileage(true)}
        >
          Calibrate Mileage
        </Button>
        <Button
          variant="outline-primary"
          onClick={() => {
            setShowSubmitACommand(true);
          }}
        >
          Submit A Command
        </Button>
      </div>
      {showCalibrateMileage ? (
        <CalibrateMileage
          selectedVehicles={selectedVehicles}
          show={showCalibrateMileage}
          setShow={setShowCalibrateMileage}
        />
      ) : null}
      {showSubmitACommand ? (
        <SubmitACommand
          show={showSubmitACommand}
          setShow={setShowSubmitACommand}
          selectedVehicles={selectedVehicles}
        />
      ) : null}
    </>
  );
};

export default memo(PopupActions);
