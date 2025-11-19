import { useEffect, useState, useMemo } from 'react';
import { createTask, deleteTask, fetchLogs, fetchTasks, updateTask, updateLogNotes } from './api';
import { TaskModal } from './components/TaskModal';
import { ViewTaskModal } from './components/ViewTaskModal';
import { LogNotesModal } from './components/LogNotesModal';
import { TaskCard } from './components/TaskCard';
import { LogCard } from './components/LogCard';
import { StatsCard } from './components/StatsCard';
import { LoginPage } from './components/LoginPage';
import { Pagination } from './components/Pagination';
import { SearchBar } from './components/SearchBar';
import { useDebounce } from './hooks/useDebounce';
import { useAuth } from './hooks/useAuth';
import type { AuditLog, Task, TaskPayload } from './components/types';
import { sanitizeInput } from './utils/sanitize';
import { Sidebar } from './components/Sidebar';

const TASKS_PER_PAGE = 5;
const LOGS_PER_PAGE = 10;
const MAX_TITLE = 100;
const MAX_DESCRIPTION = 500;
const MAX_NOTES = 1000;

type TabKey = 'tasks' | 'logs';
type ModalState = { mode: 'create' } | { mode: 'edit'; task: Task } | { mode: 'view'; task: Task } | null;
type Feedback = { type: 'success' | 'error'; message: string } | null;

