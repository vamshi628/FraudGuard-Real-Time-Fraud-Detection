
import { useState } from "react";
import { predictFraud } from "../services/api";

function FraudDetection() {
  const [formData, setFormData] = useState({
    step: "",
    amount: "",
    oldbalanceOrg: "",
    oldbalanceDest: "",
    transaction_type: "PAYMENT",
  });

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    const transactionData = {
      step: Number(formData.step),
      amount: Number(formData.amount),
      oldbalanceOrg: Number(formData.oldbalanceOrg),
      oldbalanceDest: Number(formData.oldbalanceDest),
      amount_to_oldbalance_ratio:
        Number(formData.amount) / (Number(formData.oldbalanceOrg) + 1),
      type_CASH_IN: formData.transaction_type === "CASH_IN" ? 1 : 0,
      type_CASH_OUT: formData.transaction_type === "CASH_OUT" ? 1 : 0,
      type_DEBIT: formData.transaction_type === "DEBIT" ? 1 : 0,
      type_PAYMENT: formData.transaction_type === "PAYMENT" ? 1 : 0,
      type_TRANSFER: formData.transaction_type === "TRANSFER" ? 1 : 0,
    };

    try {
      const response = await predictFraud(transactionData);
      setResult(response.data);
    } catch (err) {
      setError(
        err.response?.data?.error || "Prediction failed. Check backend."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Fraud Detection</h1>
      <p>Enter transaction details to predict potential fraud.</p>

      <form onSubmit={handleSubmit} className="fraud-form">
        <label>Transaction Step</label>
        <input
          type="number"
          name="step"
          value={formData.step}
          onChange={handleChange}
          required
        />

        <label>Transaction Amount</label>
        <input
          type="number"
          name="amount"
          value={formData.amount}
          onChange={handleChange}
          min="0"
          step="any"
          required
        />

        <label>Origin Account Balance</label>
        <input
          type="number"
          name="oldbalanceOrg"
          value={formData.oldbalanceOrg}
          onChange={handleChange}
          min="0"
          step="any"
          required
        />

        <label>Destination Account Balance</label>
        <input
          type="number"
          name="oldbalanceDest"
          value={formData.oldbalanceDest}
          onChange={handleChange}
          min="0"
          step="any"
          required
        />

        <label>Transaction Type</label>
        <select
          name="transaction_type"
          value={formData.transaction_type}
          onChange={handleChange}
        >
          <option value="PAYMENT">Payment</option>
          <option value="TRANSFER">Transfer</option>
          <option value="CASH_OUT">Cash Out</option>
          <option value="CASH_IN">Cash In</option>
          <option value="DEBIT">Debit</option>
        </select>

        <button type="submit" disabled={loading}>
          {loading ? "Checking..." : "Detect Fraud"}
        </button>
      </form>

      {error && <p>{error}</p>}

      {result && (
        <div className="stat-card" style={{ marginTop: "25px" }}>
          <h2>Prediction Result</h2>
          <p>Prediction: {result.prediction}</p>
          <p>
            Fraud Probability:{" "}
            {(result.fraud_probability * 100).toFixed(2)}%
          </p>
          <p>Database: {result.database_status}</p>
        </div>
      )}
    </div>
  );
}

export default FraudDetection;
