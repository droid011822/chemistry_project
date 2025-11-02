// src/components/TheoryPage.jsx
import React from "react";
import { Link } from "react-router-dom";

export default function TheoryPage() {
  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #111 0%, #222 50%, #111 100%)",
        color: "white",
        fontFamily: "Inter, Arial, sans-serif",
        textAlign: "center",
        padding: "40px",
      }}
    >
      <h1 style={{ color: "#ffd07a", fontSize: "38px", marginBottom: "20px" }}>
        🔬 Theory — Thermoplastic Deformation
      </h1>

      <div
        style={{
          maxWidth: "700px",
          background: "rgba(255, 255, 255, 0.05)",
          borderRadius: "16px",
          padding: "24px 30px",
          boxShadow: "0 6px 20px rgba(0,0,0,0.5)",
          lineHeight: 1.7,
        }}
      >
        <strong>Thermoplastics</strong> are polymers that soften when heated and solidify again
          when cooled. This <em>reversible</em> behavior occurs because weak intermolecular forces
          (like van der Waals forces) allow long polymer chains to slide past one another when
          thermal energy increases.

          <p>
          In our <strong>Thermoplastic Cup Simulation</strong>, the setup demonstrates how a
          <strong> plastic cup</strong> responds to gradual heating from a
          <strong> Bunsen flame</strong>. The temperature slider controls heating intensity,
          showing real-time molecular behavior of the material:
        </p>
        <ul style={{ marginLeft: "25px" }}>
          <li>
            🔹 <strong>Low Temperature (0–60°C):</strong> Polymer chains are tightly packed and
            rigid — the cup is solid and opaque.
          </li>
          <li>
            🔸 <strong>Moderate Temperature (60–110°C):</strong> Intermolecular forces weaken; the
            cup starts to soften — <strong>Transition Phase</strong>.
          </li>
          <li>
            🔶 <strong>High Temperature (110–160°C):</strong> Chains move freely; the cup becomes
            flexible and transparent — <strong>Molten State</strong>.
          </li>
          <li>
          🔺 <strong>Very High Temperature (>160°C):</strong> The plastic breaks down —
            <strong> Thermal Decomposition</strong>.
          </li>
        </ul>
        
        <p>
          These reversible thermal properties enable important <strong>polymer processing</strong>{" "}
          techniques:
        </p>

        <ul style={{ marginLeft: "25px" }}>
          <li>🧭 <strong>Injection Molding</strong> — mass production of plastic parts.</li>
          <li>⚙️ <strong>Extrusion</strong> — forming continuous plastic profiles.</li>
          <li>🖨️ <strong>3D Printing (FDM)</strong> — precise layer-by-layer reshaping.</li>
        </ul>
        
        <p>
          Through this simulation, you can visually connect temperature, phase change, and
          molecular motion — revealing how heat energy transforms thermoplastic behavior.
        </p>

        <p>
          This behavior is fundamental to understanding <strong>polymer
          processing</strong> methods like injection molding, extrusion, and 3D
          printing — where precise control of heat allows reshaping without
          altering the chemical composition.
        </p>
      </div>

      <Link
        to="/"
        style={{
          marginTop: "30px",
          background: "#ffd07a",
          color: "#111",
          padding: "12px 28px",
          borderRadius: "10px",
          fontWeight: "600",
          fontSize: "16px",
          textDecoration: "none",
          boxShadow: "0 4px 14px rgba(255,208,122,0.4)",
          transition: "all 0.3s ease",
        }}
      >
        ← Back to Simulation
      </Link>
    </div>
  );
}
