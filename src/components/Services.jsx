// Services.jsx
import { useState } from "react";
import "../Styles/services.css";

const Services = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");

  const services = [
    {
      id: 1,
      title: "Plumbing Services",
      description:
        "Our certified plumbers provide comprehensive solutions for all your plumbing needs. From leak repairs and pipe installations to bathroom fittings and drainage solutions, we ensure quality workmanship with a focus on durability and efficiency. All our plumbers are background-verified and trained in the latest techniques.",
      icon: "fa-wrench",
      category: "home",
    },
    {
      id: 2,
      title: "Electrical Work",
      description:
        "Professional electricians offering safe and reliable electrical services. We handle everything from wiring installations, switchboard upgrades, and lighting solutions to electrical repairs and safety inspections. All work complies with national electrical standards and comes with a service guarantee for your peace of mind.",
      icon: "fa-bolt",
      category: "home",
    },
    {
      id: 3,
      title: "Painting Services",
      description:
        "Transform your spaces with our expert painting services. We provide interior and exterior painting using high-quality, eco-friendly paints. Our services include surface preparation, priming, painting, and clean-up. Whether it's your home, office, or commercial space, we deliver flawless finishes that last.",
      icon: "fa-paint-roller",
      category: "home",
    },
    {
      id: 4,
      title: "AC Repair & Service",
      description:
        "Comprehensive AC maintenance and repair services to keep your cooling systems running efficiently. Our technicians are trained to handle all brands of air conditioners, providing routine servicing, gas refilling, part replacements, and troubleshooting. We also offer installation services for new AC units with expert guidance.",
      icon: "fa-fan",
      category: "home",
    },
    {
      id: 5,
      title: "Carpentry Services",
      description:
        "Skilled carpenters offering custom woodworking solutions for your home or office. From furniture making and repairs to installation of cabinets, shelves, and doors, we work with precision and attention to detail. We use quality materials and provide solutions that blend functionality with aesthetic appeal.",
      icon: "fa-hammer",
      category: "home",
    },
    {
      id: 6,
      title: "Deep Cleaning Services",
      description:
        "Professional cleaning services that transform your spaces. We offer deep cleaning for homes, offices, and commercial spaces using eco-friendly products and advanced equipment. Our services include kitchen and bathroom sanitization, floor cleaning, carpet shampooing, and post-renovation cleanup, ensuring a healthy environment.",
      icon: "fa-broom",
      category: "home",
    },
    {
      id: 7,
      title: "IT Support & Solutions",
      description:
        "Comprehensive IT services for homes and businesses. Our certified technicians provide computer repair, network setup, software installation, data recovery, and cybersecurity solutions. We offer both on-site and remote support with quick response times to keep your technology running smoothly.",
      icon: "fa-laptop",
      category: "tech",
    },
    {
      id: 8,
      title: "App & Web Development",
      description:
        "Custom software development services to bring your digital ideas to life. Our skilled developers create responsive websites, mobile applications, and web platforms tailored to your specific needs. We follow industry best practices and focus on creating user-friendly, scalable solutions with ongoing support.",
      icon: "fa-mobile",
      category: "tech",
    },
    {
      id: 9,
      title: "Content Writing",
      description:
        "Professional content creation services for your digital presence. Our writers specialize in creating engaging website content, blog articles, product descriptions, and marketing copy that resonates with your audience. We focus on SEO-friendly, original content that drives engagement and conversions.",
      icon: "fa-pen",
      category: "creative",
    },
    {
      id: 10,
      title: "Graphic Design",
      description:
        "Creative design solutions for your branding and marketing needs. Our designers create logos, brochures, business cards, social media graphics, and marketing materials that reflect your brand identity. We combine creativity with strategy to deliver visually compelling designs that communicate your message effectively.",
      icon: "fa-palette",
      category: "creative",
    },
    {
      id: 11,
      title: "Mechanic Services",
      description:
        "Convenient automotive repair services at your doorstep. Our certified mechanics provide car and bike servicing, engine repairs, brake servicing, oil changes, and general maintenance. We use quality parts and tools to ensure your vehicle receives professional care without you having to visit a garage.",
      icon: "fa-tools",
      category: "automotive",
    },
    {
      id: 12,
      title: "Beauty & Wellness",
      description:
        "Professional beauty services in the comfort of your home. Our trained beauticians offer haircuts, styling, facials, manicures, pedicures, and makeup services. We use premium products and follow hygiene best practices to give you a salon-like experience at home with flexible scheduling.",
      icon: "fa-spa",
      category: "personal",
    },
  ];

  const categories = [
    { id: "all", name: "All Services" },
    { id: "home", name: "Home Services" },
    { id: "tech", name: "IT & Tech" },
    { id: "creative", name: "Creative" },
    { id: "automotive", name: "Automotive" },
    { id: "personal", name: "Personal Care" },
  ];

  const filteredServices =
    selectedCategory === "all"
      ? services
      : services.filter((service) => service.category === selectedCategory);

  return (
    <section id="services">
      <div className="services-container">
        <div className="services-header">
          <h2>Our Services</h2>
          <p>Discover skilled professionals for all your needs</p>
        </div>

        <div className="category-filter">
          {categories.map((category) => (
            <button
              key={category.id}
              className={selectedCategory === category.id ? "active" : ""}
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="services-grid">
          {filteredServices.map((service) => (
            <div key={service.id} className="service-card">
              <div className="service-icon">
                <i className={`fas ${service.icon}`}></i>
              </div>
              <div className="service-content">
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
