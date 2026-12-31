function Navbar({ onRefresh, refreshing }) {
  return (
    <header className="header">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1>Fraud Detection Dashboard</h1>

        <button
          onClick={onRefresh}
          disabled={refreshing}
          style={{
            padding: "10px 18px",
            background: "#0284c7",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          {refreshing ? "Refreshing..." : "Refresh Statistics"}
        </button>
      </div>
    </header>
  );
}

export default Navbar;