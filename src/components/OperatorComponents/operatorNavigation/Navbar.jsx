import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Dropdown } from "react-bootstrap";
import "../styles/Navbar.css";

const Navbar = ({ toggleTheme, currentTheme, toggleSidebar }) => {
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const notificationsRef = useRef(null);
  const messagesRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
      if (messagesRef.current && !messagesRef.current.contains(event.target)) {
        setShowMessages(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    navigate("/auth");
  };

  const handleProfile = () => {
    navigate('/operator/profile');
  };

  const notifications = [
    { id: 1, text: "Equipment maintenance due", time: "5 min ago" },
    { id: 2, text: "New vendor registered", time: "1 hour ago" },
    { id: 3, text: "Report generated successfully", time: "2 hours ago" },
  ];

  const messages = [
    {
      id: 1,
      from: "John Doe",
      text: "Equipment status update",
      time: "10 min ago",
    },
    { id: 2, from: "Jane Smith", text: "Vendor inquiry", time: "30 min ago" },
  ];

  return (
    <nav className="admin-navbar">
      <div className="navbar-left">
        <button className="menu-toggle" onClick={toggleSidebar}>
          <i className="bi bi-list"></i>
        </button>
      </div>

      <div className="navbar-right">
        <div className="nav-icon-wrapper" ref={notificationsRef}>
          <button
            className="nav-icon"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <i className="bi bi-bell"></i>
            <span className="badge">3</span>
          </button>
          {showNotifications && (
            <div className="dropdown-panel notifications">
              <h6>Notifications</h6>
              {notifications.map((notif) => (
                <div key={notif.id} className="notification-item">
                  <p>{notif.text}</p>
                  <small>{notif.time}</small>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="nav-icon-wrapper" ref={messagesRef}>
          <button
            className="nav-icon"
            onClick={() => setShowMessages(!showMessages)}
          >
            <i className="bi bi-envelope"></i>
            <span className="badge">2</span>
          </button>
          {showMessages && (
            <div className="dropdown-panel messages">
              <h6>Messages</h6>
              {messages.map((msg) => (
                <div key={msg.id} className="message-item">
                  <strong>{msg.from}</strong>
                  <p>{msg.text}</p>
                  <small>{msg.time}</small>
                </div>
              ))}
            </div>
          )}
        </div>

        <Dropdown align="end">
          <Dropdown.Toggle variant="link" className="user-profile">
            <i className="bi bi-person-circle"></i>
          </Dropdown.Toggle>

          <Dropdown.Menu>
            <Dropdown.Header>
              <strong>Operator Name</strong>
              <br />
              <small>Operator ID</small>
            </Dropdown.Header>
            <Dropdown.Divider />
            <Dropdown.Item onClick={handleProfile}>
              <i className="bi bi-person"></i> Profile
            </Dropdown.Item>
            <Dropdown.Item>
              <i className="bi bi-gear"></i> Settings
            </Dropdown.Item>
            <Dropdown.Item onClick={toggleTheme}>
              <i
                className={`bi bi-${currentTheme === "light" ? "moon" : "sun"}`}
              ></i>
              Theme: {currentTheme === "light" ? "Dark" : "Light"}
            </Dropdown.Item>
            <Dropdown.Divider />
            <Dropdown.Item className="text-danger" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right"></i> Logout
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </div>
    </nav>
  );
};

export default Navbar;
