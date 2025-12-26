import { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import axios from 'axios';
import equipmentData from '../../../../database.json';
import './MaintenanceScheduler.css';

const API_BASE_URL = 'http://localhost:3000';

const MaintenanceScheduler = () => {
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showCalendarModal, setShowCalendarModal] = useState(false);
  const [showTaskListModal, setShowTaskListModal] = useState(false);
  const [maintenanceTasks, setMaintenanceTasks] = useState([]);
  const [selectedEquipment, setSelectedEquipment] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    fetchTasks();
    // Auto-refresh every 5 seconds to show real-time updates
    const interval = setInterval(fetchTasks, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchTasks = async () => {
    try {
      console.log('Fetching tasks from:', `${API_BASE_URL}/maintenanceTasks`);
      const response = await axios.get(`${API_BASE_URL}/maintenanceTasks`);
      console.log('Tasks fetched:', response.data);
      setMaintenanceTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      if (error.code === 'ERR_NETWORK') {
        console.error('Network error - make sure JSON Server is running on port 5000');
      }
    }
  };

  const handleScheduleTask = async () => {
    if (!selectedEquipment || !taskTitle || !scheduledDate) {
      alert('Please fill in all required fields');
      return;
    }

    // Check if equipment already has active maintenance
    const hasActiveMaintenance = maintenanceTasks.some(task => 
      task.equipmentId === selectedEquipment && 
      (task.status === 'Scheduled' || task.status === 'In Progress')
    );

    if (hasActiveMaintenance) {
      alert('This equipment already has active maintenance scheduled or in progress. Please complete existing maintenance before scheduling new one.');
      return;
    }

    const newTask = {
      equipmentId: selectedEquipment,
      equipmentName: equipmentData.equipment.find(eq => eq.equipmentId === selectedEquipment)?.equipmentDetails.equipmentName,
      title: taskTitle,
      description: taskDescription,
      scheduledDate,
      priority,
      status: 'Scheduled',
      createdAt: new Date().toISOString()
    };

    try {
      console.log('Sending task:', newTask);
      const response = await axios.post(`${API_BASE_URL}/maintenanceTasks`, newTask);
      console.log('Task created:', response.data);
      await fetchTasks();
      setShowScheduleModal(false);
      resetForm();
      alert('Task scheduled successfully!');
    } catch (error) {
      console.error('Error creating task:', error);
      alert('Error scheduling task. Make sure JSON Server is running on port 5000.');
    }
  };

  const resetForm = () => {
    setSelectedEquipment('');
    setTaskTitle('');
    setTaskDescription('');
    setScheduledDate('');
    setPriority('Medium');
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      await axios.patch(`${API_BASE_URL}/maintenanceTasks/${taskId}`, { status: newStatus });
      fetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const getTasksForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    return maintenanceTasks.filter(task => 
      task.scheduledDate === dateStr && 
      task.status !== 'Completed' && 
      task.status !== 'Cancelled'
    );
  };

  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      days.push(date);
    }
    return days;
  };

  return (
    <div className="maintenance-scheduler">
      <h2>Maintenance Management</h2>
      
      <div className="action-cards">
        <div className="action-card" onClick={() => setShowScheduleModal(true)}>
          <i className="bi bi-calendar-plus"></i>
          <h4>Schedule Maintenance</h4>
          <p>Schedule preventive maintenance tasks</p>
        </div>

        <div className="action-card" onClick={() => setShowCalendarModal(true)}>
          <i className="bi bi-calendar3"></i>
          <h4>View Calendar</h4>
          <p>View scheduled maintenance in calendar</p>
        </div>

        <div className="action-card" onClick={() => {
          setShowTaskListModal(true);
          fetchTasks(); // Refresh tasks when opening modal
        }}>
          <i className="bi bi-list-task"></i>
          <h4>Task List</h4>
          <p>View all maintenance tasks</p>
        </div>
      </div>

      {/* Schedule Modal */}
      <Modal show={showScheduleModal} onHide={() => setShowScheduleModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Schedule Preventive Maintenance</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Equipment</Form.Label>
              <Form.Select value={selectedEquipment} onChange={(e) => setSelectedEquipment(e.target.value)}>
                <option value="">Select Equipment</option>
                {equipmentData.equipment.map(eq => (
                  <option key={eq.equipmentId} value={eq.equipmentId}>
                    {eq.equipmentDetails.equipmentName} ({eq.equipmentId})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Task Title</Form.Label>
              <Form.Control 
                type="text" 
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="e.g., Oil Change, Filter Replacement"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3}
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
                placeholder="Detailed maintenance instructions..."
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Scheduled Date</Form.Label>
              <Form.Control 
                type="date" 
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Priority</Form.Label>
              <Form.Select value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowScheduleModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleScheduleTask}>Schedule Task</Button>
        </Modal.Footer>
      </Modal>

      {/* Calendar Modal */}
      <Modal show={showCalendarModal} onHide={() => setShowCalendarModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>Maintenance Calendar</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="calendar-header">
            <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}>
              <i className="bi bi-chevron-left"></i>
            </button>
            <h3>{currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h3>
            <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}>
              <i className="bi bi-chevron-right"></i>
            </button>
          </div>
          
          <div className="calendar-grid">
            <div className="calendar-weekdays">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="weekday">{day}</div>
              ))}
            </div>
            
            <div className="calendar-days">
              {generateCalendarDays().map((date, index) => {
                const tasksForDate = getTasksForDate(date);
                const isCurrentMonth = date.getMonth() === currentDate.getMonth();
                const isToday = date.toDateString() === new Date().toDateString();
                
                return (
                  <div 
                    key={index} 
                    className={`calendar-day ${!isCurrentMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}`}
                  >
                    <span className="day-number">{date.getDate()}</span>
                    {tasksForDate.map(task => (
                      <div key={task.id} className={`task-indicator priority-${task.priority.toLowerCase()}`}>
                        {task.title}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </Modal.Body>
      </Modal>

      {/* Task List Modal */}
      <Modal show={showTaskListModal} onHide={() => setShowTaskListModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>Maintenance Task List</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="task-list">
            {maintenanceTasks.length === 0 ? (
              <p>No maintenance tasks scheduled.</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Equipment</th>
                    <th>Task</th>
                    <th>Scheduled Date</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {maintenanceTasks.map(task => (
                    <tr key={task.id}>
                      <td>{task.equipmentName}</td>
                      <td>
                        <strong>{task.title}</strong>
                        {task.description && <div className="task-description">{task.description}</div>}
                      </td>
                      <td>{new Date(task.scheduledDate).toLocaleDateString()}</td>
                      <td><span className={`priority-badge priority-${task.priority.toLowerCase()}`}>{task.priority}</span></td>
                      <td><span className={`status-badge status-${task.status.toLowerCase().replace(/\s+/g, '-')}`}>{task.status}</span></td>
                      <td>
                        <select 
                          value={task.status} 
                          onChange={(e) => updateTaskStatus(task.id, e.target.value)}
                          className="form-select form-select-sm"
                        >
                          <option value="Scheduled">Scheduled</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default MaintenanceScheduler;