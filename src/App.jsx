import { BrowserRouter as Router, Route, Routes } from "react-router-dom";

import {
  Home2, About, Contact, Login, Register, Auth, Service, ForgotPwd 
} from "./components/pages";

import { Navbar, Footer } from "./components/include";
import "./App.css";
import AdminDashboard from "./components/adminComponents/AdminDashboard";
import { 
  Dashboard, Equipment, Vendor, Maintenance, Reports, Calendar, Performance, Alerts, AdminProfile 
} from "./components/adminComponents/adminPages";

import OperatorDashboard from "./components/OperatorComponents/OperatorDashboard";
import {
  OpDashboard, EquipmentStatus, MaintenanceLog, MyTasks, PerformanceMetrics, ActiveAlerts, Downtime, OperatorProfile
} from "./components/OperatorComponents/operatorPages";



function App() {
  return (
    <Router>
      <Routes>
        {/* Landing page routes */}
        <Route path="/" element={<><Navbar /><Home2 /><Footer /></>} />
        <Route path="/about" element={<><Navbar /><About /><Footer /></>} />
        <Route path="/contact" element={<><Navbar /><Contact /><Footer /></>} />
        <Route path="/services" element={<><Navbar /><Service /><Footer /></>} />
        <Route path="/auth" element={<><Navbar /><Auth /></>} />
        <Route path="/login" element={<><Navbar /><Login /></>} />
        <Route path="/forgot" element={<><Navbar /><ForgotPwd /></>} />
        {/* Admin Page routes */}
        <Route path="/admin" element={<AdminDashboard />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="equipment" element={<Equipment />} />
          <Route path="vendor" element={<Vendor />} />
          <Route path="maintenance" element={<Maintenance />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="reports" element={<Reports />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="performance" element={<Performance />} />
          <Route path = "profile" element ={<AdminProfile/>} />
        </Route>
        {/* Operator Page routes */}
        <Route path="/operator" element={<OperatorDashboard />}>
          <Route index element={<OpDashboard />} />
          <Route path="dashboard" element={<OpDashboard />} />
          <Route path="equipstatus" element={<EquipmentStatus />} />
          <Route path="maintenancelog" element={<MaintenanceLog />} />
          <Route path="mytasks" element={<MyTasks />} />
          <Route path="metrics" element={<PerformanceMetrics />} />
          <Route path="alerts" element={<ActiveAlerts />} />
          <Route path="notifications" element={<Downtime />} />
          <Route path="profile" element ={<OperatorProfile/>} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
