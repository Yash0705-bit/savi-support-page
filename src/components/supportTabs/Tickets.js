// src/components/SupportTabs/Tickets.js
import React, { useEffect, useState } from "react";

const Tickets = () => {
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    const t = JSON.parse(localStorage.getItem("savi_tickets") || "[]");
    setTickets(t.reverse());
  }, []);

  return (
    <div className="tickets-wrapper">
      <h2 className="section-title">My Tickets</h2>
      {tickets.length === 0 ? (
        <p>No tickets found. Submit a report to create a ticket.</p>
      ) : (
        <table className="issues-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Role</th>
              <th>Section</th>
              <th>Issue Type</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.id}>
                <td>{t.id}</td>
                <td>{t.name}</td>
                <td>{t.role}</td>
                <td>{t.section}</td>
                <td>{t.issueType}</td>
                <td>{t.status}</td>
                <td>{t.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Tickets;
