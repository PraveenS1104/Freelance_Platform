import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App.jsx";
import ClientSignup from "./components/Clientsignup";
import WorkerSignup from "./components/Workersignup";
import AdminDashboard from "./components/Admindashboard";
import WorkerProfile from "./pages/Workerprofile";
import SetPassword from "./components/Setpassword";
import Clientlogin from "./components/Clientlogin";
import ClientForgotPassword from "./pages/Clientforgetpassword";
import ClientResetPassword from "./pages/Clientresetpassword";
import Login from "./components/Workerlogin.jsx";
import WorkerDashboard from "./pages/Workerdashboard.jsx";
import ClientDashboard from "./pages/Clientdashboard.jsx";
import ClientProfile from "./pages/Clientprofile.jsx";
import Post from "./pages/Post.jsx";
import Manage from "./pages/Manage.jsx";  
import Jobproposal from "./pages/Jobproposal.jsx";
import Application from "./pages/Application.jsx";
import Workerjoblist from "./pages/Workerjoblist.jsx";
import WorkerEmailConfirmed from "./pages/WorkerEmailConfirmed.jsx";
import Workerworks from "./pages/Workerworks.jsx";
const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
  },
  {
    path: "/signup/customer",
    element: <ClientSignup />,
  },
  {
    path: "/signup/worker",
    element: <WorkerSignup />,
  },

  {
    path: "/admin",
    element: <AdminDashboard />,
  },
  {
    path: "/setpassword",
    element: <SetPassword />,
  },
  {
    path: "/clientlogin",
    element: <Clientlogin />,
  },
  {
    path: "/forgetpassword",
    element: <ClientForgotPassword />,
  },
  {
    path: "/resetpassword",
    element: <ClientResetPassword />,
  },
  {
    path: "/workerlogin",
    element: <Login />,
  },
  {
    path: "/workerjoblist",
    element: <Workerjoblist />,
  },
  {
    path: "/clientdashboard",
    element: <ClientDashboard />,
  },
  {
    path: "/workerprofile",
    element: <WorkerProfile />,
  },
  {
    path: "/clientprofile",
    element: <ClientProfile />,
  },
  {
    path: "/postjob",
    element: <Post />,
  },
  {
    path:"/manage",
    element:<Manage/>
  },
  
 
  {
    path:"/applications", 
    element:<Application/>
  },
  {
     path:"/job/:jobId",
    element: <Jobproposal/>,
  },
  {
    path:"/workerdashboard",
    element:<WorkerDashboard/>
  },
  {
    path:"/Workeremailconfirmed",
    element:<WorkerEmailConfirmed/>
  },
  {
    path:"/workermanage",
    element:<Workerworks/>
  }

]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
   
      <RouterProvider router={router} />
  
  </StrictMode>
);



