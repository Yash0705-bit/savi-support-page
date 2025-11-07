// src/components/SupportTabs/FAQ.js
import React from "react";

const faqList = [
  { q: "How do I reset my password?", a: "Click “Forgot Password” on the login page and follow the steps." },
  { q: "My annotation isn’t saving. What should I do?", a: "Ensure your internet connection is stable, then refresh the page." },
  { q: "How can I contact the admin directly?", a: "Use the contact form in the dashboard or email support@savi.org." },
  { q: "How do I report a system bug?", a: "Use this Support Page to describe your issue and upload a screenshot for faster resolution." }
];

const FAQ = () => (
  <div className="faq-wrapper">
    <h2 className="section-title">Frequently Asked Questions</h2>
    {faqList.map((f, i) => (
      <div className="faq" key={i}>
        <p><strong>Q:</strong> {f.q}</p>
        <p><strong>A:</strong> {f.a}</p>
      </div>
    ))}
  </div>
);

export default FAQ;
