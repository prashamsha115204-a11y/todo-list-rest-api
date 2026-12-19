import { useState, useEffect, useContext } from 'react';

import { AuthContext } from '../context/authContext';
import apiClient, { getError } from '../api/apiClient';

const emptyForm = {
    title: '',
    description: '',
    dueDate: '',
    isCompleted: false
};

export default function Dashboard() {

    const { logout } = useContext(AuthContext);

    const [tasks, setTasks] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [loadFailed, setLoadFailed] = useState(false);
    const [retry, setRetry] = useState(0);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');


    // READ TASKS
    useEffect(() => {

        const controller = new AbortController();

        apiClient.get('/tasks', {
            signal: controller.signal
        })
            .then(response => {
                setTasks(response.data.data);
                setLoadFailed(false);
            })
            .catch(err => {

                if (err.code !== 'ERR_CANCELED') {
                    setLoadFailed(true);

                    setError(
                        getError(err, 'Unable to load tasks')
                    );
                }

            })
            .finally(() => {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            });

        return () => controller.abort();

    }, [retry]);


    // FORM INPUT
    const handleChange = (e) => {

        const { name, value, type, checked } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: type === 'checkbox' ? checked : value
        }));

    };


    // RESET FORM
    const resetForm = () => {

        setForm(emptyForm);
        setEditingId(null);

    };


    // CREATE AND UPDATE TASK
    const handleSubmit = async (e) => {

        e.preventDefault();

        setError('');
        setSuccess('');

        if (!form.title.trim()) {
            setError('Task title is required');
            return;
        }

        setBusy(true);

        const taskData = {
            title: form.title.trim(),
            description: form.description.trim(),
            dueDate: form.dueDate || null,
            isCompleted: form.isCompleted
        };

        try {

            if (editingId) {

                const response = await apiClient.patch(
                    `/tasks/${editingId}`,
                    taskData
                );

                setTasks(previous =>
                    previous.map(task =>
                        task._id === editingId
                            ? response.data.data
                            : task
                    )
                );

                setSuccess('Task updated successfully');

            } else {

                const response = await apiClient.post(
                    '/tasks',
                    taskData
                );

                setTasks(previous => [
                    ...response.data.data,
                    ...previous
                ]);

                setSuccess('Task added successfully');

            }

            resetForm();

        } catch (err) {

            setError(
                getError(err, 'Unable to save task')
            );

        } finally {

            setBusy(false);

        }
    };


    // EDIT TASK
    const handleEdit = (task) => {

        setEditingId(task._id);

        setForm({
            title: task.title,
            description: task.description || '',
            dueDate: task.dueDate
                ? task.dueDate.slice(0, 10)
                : '',
            isCompleted: task.isCompleted
        });

        setError('');
        setSuccess('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };


    // CHANGE COMPLETION STATUS
    const toggleCompleted = async (task) => {

        setBusy(true);
        setError('');
        setSuccess('');

        try {

            const response = await apiClient.patch(
                `/tasks/${task._id}`,
                {
                    isCompleted: !task.isCompleted
                }
            );

            setTasks(previous =>
                previous.map(item =>
                    item._id === task._id
                        ? response.data.data
                        : item
                )
            );

            setSuccess('Task status updated successfully');

        } catch (err) {

            setError(
                getError(err, 'Unable to update task status')
            );

        } finally {

            setBusy(false);

        }
    };


    // DELETE TASK
    const handleDelete = async (id) => {

        if (!window.confirm('Delete this task?')) {
            return;
        }

        setBusy(true);
        setError('');
        setSuccess('');

        try {

            await apiClient.delete(`/tasks/${id}`);

            // Remove only after successful server response
            setTasks(previous =>
                previous.filter(task => task._id !== id)
            );

            if (editingId === id) {
                resetForm();
            }

            setSuccess('Task deleted successfully');

        } catch (err) {

            setError(
                getError(err, 'Unable to delete task')
            );

        } finally {

            setBusy(false);

        }
    };


    const completed = tasks.filter(
        task => task.isCompleted
    ).length;


    return (

        <main className="todo-dashboard">

            <header className="dashboard-header">

                <div>
                    <h1>Task Dashboard</h1>
                    <p>Organize your day, one task at a time.</p>
                </div>

                <button
                    className="secondary"
                    onClick={logout}
                >
                    Logout
                </button>

            </header>


            {/* TASK STATISTICS */}

            <section className="stats">

                <div className="stat-card">
                    Total Tasks
                    <strong>{tasks.length}</strong>
                </div>

                <div className="stat-card">
                    Completed Tasks
                    <strong>{completed}</strong>
                </div>

                <div className="stat-card">
                    Pending Tasks
                    <strong>
                        {tasks.length - completed}
                    </strong>
                </div>

            </section>


            {/* NOTIFICATIONS */}

            {error && (
                <div className="error-bar" role="alert">
                    {error}
                </div>
            )}

            {success && (
                <div className="success-bar" role="status">
                    {success}
                </div>
            )}


            {/* ADD AND EDIT FORM */}

            <section className="panel">

                <h2>
                    {editingId ? 'Edit Task' : 'Add New Task'}
                </h2>

                <form onSubmit={handleSubmit}>

                    <label htmlFor="title">
                        Task Title
                    </label>

                    <input
                        id="title"
                        name="title"
                        type="text"
                        placeholder="Enter task title"
                        value={form.title}
                        onChange={handleChange}
                        maxLength={100}
                        required
                    />

                    <label htmlFor="description">
                        Description
                    </label>

                    <textarea
                        id="description"
                        name="description"
                        placeholder="Enter task description"
                        value={form.description}
                        onChange={handleChange}
                    />

                    <label htmlFor="dueDate">
                        Due Date
                    </label>

                    <input
                        id="dueDate"
                        name="dueDate"
                        type="date"
                        value={form.dueDate}
                        onChange={handleChange}
                    />

                    <label className="checkbox-label">

                        <input
                            type="checkbox"
                            name="isCompleted"
                            checked={form.isCompleted}
                            onChange={handleChange}
                        />

                        Mark as completed

                    </label>

                    <div className="actions">

                        <button
                            type="submit"
                            className="primary"
                            disabled={busy || loading || loadFailed}
                        >
                            {busy
                                ? 'Please wait...'
                                : editingId
                                    ? 'Update Task'
                                    : '+ Add Task'}
                        </button>

                        {editingId && (

                            <button
                                type="button"
                                className="secondary"
                                onClick={resetForm}
                                disabled={busy}
                            >
                                Cancel
                            </button>

                        )}

                    </div>

                </form>

            </section>


            {/* TASK GRID */}

            <section className="panel">

                <h2>My Tasks</h2>

                {loading ? (

                    <div role="status">

                        <p>Loading tasks...</p>

                        <div
                            className="task-grid"
                            aria-hidden="true"
                        >

                            {[1, 2, 3].map(item => (

                                <div
                                    className="skeleton-card"
                                    key={item}
                                >
                                    <div className="skeleton-line"></div>
                                    <div className="skeleton-line"></div>
                                    <div className="skeleton-line short"></div>
                                </div>

                            ))}

                        </div>

                    </div>

                ) : loadFailed ? (

                    <button
                        className="primary"
                        onClick={() => {
                            setLoading(true);
                            setError('');
                            setRetry(previous => previous + 1);
                        }}
                    >
                        Retry Loading Tasks
                    </button>

                ) : tasks.length === 0 ? (

                    <p className="empty-message">
                        No tasks yet. Add your first task!
                    </p>

                ) : (

                    <div className="task-grid">

                        {tasks.map(task => (

                            <article
                                className="task-card"
                                key={task._id}
                            >

                                <span
                                    className={
                                        task.isCompleted
                                            ? 'status completed'
                                            : 'status pending'
                                    }
                                >
                                    {task.isCompleted
                                        ? 'Completed'
                                        : 'Pending'}
                                </span>

                                <h3>{task.title}</h3>

                                <p>
                                    {task.description || 'No description'}
                                </p>

                                <p className="due-date">
                                    <strong>Due Date: </strong>
                                    {task.dueDate
                                        ? task.dueDate.slice(0, 10)
                                        : 'Not set'}
                                </p>

                                <div className="actions">

                                    <button
                                        className="primary"
                                        disabled={busy || Boolean(editingId)}
                                        onClick={() =>
                                            toggleCompleted(task)
                                        }
                                    >
                                        {task.isCompleted
                                            ? 'Mark Pending'
                                            : 'Complete'}
                                    </button>

                                    <button
                                        className="secondary"
                                        disabled={busy}
                                        onClick={() =>
                                            handleEdit(task)
                                        }
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="delete"
                                        disabled={busy}
                                        onClick={() =>
                                            handleDelete(task._id)
                                        }
                                    >
                                        Delete
                                    </button>

                                </div>

                            </article>

                        ))}

                    </div>

                )}

            </section>

        </main>

    );
}