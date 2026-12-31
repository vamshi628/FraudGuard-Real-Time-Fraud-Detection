import { useEffect, useState } from "react";
import { getTransactions } from "../services/api";
import TransactionTable from "../components/TransactionTable";

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");

  useEffect(() => {
  setLoading(true);

  getTransactions(filter)
    .then((response) => {
      setTransactions(response.data.transactions);
      setError("");
    })
    .catch(() => {
      setError("Unable to load transactions");
    })
    .finally(() => {
      setLoading(false);
    });
}, [filter]);

  return (
    <div>
      <h1>Transactions</h1>
      <p>Monitor all recorded transactions.</p>
        <div style={{ marginTop: "20px", marginBottom: "20px" }}>
  <label htmlFor="prediction-filter">Filter Transactions: </label>

  <select
    id="prediction-filter"
    value={filter}
    onChange={(e) => setFilter(e.target.value)}
  >
    <option value="">All Transactions</option>
    <option value="Fraud">Fraud Only</option>
    <option value="Legitimate">Legitimate Only</option>
  </select>
</div>

      {loading && <p>Loading transactions...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && (
        <div className="stat-card" style={{ marginTop: "25px" }}>
  <h2>Total Transactions: {transactions.length}</h2>

  <div style={{ overflowX: "auto", marginTop: "20px" }}>
    <TransactionTable transactions={transactions} />
  </div>
</div>
      )}
    </div>
  );
}

export default Transactions;