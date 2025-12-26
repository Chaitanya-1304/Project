import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./adminNavigation/Sidebar";
import Navbar from "./adminNavigation/Navbar";
// import Dashboard from "./adminPages/Dashboard";
// import Equipment from "./adminPages/Equipment";
// import Vendor from "./adminPages/Vendor";
// import Maintenance from "./adminPages/Maintenance";
// import Reports from "./adminPages/Reports";
// import Calendar from "./adminPages/Calendar";
// import Performance from "./adminPages/Performance";
import './styles/AdminDashboard.css'

function AdminDashboard() {
  const [theme, setTheme] = useState("light");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1024px)');
    const handleChange = (e) => setIsMobile(e.matches);
    setIsMobile(mediaQuery.matches);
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
  // const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth <= 768) {
        setSidebarCollapsed(true);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return (
    <div className={`app ${theme}`}>
      <Sidebar collapsed={sidebarCollapsed} isMobile={isMobile} toggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)} />
      <div className={`main-content ${sidebarCollapsed ? "expanded" : ""}`}>
        <Navbar
          toggleTheme={toggleTheme}
          currentTheme={theme}
          toggleSidebar={toggleSidebar}
        />
        <main className="flex-grow-1">
          <div className="container-fluid p-4">
            <Outlet />
          </div>
        </main>
      </div>
      {isMobile && !sidebarCollapsed && (
        <div className="sidebar-overlay" onClick={() => setSidebarCollapsed(true)} />
      )}
    </div>
  );
}

export default AdminDashboard;
