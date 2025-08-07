import React, { useState, useEffect } from 'react';
import './styles.css';

const FILTER_MAP = {
  All: () => true,
  Pending: task => !task.completed,
  Completed: task => task.completed,
};

const FILTER_NAMES = Object.keys(FILTER_MAP);

function ToDoApp() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('tasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (input.trim()) {
      setTasks([
        ...tasks,
        {
          text: input,
          completed: false,
          isEditing: false,
          dueDate: date,
        },
      ]);
      setInput('');
      setDate(new Date().toISOString().split('T')[0]);
    }
  };

  const toggleTask = index => {
    const updated = [...tasks];
    updated[index].completed = !updated[index].completed;
    setTasks(updated);
  };

  const deleteTask = index => {
    const updated = tasks.filter((_, i) => i !== index);
    setTasks(updated);
  };

  const startEditing = index => {
    const updated = [...tasks];
    updated[index].isEditing = true;
    setTasks(updated);
  };

  const saveEdit = (index, newText) => {
    const updated = [...tasks];
    updated[index].text = newText;
    updated[index].isEditing = false;
    setTasks(updated);
  };

  const sortedTasks = [...tasks]
    .filter(FILTER_MAP[filter])
    .filter(task =>
      task.text.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  return (
    <div className="todo-container">
      <h1>To-Do List</h1>

      <div className="filter-buttons">
        {FILTER_NAMES.map(name => (
          <button
            key={name}
            className={filter === name ? 'active-filter' : ''}
            onClick={() => setFilter(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="search-group">
        <input
          type="text"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          placeholder="Search tasks..."
        />
      </div>

      <div className="input-group">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Add a task..."
        />
        <input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
        />
        <button onClick={addTask}>Add</button>
      </div>

      <ul>
        {sortedTasks.map((task, index) => (
          <li key={index} className={task.completed ? 'completed' : ''}>
            <label>
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleTask(index)}
              />
              {task.isEditing ? (
                <input
                  type="text"
                  defaultValue={task.text}
                  onBlur={e => saveEdit(index, e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') saveEdit(index, e.target.value);
                  }}
                  autoFocus
                />
              ) : (
                <span onDoubleClick={() => startEditing(index)}>
                  {task.text} <em>({task.dueDate})</em>
                </span>
              )}
            </label>
            <button onClick={() => deleteTask(index)}>❌</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ToDoApp;
