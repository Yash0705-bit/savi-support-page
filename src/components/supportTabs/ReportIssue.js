// src/components/SupportTabs/ReportIssue.js
import React, { useState } from "react";

const initialForm = {
  userName: "",
  role: "",
  section: "",
  issueType: "",
  description: ""
};

const ReportIssue = () => {
  const [form, setForm] = useState(initialForm);
  const [fileName, setFileName] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { id, value } = e.target;
    setForm((s) => ({ ...s, [id]: value }));
  };

  const handleFile = (e) => {
    const f = e.target.files[0];
    setFileName(f ? f.name : "");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.userName || !form.role || !form.section || !form.issueType || !form.description) {
      setMessage("Please fill all required fields.");
      return;
    }

    const tickets = JSON.parse(localStorage.getItem("savi_tickets") || "[]");
    const id = Date.now();
    tickets.push({
      id,
      name: form.userName,
      role: form.role,
      section: form.section,
      issueType: form.issueType,
      status: "Open",
      date: new Date().toLocaleString(),
      description: form.description,
      screenshot: fileName
    });
    localStorage.setItem("savi_tickets", JSON.stringify(tickets));

    setMessage("Report submitted successfully.");
    setForm(initialForm);
    setFileName("");
    setTimeout(() => setMessage(""), 3500);
  };

  return (
    <div className="report-wrapper">
      <h2 className="section-title">Report an Issue</h2>

      <form className="report-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label htmlFor="userName">Your Name</label>
          <input id="userName" value={form.userName} onChange={handleChange} placeholder="Enter your name" />
        </div>

        <div className="form-row">
          <label htmlFor="role">Your Role</label>
          <select id="role" value={form.role} onChange={handleChange}>
            <option value="">-- Select Role --</option>
            <option>Annotator</option>
            <option>Validator</option>
            <option>Admin</option>
            <option>Reviewer</option>
            <option>Dictionary Validator</option>
          </select>
        </div>

        <div className="form-row">
          <label htmlFor="section">Section / Module</label>
          <select id="section" value={form.section} onChange={handleChange}>
            <option value="">-- Select Section --</option>
            <option>Login / Registration</option>
            <option>Annotator Dashboard</option>
            <option>Annotation Choice</option>
            <option>Feedback Page</option>
            <option>Segment Validation Tab</option>
            <option>Reviewer Dashboard</option>
            <option>Admin Dashboard</option>
            <option>Report Generation</option>
            <option>Notifications</option>
            <option>Other</option>
          </select>
        </div>

        <div className="form-row">
          <label htmlFor="issueType">Type of Issue</label>
          <select id="issueType" value={form.issueType} onChange={handleChange}>
            <option value="">-- Select Issue Type --</option>
            <option>UI Bug</option>
            <option>Performance / Lag</option>
            <option>Data Not Loading</option>
            <option>Validation / Feedback Error</option>
            <option>Assignment Problem</option>
            <option>Report or Analytics Error</option>
            <option>Navigation / Routing Issue</option>
            <option>Other</option>
          </select>
        </div>

        <div className="form-row full">
          <label htmlFor="description">Description</label>
          <textarea id="description" value={form.description} onChange={handleChange} placeholder="Describe your issue..." />
        </div>

        <div className="form-row full">
          <label htmlFor="screenshot">Screenshot (optional)</label>
          <input id="screenshot" type="file" accept="image/*" onChange={handleFile} />
          {fileName && <div className="file-name">Selected file: {fileName}</div>}
        </div>

        <div className="form-actions">
          <button type="submit" className="submit-pill">Submit Report</button>
          {message && <div className="form-msg">{message}</div>}
        </div>
      </form>
    </div>
  );
};

export default ReportIssue;
