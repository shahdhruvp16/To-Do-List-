import React from 'react';

const TaskItem = ({ task, deleteTask, toggleComplete, editTask }) => {
  return (
    <div className={`task-item ${task.completed ? 'completed' : ''}`}>
      <h3>{task.title}</h3>
      <p>{task.description}</p>
      <p>Due: {new Date(task.dueDate).toLocaleString()}</p>
      <button onClick={() => toggleComplete(task._id)}>
        {task.completed ? 'Mark Incomplete' : 'Mark Complete'}
      </button>
      <button onClick={() => editTask(task)}>
        Edit
      </button>
      <button onClick={() => deleteTask(task._id)}>
        Delete
      </button>
    </div>
  );
};

export default TaskItem;