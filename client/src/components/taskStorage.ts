import { TASK_PRIORITIES, type Task, type TaskStatus, type TaskPriority, TASK_STATUSES } from '../types/task';

export type LoadStatus = 'missing' | 'loaded' | 'recovered' | 'invalid' | 'unavailable';

export type LoadTasksResult = {
    tasks: Task[];
    status: LoadStatus;
}

export function saveTasks(tasks: Task[]): boolean {
    try {
        localStorage.setItem("tasks", JSON.stringify(tasks));
        return true;
    } catch(err) {
        console.error(err)
        return false;
    }
}

function isTask(data: unknown): data is Task {
    return (
        typeof data === 'object' &&
        !Array.isArray(data) &&
        data !== null &&
        'id' in data &&
        typeof data.id === 'string' &&
        'title' in data &&
        typeof data.title === 'string' &&
        'status' in data &&
        TASK_STATUSES.includes(data.status as TaskStatus) &&
        'priority' in data &&
        TASK_PRIORITIES.includes(data.priority as TaskPriority) &&
        'dueDate' in data &&
        (typeof data.dueDate === 'string' || data.dueDate === null)
    );
}

export function loadTasks(): LoadTasksResult {
    let saved: string | null;
    try {
        saved = localStorage.getItem("tasks");    
    } catch(err) {
        console.error(err);
        return {tasks: [], status: 'unavailable'};
    }
    if(saved === null) {
            return {tasks: [], status: 'missing'};
        } 
    let tasks: unknown;
    try {
        tasks = JSON.parse(saved); 
    } catch(err) {
        console.error(err);
        return {tasks: [], status: 'invalid'};
    }
    if(Array.isArray(tasks)) {
            const validTasks = tasks.filter(isTask);
            if(tasks.length === validTasks.length) {
                return {tasks: validTasks, status: 'loaded'};
            } 
                return {tasks: validTasks, status: 'recovered'};
        } else {
            return {tasks: [], status: 'invalid'};
    }
}