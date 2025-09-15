import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from './components/Header';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import EditTaskModal from './components/EditTaskModal';

function App() {
  const [tasks, setTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all', 'active', 'completed'
  const API_URL = 'http://localhost:5000/api/tasks';

  useEffect(() => {
    fetchTasks();
    const reminderInterval = setInterval(checkReminders, 60000); // Check every minute
    return () => clearInterval(reminderInterval);
  }, [tasks]);

  const checkReminders = () => {
    const now = new Date();
    tasks.forEach(task => {
      if (!task.completed && task.dueDate) {
        const dueDate = new Date(task.dueDate);
        const timeDiff = dueDate.getTime() - now.getTime();
        // Trigger reminder 5 minutes before due date
        if (timeDiff > 0 && timeDiff <= 5 * 60 * 1000) {
          speakReminder(task.title);
        }
      }
    });
  };

  const speakReminder = (taskTitle) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(`Reminder: Time to do ${taskTitle}`);
      window.speechSynthesis.speak(utterance);
    } else {
      console.warn('Speech synthesis not supported in this browser.');
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await axios.get(API_URL);
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const addTask = async (task) => {
    try {
      const response = await axios.post(API_URL, task);
      setTasks([...tasks, response.data]);
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setTasks(tasks.filter((task) => task._id !== id));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const toggleComplete = async (id) => {
    try {
      const taskToToggle = tasks.find((task) => task._id === id);
      const updatedTask = { ...taskToToggle, completed: !taskToToggle.completed };
      const response = await axios.put(`${API_URL}/${id}`, updatedTask);
      setTasks(
        tasks.map((task) => (task._id === id ? response.data : task))
      );
    } catch (error) {
      console.error('Error toggling task completion:', error);
    }
  };

  const editTask = (task) => {
    setEditingTask(task);
  };

  const saveEditedTask = async (id, updatedTask) => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, updatedTask);
      setTasks(
        tasks.map((task) => (task._id === id ? response.data : task))
      );
      setEditingTask(null);
    } catch (error) {
      console.error('Error editing task:', error);
    }
  };

  const closeEditModal = () => {
    setEditingTask(null);
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') {
      return !task.completed;
    } else if (filter === 'completed') {
      return task.completed;
    } else {
      return true;
    }
  });

  return (
    <div className="App">
      <Header />
      <main>
        <TaskForm addTask={addTask} />
        <div className="filter-buttons">
          <button onClick={() => setFilter('all')}>All</button>
          <button onClick={() => setFilter('active')}>Active</button>
          <button onClick={() => setFilter('completed')}>Completed</button>
        </div>
        <TaskList
          tasks={filteredTasks}
          deleteTask={deleteTask}
          toggleComplete={toggleComplete}
          editTask={editTask}
        />
      </main>
      {editingTask && (
        <EditTaskModal
          task={editingTask}
          onSave={saveEditedTask}
          onClose={closeEditModal}
        />
      )}
    </div>
  );
}

export default App;