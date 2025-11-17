import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
ChartJS.register(ArcElement, Tooltip, Legend);

const GaugeMeter = ({
  title = "Gauge",
  value = 0,
  min = 0,
  max = 3,
  width = 200,
  showLabels = true,
}) => {
  const normalizedValue = Math.max(min, Math.min(max, value));

  const data = {
    labels: ["Safe", "Warning", "Danger"],
    datasets: [
      {
        data: [1, 1, 1],
        backgroundColor: ["#22C55E", "#EAB308", "#EF4444"],
        borderWidth: 0,
        needleValue: normalizedValue,
        circumference: 180,
        rotation: 270,
      },
    ],
  };

  const options = {
    circumference: 180,
    rotation: 270,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        enabled: false,
      },
    },
  };

  // Custom plugin for drawing the needle
  const needlePlugin = {
    id: "needlePlugin",
    afterDatasetsDraw(chart) {
      const { ctx, data } = chart;

      ctx.save();

      const needleValue = data.datasets[0].needleValue;
      const xCenter = chart.getDatasetMeta(0).data[0].x;
      const yCenter = chart.getDatasetMeta(0).data[0].y;
      const outerRadius = chart.getDatasetMeta(0).data[0].outerRadius;

      // Calculate needle angle based on value
      const valueRatio = (needleValue - min) / (max - min);
      const angle = Math.PI + valueRatio * Math.PI; // 180 degrees range

      // Calculate needle end position
      const needleLength = outerRadius - 10;
      const needleX = xCenter + Math.cos(angle) * needleLength;
      const needleY = yCenter + Math.sin(angle) * needleLength;

      // Draw needle
      ctx.beginPath();
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.moveTo(xCenter, yCenter);
      ctx.lineTo(needleX, needleY);
      ctx.stroke();

      // Draw center circle
      ctx.beginPath();
      ctx.fillStyle = "#000000";
      ctx.arc(xCenter, yCenter, 5, 0, 2 * Math.PI);
      ctx.fill();

      ctx.restore();
    },
  };

  // Custom plugin for displaying the value text
  const textPlugin = {
    id: "textPlugin",
    afterDatasetsDraw(chart) {
      const { ctx } = chart;

      const xCenter = chart.getDatasetMeta(0).data[0].x;
      const yCenter = chart.getDatasetMeta(0).data[0].y;

      ctx.save();
      ctx.fillStyle = "#000000";
      ctx.font = "bold 18px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(normalizedValue.toFixed(2), xCenter, yCenter - 15);
      ctx.restore();
    },
  };

  // Custom plugin for min/max labels
  const labelsPlugin = {
    id: "labelsPlugin",
    afterDatasetsDraw(chart) {
      if (!showLabels) return;

      const { ctx } = chart;

      const xCenter = chart.getDatasetMeta(0).data[0].x;
      const yCenter = chart.getDatasetMeta(0).data[0].y;
      const outerRadius = chart.getDatasetMeta(0).data[0].outerRadius;

      ctx.save();
      ctx.fillStyle = "#000000";
      ctx.font = "bold 14px Arial";
      ctx.textAlign = "center";

      // Left label (min)
      const leftX = xCenter - outerRadius + 20;
      const leftY = yCenter + 25;
      ctx.fillText(min.toString(), leftX, leftY);

      // Right label (max)
      const rightX = xCenter + outerRadius - 20;
      const rightY = yCenter + 25;
      ctx.fillText(max.toString(), rightX, rightY);

      ctx.restore();
    },
  };

  return (
    <div
      style={{
        width: `${width}px`,
        height: `${width * 0.6}px`,
        position: "relative",
      }}
    >
      <Doughnut
        data={data}
        options={options}
        plugins={[needlePlugin, textPlugin, labelsPlugin]}
      />
    </div>
  );
};

export default GaugeMeter;
