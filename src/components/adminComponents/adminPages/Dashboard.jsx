import React, { useState, useEffect } from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { getPendingMaintenanceCount } from '../../../utils/maintenanceUtils';
import '../styles/Dashboard.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend);

const Dashboard = () => {
  const [pendingMaintenance, setPendingMaintenance] = useState(0);

  useEffect(() => {
    const updatePendingCount = () => {
      setPendingMaintenance(getPendingMaintenanceCount());
    };
    
    updatePendingCount();
    
    // Update every 5 seconds to reflect changes
    const interval = setInterval(updatePendingCount, 5000);
    
    return () => clearInterval(interval);
  }, []);
  
  const lineData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Equipment Usage',
      data: [65, 59, 80, 81, 56, 55],
      borderColor: 'rgb(75, 192, 192)',
      tension: 0.4
    }]
  };

  const barData = {
    labels: ['Active', 'Maintenance', 'Inactive', 'Retired'],
    datasets: [{
      label: 'Equipment Status',
      data: [45, 12, 8, 5],
      backgroundColor: ['#28a745', '#ffc107', '#dc3545', '#6c757d']
    }]
  };

  const doughnutData = {
    labels: ['Operational', 'Under Repair', 'Pending'],
    datasets: [{
      data: [70, 20, 10],
      backgroundColor: ['#007bff', '#fd7e14', '#6c757d']
    }]
  };

  return (
    <div className="dashboard">
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <h2>Dashboard Overview</h2>
          </div>
        </div>
        
        <div className="row g-3 mb-4">
          <div className="col-xl-3 col-lg-4 col-md-6 col-sm-6">
            <div className="stat-card">
              <i className="bi bi-box-seam"></i>
              <div>
                <h3>70</h3>
                <p>Total Equipment</p>
              </div>
            </div>
          </div>
          <div className="col-xl-3 col-lg-4 col-md-6 col-sm-6">
            <div className="stat-card">
              <i className="bi bi-building"></i>
              <div>
                <h3>25</h3>
                <p>Active Vendors</p>
              </div>
            </div>
          </div>
          <div className="col-xl-3 col-lg-4 col-md-6 col-sm-6">
            <div className="stat-card">
              <i className="bi bi-wrench"></i>
              <div>
                <h3>{pendingMaintenance}</h3>
                <p>Pending Maintenance</p>
              </div>
            </div>
          </div>
          <div className="col-xl-3 col-lg-4 col-md-6 col-sm-6">
            <div className="stat-card">
              <i className="bi bi-check-circle"></i>
              <div>
                <h3>95%</h3>
                <p>Uptime</p>
              </div>
            </div>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-xl-6 col-lg-12">
            <div className="chart-card">
              <h5>Equipment Usage Trend</h5>
              <Line data={lineData} options={{ responsive: true, maintainAspectRatio: true }} />
            </div>
          </div>
          <div className="col-xl-6 col-lg-12">
            <div className="chart-card">
              <h5>Equipment Status</h5>
              <Bar data={barData} options={{ responsive: true, maintainAspectRatio: true }} />
            </div>
          </div>
          <div className="col-xl-6 col-lg-12">
            <div className="chart-card">
              <h5>Operational Status</h5>
              <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: true }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
