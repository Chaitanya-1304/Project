import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../operatorNavigation/Sidebar";
import Navbar from "../operatorNavigation/Navbar";
// import Dashboard from "./adminPages/Dashboard";
// import Equipment from "./adminPages/Equipment";
// import Vendor from "./adminPages/Vendor";
// import Maintenance from "./adminPages/Maintenance";
// import Reports from "./adminPages/Reports";
// import Calendar from "./adminPages/Calendar";
// import Performance from "./adminPages/Performance";

function OperatorDashboard() {
  const [theme, setTheme] = useState("light");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.matchMedia('(max-width: 1024px)').matches);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1024px)');
    const handleChange = (e) => setIsMobile(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const toggleSidebar = () => {
    if (isMobile) {
      setMobileSidebarOpen(!mobileSidebarOpen);
    } else {
      setSidebarCollapsed(!sidebarCollapsed);
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return (
    <div className={`d-flex min-vh-100 ${theme === 'dark' ? 'bg-dark text-light dark' : 'bg-light text-dark'}`}>
      <Sidebar collapsed={sidebarCollapsed} isMobile={isMobile} mobileOpen={mobileSidebarOpen} theme={theme} />
      <div className="flex-grow-1 d-flex flex-column" style={{ marginLeft: isMobile ? '0' : (sidebarCollapsed ? '80px' : '260px'), transition: 'margin-left 0.3s ease' }}>
        <Navbar
          toggleTheme={toggleTheme}
          currentTheme={theme}
          toggleSidebar={toggleSidebar}
        />
        <main className="flex-grow-1 container-fluid p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default OperatorDashboard;
