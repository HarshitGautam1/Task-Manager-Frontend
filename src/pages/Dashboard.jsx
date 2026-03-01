import { useState, useEffect, useCallback } from 'react';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';

const Dashboard = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [filterStatus, setFilterStatus] = useState('');
    const [filterPriority, setFilterPriority] = useState('');

    const fetchTasks = useCallback(async () => {
        try {
            const params = {};
            if (filterStatus) params.status = filterStatus;
            if (filterPriority) params.priority = filterPriority;
            const { data } = await API.get('/tasks', { params });
            setTasks(data);
        } catch (err) {
            console.error('Failed to fetch tasks:', err);
        } finally {
            setLoading(false);
        }
    }, [filterStatus, filterPriority]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const handleCreateOrUpdate = async (formData) => {
        try {
            if (editingTask) {
                await API.put(`/tasks/${editingTask._id}`, formData);
            } else {
                await API.post('/tasks', formData);
            }
            setModalOpen(false);
            setEditingTask(null);
            fetchTasks();
        } catch (err) {
            console.error('Failed to save task:', err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return;
        try {
            await API.delete(`/tasks/${id}`);
            fetchTasks();
        } catch (err) {
            console.error('Failed to delete task:', err);
        }
    };

    const handleStatusChange = async (id, newStatus) => {
        try {
            await API.put(`/tasks/${id}`, { status: newStatus });
            fetchTasks();
        } catch (err) {
            console.error('Failed to update status:', err);
        }
    };

    const openEdit = (task) => {
        setEditingTask(task);
        setModalOpen(true);
    };

    const openCreate = () => {
        setEditingTask(null);
        setModalOpen(true);
    };

    const stats = {
        total: tasks.length,
        pending: tasks.filter((t) => t.status === 'pending').length,
        inProgress: tasks.filter((t) => t.status === 'in-progress').length,
        completed: tasks.filter((t) => t.status === 'completed').length,
    };

    return (
        <div className="dashboard-layout">
            <Navbar />
            <main className="dashboard-main">
                <div className="dashboard-container">
                    {/* Stats Bar */}
                    <div className="stats-bar">
                        <div className="stat-card">
                            <span className="stat-number">{stats.total}</span>
                            <span className="stat-label">Total</span>
                        </div>
                        <div className="stat-card stat-pending">
                            <span className="stat-number">{stats.pending}</span>
                            <span className="stat-label">Pending</span>
                        </div>
                        <div className="stat-card stat-in-progress">
                            <span className="stat-number">{stats.inProgress}</span>
                            <span className="stat-label">In Progress</span>
                        </div>
                        <div className="stat-card stat-completed">
                            <span className="stat-number">{stats.completed}</span>
                            <span className="stat-label">Completed</span>
                        </div>
                    </div>

                    {/* Toolbar */}
                    <div className="toolbar">
                        <div className="toolbar-filters">
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="filter-select"
                                id="filter-status"
                            >
                                <option value="">All Status</option>
                                <option value="pending">Pending</option>
                                <option value="in-progress">In Progress</option>
                                <option value="completed">Completed</option>
                            </select>
                            <select
                                value={filterPriority}
                                onChange={(e) => setFilterPriority(e.target.value)}
                                className="filter-select"
                                id="filter-priority"
                            >
                                <option value="">All Priority</option>
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                        <button className="btn btn-primary" onClick={openCreate} id="add-task-btn">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="12" y1="5" x2="12" y2="19" />
                                <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                            <span>Add Task</span>
                        </button>
                    </div>

                    {/* Task Grid */}
                    {loading ? (
                        <div className="loading-screen">
                            <div className="spinner"></div>
                        </div>
                    ) : tasks.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">📋</div>
                            <h2>No tasks yet</h2>
                            <p>Create your first task to get started</p>
                            <button className="btn btn-primary" onClick={openCreate}>
                                Create Task
                            </button>
                        </div>
                    ) : (
                        <div className="task-grid">
                            {tasks.map((task) => (
                                <TaskCard
                                    key={task._id}
                                    task={task}
                                    onEdit={openEdit}
                                    onDelete={handleDelete}
                                    onStatusChange={handleStatusChange}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </main>

            <TaskModal
                isOpen={modalOpen}
                onClose={() => {
                    setModalOpen(false);
                    setEditingTask(null);
                }}
                onSubmit={handleCreateOrUpdate}
                task={editingTask}
            />
        </div>
    );
};

export default Dashboard;
