import React from "react";
import "../Styles/home.css";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Services from "../components/Services";
import Reviews from "../components/Reviews"
import FAQ from "../components/Faq";
import Footer from "../components/Footer";
const Home = () => {
  return (
    <div>
      <Navbar />
      <Hero />
     <Services />
     <Reviews/>
     <FAQ/>
     <Footer/>
    </div>
  );
};

export default Home;
