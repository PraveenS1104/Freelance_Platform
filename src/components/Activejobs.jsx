
import React, { useEffect, useRef, useState } from "react";
import supabase from "../supabaseClient";

const NearbyWorkers = () => {
  const [workers, setWorkers] = useState([]);
  const [selectedWorker, setSelectedWorker] = useState(null); // For popup
  const scrollRef = useRef(null);
  const animationFrameId = useRef(null);
  const isScrolling = useRef(true);

  // Fetch workers
  useEffect(() => {
    const fetchWorkers = async () => {
      try {
        const { data, error } = await supabase
          .from("workers")
          .select(
            "id, full_name, email, category, zipcode, proof_url, is_verified"
          )
          .order("full_name", { ascending: true });

        if (error) throw error;
        setWorkers(data || []);
      } catch (err) {
        console.error("Error fetching workers:", err);
      }
    };

    fetchWorkers();
  }, []);

  // Auto-scroll horizontally
  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    const scrollSpeed = 1.5;
    const startScrolling = () => {
      if (isScrolling.current) {
        scrollContainer.scrollLeft -= scrollSpeed;
        if (scrollContainer.scrollLeft <= 0) {
          scrollContainer.scrollLeft =
            scrollContainer.scrollWidth - scrollContainer.clientWidth;
        }
      }
      animationFrameId.current = requestAnimationFrame(startScrolling);
    };

    setTimeout(() => {
      if (scrollContainer) {
        scrollContainer.scrollLeft =
          scrollContainer.scrollWidth - scrollContainer.clientWidth;
        animationFrameId.current = requestAnimationFrame(startScrolling);
      }
    }, 100);

    const handleMouseEnter = () => (isScrolling.current = false);
    const handleMouseLeave = () => (isScrolling.current = true);

    scrollContainer.addEventListener("mouseenter", handleMouseEnter);
    scrollContainer.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      if (animationFrameId.current)
        cancelAnimationFrame(animationFrameId.current);
      scrollContainer.removeEventListener("mouseenter", handleMouseEnter);
      scrollContainer.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <div className="nearby-workers-wrapper">
      <div className="section-header">
        <h2>Nearby Skilled Workers</h2>
      </div>
      <div className="scroll-container-wrapper">
        <div className="scroll-container" ref={scrollRef}>
          {workers.map((worker) => (
            <div key={worker.id} className="worker-card">
              
              <h4>{worker.full_name}</h4>
              <p className="worker-skill">{worker.category}</p>
              <div className="worker-details">
                <span className="location">{worker.zipcode}</span>
              </div>
              <button
                className="contact-button"
                onClick={() => setSelectedWorker(worker)}
              >
                Contact
              </button>
            </div>
          ))}
        </div>
      </div>
      {/* Popup Modal */}
      {selectedWorker && (
        <div className="modal-overlay" onClick={() => setSelectedWorker(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Contact Worker</h3>
            <p>
              <strong>{selectedWorker.full_name}</strong>
            </p>
            <p>
              Email:{" "}
              <a href={`mailto:${selectedWorker.email}`}>
                {selectedWorker.email}
              </a>
            </p>
            <button
              className="close-button"
              onClick={() => setSelectedWorker(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
      <style jsx>{`
        .nearby-workers-wrapper {
          padding: 60px 0;
          font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI",
            Roboto, sans-serif;
          position: relative;
          overflow: hidden;
          background: linear-gradient(to bottom, #f8fafc, #ffffff);
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          padding-left:9%;
          padding-right:9%;
        }

        .section-header {
          text-align: center;
          margin-bottom: 48px;
          width: 100%;
          display: flex;
          justify-content: center;
          padding: 0 24px;
        }

        .section-header h2 {
          text-align: center;
          font-size: 2.25rem; /* 36px */
          font-weight: 700;
          color: #111827; /* Dark gray */
          margin-bottom: 48px;
          width: 100%;
        }

        .scroll-container-wrapper {
          width: 100%;
          overflow: hidden;
          position: relative;
        }

        .scroll-container {
          display: flex;
          overflow-x: auto;
          gap: 24px;
          scroll-behavior: smooth;
          padding: 16px 24px 32px 24px;
          -ms-overflow-style: none;
          scrollbar-width: none;
          width: 100%;
        }

        .scroll-container::-webkit-scrollbar {
          display: none;
        }

        .worker-card {
          min-width: 220px;
          background: white;
          border-radius: 16px;
          padding: 20px;
          box-shadow: 0 4px 20px rgba(79, 70, 229, 0.08);
          text-align: center;
          flex-shrink: 0;
          transition: all 0.3s ease;
          border: 1px solid #e5e7eb;
          position: relative;
        }

        .worker-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 12px 30px rgba(79, 70, 229, 0.15);
          border-color: #c7d2fe;
        }

        .worker-image-container {
          position: relative;
          margin-bottom: 16px;
        }

        .worker-card img {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          object-fit: cover;
          border: 3px solid #e0e7ff;
          transition: border-color 0.3s ease;
        }

        .worker-card:hover img {
          border-color: #4f46e5;
        }

        .rating-badge {
          position: absolute;
          bottom: -4px;
          right: 20px;
          background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
          color: white;
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 2px;
          box-shadow: 0 2px 8px rgba(79, 70, 229, 0.3);
        }

        .star {
          font-size: 10px;
          margin-right: 2px;
        }

        .worker-card h4 {
          margin: 0 0 8px 0;
          font-size: 18px;
          font-weight: 700;
          color: #1f2937;
        }

        .worker-skill {
          margin: 0 0 12px 0;
          font-size: 14px;
          color: #4f46e5;
          font-weight: 600;
          background: #eef2ff;
          padding: 4px 12px;
          border-radius: 20px;
          display: inline-block;
        }

        .worker-details {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          font-size: 12px;
        }

        .location {
          display: flex;
          align-items: center;
          gap: 4px;
          color: #6b7280;
        }

        .jobs-count {
          color: #9ca3af;
          font-weight: 500;
        }

        .contact-button {
          width: 100%;
          padding: 12px 16px;
          background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 2px 8px rgba(79, 70, 229, 0.25);
        }

        .contact-button:hover {
          background: linear-gradient(135deg, #4338ca 0%, #4f46e5 100%);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(79, 70, 229, 0.35);
        }

        @media (max-width: 768px) {
          .nearby-workers-wrapper {
            padding: 40px 0;
          }

          .section-header {
            padding: 0 16px;
          }

          .section-header h2 {
            font-size: 2rem;
          }

          .worker-card {
            min-width: 200px;
            padding: 16px;
          }

          .scroll-container {
            padding: 16px 16px 32px 16px;
            gap: 16px;
          }
        }

        @media (max-width: 480px) {
          .section-header h2 {
            font-size: 1.75rem;
          }

          .worker-card {
            min-width: 180px;
          }

          .worker-card img {
            width: 70px;
            height: 70px;
          }

          .scroll-container {
            padding: 16px 12px 32px 12px;
            gap: 12px;
          }
        }
        .scroll-container {
          display: flex;
          overflow-x: auto;
          gap: 24px;
          padding: 16px;
        }
        .worker-card {
          min-width: 320px;
          background: white;
          border-radius: 16px;
          padding: 20px;
          text-align: center;
          border: 1px solid #e5e7eb;
        }
        .worker-card img {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          margin-bottom: 16px;
        }
        .contact-button {
          background: #4f46e5;
          color: #fff;
          padding: 10px;
          border-radius: 8px;
          cursor: pointer;
        }
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }
        .modal-content {
          background: white;
          padding: 24px;
          border-radius: 12px;
          width: 400px;
          text-align: center;
          position: relative;
        }
        .close-button {
          margin-top: 16px;
          padding: 8px 16px;
          border: none;
          background: #4f46e5;
          color: white;
          border-radius: 8px;
          cursor: pointer;
        }
      `}</style>
      
    </div>
  );
};

export default NearbyWorkers;
