import React from 'react';
import { Bar } from 'react-chartjs-2';
import '../styles/Reports.css';

const Reports = () => {
  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Maintenance Cost',
      data: [12000, 19000, 15000, 25000, 22000, 18000],
      backgroundColor: '#007bff'
    }]
  };

  return (
    <div className="reports-page">
      <h2>Reports & Analytics</h2>
      
      <div className="report-cards">
        <div className="report-card">
          <i className="bi bi-file-earmark-pdf"></i>
          <h5>Equipment Report</h5>
          <p>Generate comprehensive equipment report</p>
          <button className="btn btn-primary">Generate</button>
        </div>
        <div className="report-card">
          <i className="bi bi-file-earmark-bar-graph"></i>
          <h5>Maintenance Report</h5>
          <p>View maintenance history and costs</p>
          <button className="btn btn-primary">Generate</button>
        </div>
        <div className="report-card">
          <i className="bi bi-file-earmark-text"></i>
          <h5>Vendor Report</h5>
          <p>Analyze vendor performance</p>
          <button className="btn btn-primary">Generate</button>
        </div>
      </div>

      <div className="chart-section">
        <h4>Maintenance Cost Analysis</h4>
        <div style={{ height: '300px' }}>
          <Bar data={chartData} options={{ responsive: true, maintainAspectRatio: false }} />
        </div>
      </div>
    </div>
  );
};

export default Reports;
