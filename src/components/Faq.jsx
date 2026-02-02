import React, { useState } from "react";
import "../Styles/faq.css";
const FAQ = () => {
  const [activeIndex, setActiveIndex] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const faqData = [
    {
      question: "How do I book a service?",
      answer:
        "You can book a service through our website or mobile app. Select the service you need, choose a time slot that works for you, and confirm your booking. You'll receive a confirmation email with all the details.",
    },
    {
      question: "What payment methods do you accept?",
      answer:
        "We accept all major credit cards, debit cards, digital wallets like Google Pay and Apple Pay, and bank transfers. All payments are processed securely.",
    },
    {
      question: "Can I reschedule or cancel my appointment?",
      answer:
        "Yes, you can reschedule or cancel your appointment up to 24 hours before the scheduled time without any charges. Later cancellations may incur a fee depending on the service provider's policy.",
    },
    {
      question: "Are your service providers verified?",
      answer:
        "Absolutely! All our service providers undergo a rigorous verification process including background checks, skill assessments, and customer service training before they can join our platform.",
    },
    {
      question: "What if I'm not satisfied with the service?",
      answer:
        "Customer satisfaction is our priority. If you're not happy with the service, please contact us within 24 hours and we'll either send another professional to fix the issue or provide a refund based on our satisfaction guarantee policy.",
    },
    {
      question: "Do you offer emergency services?",
      answer:
        "Yes, we offer emergency services for certain categories like plumbing, electrical issues, and locksmith services. These are available 24/7 at a premium rate.",
    },
    {
      question: "How are the service prices determined?",
      answer:
        "Prices are based on the type of service, complexity, time required, and your location. You'll see a transparent breakdown of costs before confirming your booking.",
    },
    {
      question: "Is there a warranty on the services provided?",
      answer:
        "Yes, most services come with a warranty period ranging from 30 to 90 days depending on the service type. The specific warranty details will be provided after service completion.",
    },
  ];

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const filteredFAQs = faqData.filter(
    (item) =>
      item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <section id="faq">
    <div className="faq-container">
      <div className="faq-header">
        <h2>Frequently Asked Questions</h2>
        <p>Find answers to common questions about our services</p>

        <div className="search-container">
          <input
            type="text"
            placeholder="Search FAQs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <i className="fas fa-search search-icon"></i>
        </div>
      </div>

      <div className="faq-list">
        {filteredFAQs.length > 0 ? (
          filteredFAQs.map((item, index) => (
            <div
              key={index}
              className={`faq-item ${activeIndex === index ? "active" : ""}`}
            >
              <div className="faq-question" onClick={() => toggleFAQ(index)}>
                <h3>{item.question}</h3>
                <span className="faq-toggle">
                  {activeIndex === index ? (
                    <i className="fas fa-minus"></i>
                  ) : (
                    <i className="fas fa-plus"></i>
                  )}
                </span>
              </div>

              <div className="faq-answer">
                <p>{item.answer}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="no-results">
            <i className="fas fa-search fa-2x"></i>
            <p>No FAQs found matching your search</p>
          </div>
        )}
      </div>

      <div className="faq-footer">
        <p>
          Still have questions? <a href="/contact">Contact our support team</a>
        </p>
      </div>

      
    </div>
    </section>
  );
};

export default FAQ;
