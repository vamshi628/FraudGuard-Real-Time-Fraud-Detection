
import { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { getStats } from "../services/api";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

function Analytics() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getStats()
      .then((response) => setStats(response.data))
      .catch((error) => console.error("Analytics error:", error));
  }, []);

  if (!stats) {
    return <p>Loading analytics...</p>;
  }

  const chartData = {
    labels: ["Fraud", "Legitimate"],
    datasets: [
      {
        label: "Number of Transactions",
        data: [stats.fraud_count, stats.legitimate_count],
        backgroundColor: ["#ef4444", "#22c55e"],
        borderRadius: 8,
      },
    ],
  };

  return (
    <div>
      <h1>Analytics</h1>
      <p>Transaction statistics and performance overview.</p>

      <div className="stat-card" style={{ marginTop: "25px" }}>
        <h2>Transaction Analysis</h2>

        <div style={{ maxWidth: "650px", margin: "25px auto" }}>
          <Bar
            data={chartData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  labels: { color: "#f8fafc" },
                },
              },
              scales: {
                x: {
                  ticks: { color: "#f8fafc" },
                },
                y: {
                  beginAtZero: true,
                  ticks: { color: "#f8fafc" },
                },
              },
            }}
          />
        </div>
      </div>

      <section className="stats-grid" style={{ marginTop: "25px" }}>
        <div className="stat-card">
          <p>Total Transactions</p>
          <h2>{stats.total_transactions}</h2>
        </div>

        <div className="stat-card">
          <p>Fraud Percentage</p>
          <h2>{stats.fraud_percentage}%</h2>
        </div>
      </section>
    </div>
  );
}

export default Analytics;
