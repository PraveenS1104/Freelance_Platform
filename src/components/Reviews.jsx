import React, { useState, useEffect, useRef } from "react";
import  "../Styles/reviews.css"
const PastWorkReviews = () => {
  const [reviews] = useState([
    {
      id: 1,
      workerName: "Rajesh Kumar",
      service: "Plumbing Repair",
      rating: 5,
      comment:
        "Fixed my leaking faucet quickly and professionally. Highly recommended!",
      date: "2023-08-15",
    },
    {
      id: 2,
      workerName: "Priya Singh",
      service: "Electrical Work",
      rating: 4,
      comment:
        "Good electrical work at reasonable prices. Clean and tidy work.",
      date: "2023-08-10",
    },
    {
      id: 3,
      workerName: "Amit Patel",
      service: "AC Service",
      rating: 5,
      comment:
        "Best AC service I have ever experienced. Cooled my room much better than before.",
      date: "2023-08-05",
    },
    {
      id: 4,
      workerName: "Sneha Desai",
      service: "Painting Service",
      rating: 5,
      comment:
        "Transformed my living room with excellent painting work. Very careful with furniture.",
      date: "2023-07-28",
    },
    {
      id: 5,
      workerName: "Vikram Joshi",
      service: "Carpentry",
      rating: 4,
      comment:
        "Built custom shelves for my home. Good craftsmanship and finished on time.",
      date: "2023-07-22",
    },
    {
      id: 6,
      workerName: "Neha Gupta",
      service: "Cleaning Service",
      rating: 5,
      comment: "Deep cleaned my entire apartment. It looks brand new now!",
      date: "2023-07-15",
    },
    {
      id: 7,
      workerName: "Rahul Sharma",
      service: "IT Support",
      rating: 4,
      comment:
        "Fixed my laptop issues and set up my home network. Knowledgeable technician.",
      date: "2023-07-10",
    },
    {
      id: 8,
      workerName: "Anjali Mehta",
      service: "Beauty Service",
      rating: 5,
      comment:
        "Excellent haircut and styling at home. Very professional and hygienic.",
      date: "2023-07-05",
    },
  ]);

  const scrollContainerRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);
  const animationFrameId = useRef(null);

  // Clone reviews to create infinite scroll effect
  const duplicatedReviews = [...reviews, ...reviews];

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer || isPaused) return;

    let scrollPosition = 0;
    const scrollSpeed = 0.5; // pixels per frame (adjust for speed)

    const animateScroll = () => {
      if (scrollContainer) {
        scrollPosition += scrollSpeed;

        // Get the total scrollable width of a single set of reviews
        const singleSetWidth = scrollContainer.scrollWidth / 2;

        // If we've scrolled past one full set, reset to beginning
        if (scrollPosition >= singleSetWidth) {
          scrollPosition = 0;
          scrollContainer.scrollLeft = 0;
        } else {
          scrollContainer.scrollLeft = scrollPosition;
        }
      }

      animationFrameId.current = requestAnimationFrame(animateScroll);
    };

    animationFrameId.current = requestAnimationFrame(animateScroll);

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isPaused]);

  const renderStars = (rating) => {
    return (
      <div className="stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <i
            key={star}
            className={`fas fa-star ${star <= rating ? "filled" : ""}`}
          ></i>
        ))}
      </div>
    );
  };

  return (
    <section id="reviews">
      <div className="past-work-reviews">
        <div className="reviews-header">
          <h2>Customer Feedback</h2>
          <p>What our customers say about our services</p>
        </div>

        <div
          className="reviews-container"
          ref={scrollContainerRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {duplicatedReviews.map((review, index) => (
            <div key={`${review.id}-${index}`} className="review-card">
              <div className="review-content">
                <div className="review-meta">
                  <div className="reviewer-info">
                    <h4>{review.workerName}</h4>
                    <span className="service-type">{review.service}</span>
                  </div>
                  {renderStars(review.rating)}
                </div>
                <p className="review-comment">"{review.comment}"</p>
                <span className="review-date">{review.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PastWorkReviews;
