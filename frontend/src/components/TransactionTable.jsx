function TransactionTable({ transactions }) {
  return (
    <table className="transactions-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Amount</th>
          <th>Type</th>
          <th>Fraud Probability</th>
          <th>Prediction</th>
          <th>Created At</th>
        </tr>
      </thead>

      <tbody>
        {transactions.length === 0 ? (
          <tr>
            <td colSpan="6" style={{ textAlign: "center" }}>
              No transactions found
            </td>
          </tr>
        ) : (
          transactions.map((transaction) => (
            <tr key={transaction.id}>
              <td>{transaction.id}</td>

              <td>
                ₹{Number(transaction.amount).toLocaleString("en-IN")}
              </td>

              <td>{transaction.transaction_type}</td>

              <td>
                {(transaction.fraud_probability * 100).toFixed(2)}%
              </td>

              <td>
                <span
                  className={`status-badge ${
                    transaction.prediction === "Fraud"
                      ? "fraud"
                      : "legitimate"
                  }`}
                >
                  {transaction.prediction}
                </span>
              </td>

              <td>
                {new Date(transaction.created_at).toLocaleString("en-IN")}
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}

export default TransactionTable;