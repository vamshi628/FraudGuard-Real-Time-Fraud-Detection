import { useEffect, useState } from "react";
import { Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import { getStats } from "../services/api";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";

ChartJS.register(ArcElement, Tooltip, Legend);

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    setRefreshing(true);
    setError("");

    try {
      const response = await getStats();
      setStats(response.data);
    } catch {
      setError("Unable to load statistics");
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <>
      <Navbar
        onRefresh={fetchStats}
        refreshing={refreshing}
      />

      {error && <p>{error}</p>}

      {stats && (
        <>
          <section className="stats-grid">
            <StatCard
              title="Total Transactions"
              value={stats.total_transactions}
            />

            <StatCard
              title="Fraud Transactions"
              value={stats.fraud_count}
            />

            <StatCard
              title="Legitimate Transactions"
              value={stats.legitimate_count}
            />

            <StatCard
              title="Fraud Percentage"
              value={`${stats.fraud_percentage}%`}
            />
          </section>

          <div className="stat-card" style={{ marginTop: "25px" }}>
            <h2>Transaction Distribution</h2>

            <div style={{ maxWidth: "350px", margin: "25px auto" }}>
              <Doughnut
                data={{
                  labels: ["Fraud", "Legitimate"],
                  datasets: [
                    {
                      data: [
                        stats.fraud_count,
                        stats.legitimate_count,
                      ],
                      backgroundColor: ["#ef4444", "#22c55e"],
                      borderWidth: 0,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      labels: { color: "#f8fafc" },
                    },
                  },
                }}
              />
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default Dashboard;