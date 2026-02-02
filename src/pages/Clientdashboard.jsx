import React from 'react'
import Clientnavigation from '../components/Clientnavigation'
import Clienthero from '../components/Clienthero';
import AccountOverview from '../components/Accountoverview';
import ActiveJobs from '../components/Activejobs';
import Footer from '../components/Footer';
const Clientdashboard = () => {
  
  return (
    <div>
      <Clientnavigation/>
      <Clienthero/>
      <AccountOverview/>
      <ActiveJobs/>
      <Footer/>
    </div>
  )
}

export default Clientdashboard