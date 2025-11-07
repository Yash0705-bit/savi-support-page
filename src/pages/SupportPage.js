// src/pages/SupportPage.js
import React, { useState } from "react";
import HeaderSupport from "../components/HeaderSupport";
import FooterSupport from "../components/FooterSupport";
import ReportIssue from "../components/supportTabs/ReportIssue";
import Tickets from "../components/supportTabs/Tickets";
import FAQ from "../components/supportTabs/FAQ";
import "./support.css";

const SupportPage = () => {
  const [active, setActive] = useState("report");

  return (
    <div className="support-page">
      <HeaderSupport />
      <main className="support-main">
        <div className="card">
          <div className="card-tabs">
            <button
              className={`pill ${active === "report" ? "pill-active" : ""}`}
              onClick={() => setActive("report")}
            >
              Report Issue
            </button>
            <button
              className={`pill ${active === "tickets" ? "pill-active" : ""}`}
              onClick={() => setActive("tickets")}
            >
              My Tickets
            </button>
            <button
              className={`pill ${active === "faq" ? "pill-active" : ""}`}
              onClick={() => setActive("faq")}
            >
              FAQs
            </button>
          </div>

          <div className="card-body">
            {active === "report" && <ReportIssue />}
            {active === "tickets" && <Tickets />}
            {active === "faq" && <FAQ />}
          </div>
        </div>
      </main>
      <FooterSupport />
    </div>
  );
};

export default SupportPage;