const App = () => {
  const { isAuthenticated, isLoading, login, logout, getAuthHeader } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>('tasks');

  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskPage, setTaskPage] = useState(1);
  const [taskTotalPages, setTaskTotalPages] = useState(1);
  const [taskLoading, setTaskLoading] = useState(false);
  const [taskError, setTaskError] = useState<string | null>(null);

  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [logsPage, setLogsPage] = useState(1);
  const [logsTotalPages, setLogsTotalPages] = useState(1);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsError, setLogsError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm.trim(), 400);

  const [modalState, setModalState] = useState<ModalState>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [logNotesModal, setLogNotesModal] = useState<{ logId: number; notes: string | null } | null>(null);

  const loadTasks = async (page = taskPage, search = debouncedSearch) => {
    const authHeader = getAuthHeader();
    if (!authHeader) return;

    setTaskLoading(true);
    setTaskError(null);
    try {
      const response = await fetchTasks(
        {
          page,
          limit: TASKS_PER_PAGE,
          search: search || undefined,
        },
        authHeader,
      );
      setTasks(response.data);
      setTaskTotalPages(response.pagination.totalPages || 1);
      if (response.pagination.totalPages && page > response.pagination.totalPages) {
        setTaskPage(response.pagination.totalPages || 1);
      }
    } catch (error) {
      setTaskError(error instanceof Error ? error.message : 'Unable to load tasks.');
    } finally {
      setTaskLoading(false);
    }
  };

  const loadLogs = async (page = logsPage) => {
    const authHeader = getAuthHeader();
    if (!authHeader) return;

    setLogsLoading(true);
    setLogsError(null);
    try {
      const response = await fetchLogs({ page, limit: LOGS_PER_PAGE }, authHeader);
      setLogs(response.data);
      setLogsTotalPages(response.pagination.totalPages || 1);
    } catch (error) {
      setLogsError(error instanceof Error ? error.message : 'Unable to load logs.');
    } finally {
      setLogsLoading(false);
    }
  };

  useEffect(() => {
    loadTasks(1, debouncedSearch);
    setTaskPage(1);
  }, [debouncedSearch]);

  useEffect(() => {
    loadTasks(taskPage, debouncedSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskPage]);

  useEffect(() => {
    if (activeTab === 'logs') {
      loadLogs(logsPage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, logsPage]);

  const handleCreate = async (payload: TaskPayload) => {
    const authHeader = getAuthHeader();
    if (!authHeader) return;

    await createTask(payload, authHeader);
    setModalState(null);
    setFeedback({ type: 'success', message: 'Task created successfully.' });
    await loadTasks(1, debouncedSearch);
    setTaskPage(1);
  };

  const handleUpdate = async (taskId: number, payload: TaskPayload) => {
    const authHeader = getAuthHeader();
    if (!authHeader) return;

    await updateTask(taskId, payload, authHeader);
    setModalState(null);
    setFeedback({ type: 'success', message: 'Task updated successfully.' });
    await loadTasks(taskPage, debouncedSearch);
  };

  const handleDelete = async (taskId: number) => {
    if (!window.confirm('Delete this task? This action cannot be undone.')) {
      return;
    }
    const authHeader = getAuthHeader();
    if (!authHeader) return;

    try {
      await deleteTask(taskId, authHeader);
      setFeedback({ type: 'success', message: 'Task deleted successfully.' });
      await loadTasks(taskPage, debouncedSearch);
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Unable to delete task.',
      });
    }
  };

  const handleSaveLogNotes = async (logId: number, notes: string | null) => {
    const authHeader = getAuthHeader();
    if (!authHeader) return;

    await updateLogNotes(logId, notes, authHeader);
    setLogNotesModal(null);
    setFeedback({ type: 'success', message: 'Notes saved successfully.' });
    await loadLogs(logsPage);
  };

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalTasks = tasks.length;
    const createLogs = logs.filter((log) => log.action === 'Create Task').length;
    const updateLogs = logs.filter((log) => log.action === 'Update Task').length;
    const deleteLogs = logs.filter((log) => log.action === 'Delete Task').length;
    const recentTasks = tasks.filter((task) => {
      const taskDate = new Date(task.createdAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return taskDate >= weekAgo;
    }).length;

    return {
      totalTasks,
      createLogs,
      updateLogs,
      deleteLogs,
      recentTasks,
      totalLogs: logs.length,
    };
  }, [tasks, logs]);

  useEffect(() => {
    if (isAuthenticated) {
      loadTasks(1, debouncedSearch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  if (isLoading) {
    return (
      <div className="app-shell">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage onLogin={login} />;
  }

  return (
    <div className="app-shell">
      {/* <aside className="sidebar">
        <div className="sidebar__logo">
          <div className="sidebar__logo-icon">T</div>
          <span className="sidebar__logo">Task Manager</span>
        </div>
        <nav className="sidebar__nav">
          <button
            type="button"
            // className={`nav-icon-btn ${activeTab === 'tasks' ? 'active' : ''}`}
            onClick={() => setActiveTab('tasks')}
            title="Tasks"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="3" y="3" width="6" height="6" rx="1" fill="currentColor" />
              <rect x="11" y="3" width="6" height="6" rx="1" fill="currentColor" />
              <rect x="3" y="11" width="6" height="6" rx="1" fill="currentColor" />
              <rect x="11" y="11" width="6" height="6" rx="1" fill="currentColor" />
            </svg>
            Tasks
          </button>
          <button
            type="button"
            // className={`nav-icon-btn ${activeTab === 'logs' ? 'active' : ''}`}
            onClick={() => setActiveTab('logs')}
            title="Audit Logs"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M3 4h14M3 8h14M3 12h10M3 16h8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            Audit Logs
          </button>
        </nav>
        <div className="sidebar__logout">
          <button type="button" className="nav-icon-btn nav-icon-btn--logout" onClick={logout} title="Logout">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M7 17l5-5-5-5M12 12h-9"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </aside> */}

      <Sidebar 
    activeTab={activeTab}
    onTabChange={setActiveTab}
    onLogout={logout}
      />

      <main className="content">
        <header className="topbar">
          <div>
            <h2>Task Manager Dashboard</h2>
            <p>Secure CRUD with audit logging</p>
          </div>
          <button type="button" onClick={() => setModalState({ mode: 'create' })}>
            + New Task
          </button>
        </header>

        {feedback ? (
          <div className={`alert ${feedback.type === 'error' ? 'alert--error' : 'alert--success'}`}>
            {feedback.message}
          </div>
        ) : null}

        {activeTab === 'tasks' ? (
          <section className="panel">
            <div className="panel__header">
              <h3>Tasks</h3>
              <SearchBar
                value={searchTerm}
                onChange={(value) => setSearchTerm(sanitizeInput(value, MAX_TITLE))}
                onReset={() => setSearchTerm('')}
                placeholder="Search by title or description"
              />
            </div>

            <div className="stats-grid">
              <StatsCard
                title="Total Tasks"
                value={stats.totalTasks}
                subtitle="All tasks"
                icon="📋"
                trend={stats.recentTasks > 0 ? { value: `${stats.recentTasks} this week`, isPositive: true } : undefined}
              />
              <StatsCard
                title="Created"
                value={stats.createLogs}
                subtitle="Tasks created"
                icon="➕"
              />
              <StatsCard
                title="Updated"
                value={stats.updateLogs}
                subtitle="Tasks modified"
                icon="✏️"
              />
              <StatsCard
                title="Deleted"
                value={stats.deleteLogs}
                subtitle="Tasks removed"
                icon="🗑️"
              />
            </div>

            {taskError ? <p className="form-error">{taskError}</p> : null}

            {taskLoading ? (
              <div className="bento-grid__empty">
                <p>Loading tasks...</p>
              </div>
            ) : tasks.length === 0 ? (
              <div className="bento-grid__empty">
                <p>No tasks found. Create your first task to get started!</p>
              </div>
            ) : (
              <div className="bento-grid">
                {tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onView={(t) => setModalState({ mode: 'view', task: t })}
                    onEdit={(t) => setModalState({ mode: 'edit', task: t })}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}

            <Pagination page={taskPage} totalPages={taskTotalPages} onChange={setTaskPage} />
          </section>
        ) : (
          <section className="panel">
            <div className="panel__header">
              <h3>Audit Logs</h3>
              <button type="button" className="secondary" onClick={() => loadLogs(logsPage)}>
                Refresh
              </button>
            </div>

            <div className="stats-grid">
              <StatsCard
                title="Total Logs"
                value={stats.totalLogs}
                subtitle="All activities"
                icon="📊"
              />
              <StatsCard
                title="Created"
                value={stats.createLogs}
                subtitle="Creation events"
                icon="➕"
              />
              <StatsCard
                title="Updated"
                value={stats.updateLogs}
                subtitle="Update events"
                icon="✏️"
              />
              <StatsCard
                title="Deleted"
                value={stats.deleteLogs}
                subtitle="Deletion events"
                icon="🗑️"
              />
            </div>

            {logsError ? <p className="form-error">{logsError}</p> : null}
            {logsLoading ? (
              <div className="bento-grid__empty">
                <p>Loading audit logs...</p>
              </div>
            ) : logs.length === 0 ? (
              <div className="bento-grid__empty">
                <p>No audit logs yet. Actions will appear here as you manage tasks.</p>
              </div>
            ) : (
              <div className="bento-grid">
                {logs.map((log) => (
                  <LogCard
                    key={log.id}
                    log={log}
                    onAddNotes={(logId, notes) => setLogNotesModal({ logId, notes })}
                  />
                ))}
              </div>
            )}
            <Pagination page={logsPage} totalPages={logsTotalPages} onChange={setLogsPage} />
          </section>
        )}
      </main>

      <TaskModal
        isOpen={modalState?.mode === 'create'}
        title="Create Task"
        maxLengths={{ title: MAX_TITLE, description: MAX_DESCRIPTION }}
        onCancel={() => setModalState(null)}
        onSubmit={handleCreate}
      />

      {modalState?.mode === 'edit' && (
        <TaskModal
          isOpen
          title={`Edit Task #${modalState.task.id}`}
          initialValues={{
            title: modalState.task.title,
            description: modalState.task.description,
          }}
          maxLengths={{ title: MAX_TITLE, description: MAX_DESCRIPTION }}
          onCancel={() => setModalState(null)}
          onSubmit={(payload) => handleUpdate(modalState.task.id, payload)}
        />
      )}

      {modalState?.mode === 'view' && (
        <ViewTaskModal
          isOpen
          task={modalState.task}
          onClose={() => setModalState(null)}
        />
      )}

      {logNotesModal && (
        <LogNotesModal
          isOpen
          logId={logNotesModal.logId}
          currentNotes={logNotesModal.notes}
          maxLength={500}
          onSave={handleSaveLogNotes}
          onCancel={() => setLogNotesModal(null)}
        />
      )}
    </div>
  );
};

export default App;

