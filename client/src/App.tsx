import './App.css'
import { useState } from 'react';
import { QuickAdd } from './components/QuickAdd';
import { TaskList } from './components/TaskList';
import { loadTasks, saveTasks } from './components/taskStorage';
import type { TaskStatus, TaskPriority, Task } from './types/task'

function App() {
  const [loadResult] = useState(() => loadTasks());
  const [tasks, setTasks] = useState(loadResult.tasks);
  const [isPermission, setIsPermission] = useState(loadResult.status === 'loaded' || loadResult.status === 'missing' ? true : false);
  const [hasSaveError, setHasSaveError] = useState(false);

  const updateTasks = (newTasks: Task[], forceSave = false) => {
    setTasks(newTasks);

    if(isPermission || forceSave) {
      const isSaved = saveTasks(newTasks);
      setHasSaveError(!isSaved);
    }
  }
  

  const handleTaskAdd = (title: string, dueDate: string) => {
    const newTasks: Task[] = [{id: crypto.randomUUID(), title, status: 'todo', priority: 'medium', dueDate: dueDate === '' ? null : dueDate}, ...tasks];
    updateTasks(newTasks);
  }

  const handleStatusChange = (id: string, status: TaskStatus) => {
    const newTasks = tasks.map(task => task.id === id ? {...task, status} : task);
    updateTasks(newTasks);
  }

  const handleTaskDelete = (id: string) => {
    const newTasks = tasks.filter(task => task.id !== id);
    updateTasks(newTasks);
  }

  const handleTaskEdit = (id: string, title: string, priority: TaskPriority, dueDate: string) => {
    const newTasks = tasks.map(task => task.id === id ? {...task, title, priority, dueDate: dueDate === '' ? null : dueDate} : task);
    updateTasks(newTasks);
  }

  const handleConfirm = () => {
    updateTasks(tasks, true);
    setIsPermission(true);
  }

  const needsConfirmation = (loadResult.status === 'recovered' || loadResult.status === 'invalid') && !isPermission;

  return (
    <div>
      
    { loadResult.status === 'recovered' && !isPermission
    && 
    <div>
      <h3 role='alert'>Warning: Some tasks were discarded</h3>
      <button onClick={handleConfirm}>Save recovered tasks</button>
    </div>
    }
    { loadResult.status === 'invalid' && !isPermission
    && 
    <div>
      <h3 role='alert'>Saved data cannot be recovered</h3>
      <button onClick={handleConfirm}>Start fresh and save</button>
    </div>
    }
    { loadResult.status === 'unavailable'
    &&
    <div>
      <h3 role='alert'>Warning: Tasks can be created, edited, and deleted, but changes may be lost after reloading the page</h3>
    </div>
    }
    { hasSaveError
    && <h3 role='alert'>The latest changes could not be saved and may be lost after the page is reloaded</h3>
    }
    { !needsConfirmation
    &&
      <div>
      <QuickAdd onAddTask={handleTaskAdd}/>
      <TaskList tasks={tasks} onStatusChange={handleStatusChange} onDeleteTask={handleTaskDelete} onEditTask={handleTaskEdit} />
      </div>
    }
    </div>
  )
}


export default App
