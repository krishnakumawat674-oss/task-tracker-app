import { Link, useParams } from "react-router-dom"
import { useAuth } from "../AuthContext"
import { useEffect, useState } from "react"
import { api } from "../api"
import AppHeader from "../components/AppHeader"

const STATUSES = ["Todo", "Doing", "Done"]

const fieldClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-slate-400 outline-none transition focus:border-sea focus:ring-2 focus:ring-sea/20 disabled:opacity-60"

const formatDate = (value) =>
    new Date(value).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
    })

const TaskCard = ({ task, busy, onStatusChange, onDelete, isEditing, onStartEdit }) => (
    <article
        className={`rounded-xl border bg-foam/95 p-4 shadow-sm transition ${
            isEditing ? "border-sea ring-2 ring-sea/25" : "border-white/70"
        }`}
    >
        {isEditing && (
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-sea">
                Editing in the form above
            </p>
        )}
        <h3 className="font-display text-base font-semibold tracking-tight text-ink">
            {task.title}
        </h3>
        {task.content && (
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{task.content}</p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor={`status-${task._id}`}>
                Move task
            </label>
            <select
                id={`status-${task._id}`}
                value={task.status}
                disabled={busy || isEditing}
                onChange={(e) => onStatusChange(task._id, e.target.value)}
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-ink outline-none transition focus:border-sea focus:ring-2 focus:ring-sea/20 disabled:opacity-50"
            >
                {STATUSES.map((status) => (
                    <option key={status} value={status}>
                        {status}
                    </option>
                ))}
            </select>

            <div className="ml-auto flex items-center gap-1">
                <button
                    type="button"
                    disabled={busy}
                    onClick={() => onStartEdit(task)}
                    className="rounded-md px-2.5 py-1.5 text-sm font-medium text-sea transition hover:bg-sea/10 focus:outline-none focus:ring-2 focus:ring-sea/20 disabled:opacity-50"
                >
                    Edit
                </button>
                <button
                    type="button"
                    disabled={busy}
                    onClick={() => onDelete(task._id)}
                    className="rounded-md px-2.5 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-200 disabled:opacity-50"
                >
                    Delete
                </button>
            </div>
        </div>

        <p className="mt-3 text-xs text-slate-500">Created {formatDate(task.createdAt)}</p>
    </article>
)

const Column = ({ title, count, accent, children, emptyLabel, searching }) => (
    <section className="flex min-h-[24rem] flex-col rounded-2xl border border-white/60 bg-white/35 p-3 backdrop-blur-sm sm:p-4">
        <header className="mb-3 flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${accent}`} aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-ink">{title}</h2>
            </div>
            <span className="rounded-full bg-ink/5 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                {count}
            </span>
        </header>

        <div className="flex flex-1 flex-col gap-3">
            {count === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-300/80 bg-foam/40 px-3 py-8 text-center text-sm text-slate-500">
                    {searching ? "No matches in this column" : emptyLabel}
                </p>
            ) : (
                children
            )}
        </div>
    </section>
)

const Tasks = () => {
    const { boardId } = useParams()
    const { token, user, logout } = useAuth()
    const [tasks, setTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [creating, setCreating] = useState(false)
    const [busyTaskId, setBusyTaskId] = useState(null)
    const [error, setError] = useState(null)
    const [title, setTitle] = useState("")
    const [content, setContent] = useState("")
    const [status, setStatus] = useState("Todo")
    const [editingTaskId, setEditingTaskId] = useState(null)
    const [editingTitle, setEditingTitle] = useState("")
    const [editingContent, setEditingContent] = useState("")
    const [search, setSearch] = useState("")

    useEffect(() => {
        if (!token) return
        const fetchTasks = async () => {
            try {
                setLoading(true)
                setError(null)
                const data = await api.getTasks(boardId, token)
                setTasks(data.tasks)
            } catch (error) {
                setError(error.message)
            } finally {
                setLoading(false)
            }
        }
        fetchTasks()
    }, [token, boardId])

    const handleCreateTask = async (e) => {
        e.preventDefault()
        if (editingTaskId) return
        if (!title.trim() || !content.trim()) {
            setError("Title and details are required")
            return
        }
        try {
            setCreating(true)
            setError(null)
            const data = await api.createTask(
                boardId,
                { title: title.trim(), content: content.trim(), status },
                token
            )
            setTasks((prev) => [data.task, ...prev])
            setTitle("")
            setContent("")
            setStatus("Todo")
        } catch (error) {
            setError(error.message)
        } finally {
            setCreating(false)
        }
    }

    const handleTaskStatusUpdate = async (taskId, newStatus) => {
        try {
            setBusyTaskId(taskId)
            setError(null)
            const data = await api.updateTask(boardId, taskId, { status: newStatus }, token)
            setTasks((prev) => prev.map((task) => (task._id === taskId ? data.task : task)))
        } catch (error) {
            setError(error.message)
        } finally {
            setBusyTaskId(null)
        }
    }

    const handleDeleteTask = async (taskId) => {
        if (!window.confirm("Delete this task?")) return
        try {
            setBusyTaskId(taskId)
            setError(null)
            await api.deleteTask(boardId, taskId, token)
            setTasks((prev) => prev.filter((task) => task._id !== taskId))
            if (editingTaskId === taskId) {
                setEditingTaskId(null)
                setEditingTitle("")
                setEditingContent("")
            }
        } catch (error) {
            setError(error.message)
        } finally {
            setBusyTaskId(null)
        }
    }

    const handleStartEdit = (task) => {
        setEditingTaskId(task._id)
        setEditingTitle(task.title)
        setEditingContent(task.content)
        setError(null)
        document.getElementById("task-form")?.scrollIntoView({ behavior: "smooth", block: "start" })
    }

    const handleSaveEdit = async () => {
        if (!editingTitle.trim() || !editingContent.trim()) {
            setError("Title and details are required")
            return
        }
        try {
            setError(null)
            setBusyTaskId(editingTaskId)
            const data = await api.updateTask(
                boardId,
                editingTaskId,
                { title: editingTitle.trim(), content: editingContent.trim() },
                token
            )
            setTasks((prev) =>
                prev.map((task) => (task._id === editingTaskId ? data.task : task))
            )
            setEditingTaskId(null)
            setEditingTitle("")
            setEditingContent("")
        } catch (error) {
            setError(error.message)
        } finally {
            setBusyTaskId(null)
        }
    }

    const handleCancelEdit = () => {
        setEditingTaskId(null)
        setEditingTitle("")
        setEditingContent("")
        setError(null)
    }

    const query = search.trim().toLowerCase()
    const visibleTasks = query
        ? tasks.filter((task) => {
              const taskTitle = (task.title || "").toLowerCase()
              const taskContent = (task.content || "").toLowerCase()
              return taskTitle.includes(query) || taskContent.includes(query)
          })
        : tasks

    const columns = [
        {
            key: "Todo",
            title: "Todo",
            accent: "bg-slate-500",
            emptyLabel: "Nothing queued yet",
            items: visibleTasks.filter((t) => t.status === "Todo"),
        },
        {
            key: "Doing",
            title: "Doing",
            accent: "bg-sea",
            emptyLabel: "No tasks in progress",
            items: visibleTasks.filter((t) => t.status === "Doing"),
        },
        {
            key: "Done",
            title: "Done",
            accent: "bg-emerald-600",
            emptyLabel: "Completed work shows up here",
            items: visibleTasks.filter((t) => t.status === "Done"),
        },
    ]

    const saving = busyTaskId === editingTaskId && editingTaskId !== null

    return (
        <div className="relative min-h-screen overflow-hidden">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#e8f3f4_0%,_#c5d9df_45%,_#a8c4ce_100%)]" />
            <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-sea/10 blur-3xl" />
            <div className="pointer-events-none absolute -right-16 bottom-10 h-64 w-64 rounded-full bg-white/40 blur-3xl" />

            <AppHeader user={user} logout={logout} />

            <main className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
                <Link
                    to="/boards"
                    className="inline-flex text-sm font-semibold text-sea transition hover:text-sea-dark hover:underline"
                >
                    ← Back to boards
                </Link>

                <div className="mt-5 mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                            Board tasks
                        </h1>
                        <p className="mt-2 max-w-xl text-slate-600">
                            {query
                                ? `Showing ${visibleTasks.length} of ${tasks.length}`
                                : tasks.length > 0
                                  ? `${tasks.length} task${tasks.length === 1 ? "" : "s"}. Move a card by changing its status.`
                                  : "Add a task, then move it from Todo to Doing to Done."}
                        </p>
                    </div>

                    <div className="relative w-full sm:max-w-xs">
                        <label htmlFor="task-search" className="sr-only">
                            Search tasks
                        </label>
                        <input
                            id="task-search"
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search title or details"
                            className={`${fieldClass} ${search ? "pr-9" : ""}`}
                        />
                        {search && (
                            <button
                                type="button"
                                aria-label="Clear search"
                                onClick={() => setSearch("")}
                                className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-200 hover:text-ink"
                            >
                                ×
                            </button>
                        )}
                    </div>
                </div>

                <form
                    id="task-form"
                    onSubmit={(e) => {
                        if (editingTaskId) {
                            e.preventDefault()
                            handleSaveEdit()
                            return
                        }
                        handleCreateTask(e)
                    }}
                    className={`mb-8 scroll-mt-6 rounded-2xl border bg-foam/90 p-4 shadow-[0_20px_50px_-28px_rgba(15,28,36,0.45)] backdrop-blur-sm sm:p-5 ${
                        editingTaskId ? "border-sea/50" : "border-white/60"
                    }`}
                >
                    <div className="flex items-baseline justify-between gap-3">
                        <h2 className="font-display text-lg font-semibold text-ink">
                            {editingTaskId ? "Edit task" : "New task"}
                        </h2>
                        {editingTaskId && (
                            <p className="text-xs text-slate-500">Status stays on the card</p>
                        )}
                    </div>

                    <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_11rem]">
                        <div className="flex flex-col gap-3">
                            <label className="flex flex-col gap-1.5">
                                <span className="text-sm font-medium text-slate-700">Title</span>
                                <input
                                    type="text"
                                    value={editingTaskId ? editingTitle : title}
                                    onChange={(e) =>
                                        editingTaskId
                                            ? setEditingTitle(e.target.value)
                                            : setTitle(e.target.value)
                                    }
                                    placeholder="Write resume"
                                    disabled={creating}
                                    className={fieldClass}
                                />
                            </label>
                            <label className="flex flex-col gap-1.5">
                                <span className="text-sm font-medium text-slate-700">Details</span>
                                <textarea
                                    value={editingTaskId ? editingContent : content}
                                    onChange={(e) =>
                                        editingTaskId
                                            ? setEditingContent(e.target.value)
                                            : setContent(e.target.value)
                                    }
                                    placeholder="What needs to happen?"
                                    rows={3}
                                    disabled={creating}
                                    className={`${fieldClass} resize-y`}
                                />
                            </label>
                        </div>

                        <div className="flex flex-col gap-3">
                            {!editingTaskId && (
                                <label className="flex flex-col gap-1.5">
                                    <span className="text-sm font-medium text-slate-700">Start in</span>
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value)}
                                        disabled={creating}
                                        className={fieldClass}
                                    >
                                        {STATUSES.map((value) => (
                                            <option key={value} value={value}>
                                                {value}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            )}

                            {!editingTaskId ? (
                                <button
                                    type="submit"
                                    disabled={creating || !title.trim() || !content.trim()}
                                    className="mt-auto rounded-lg bg-sea px-4 py-2.5 text-[15px] font-semibold text-white transition hover:bg-sea-dark focus:outline-none focus:ring-2 focus:ring-sea/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {creating ? "Adding…" : "Add task"}
                                </button>
                            ) : (
                                <div className="mt-auto flex flex-col gap-2">
                                    <button
                                        type="submit"
                                        disabled={saving || !editingTitle.trim() || !editingContent.trim()}
                                        className="rounded-lg bg-sea px-4 py-2.5 text-[15px] font-semibold text-white transition hover:bg-sea-dark focus:outline-none focus:ring-2 focus:ring-sea/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {saving ? "Saving…" : "Save changes"}
                                    </button>
                                    <button
                                        type="button"
                                        disabled={saving}
                                        onClick={handleCancelEdit}
                                        className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-[15px] font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-sea/20 disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </form>

                {error && (
                    <p
                        className="mb-6 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                        role="alert"
                    >
                        {error}
                    </p>
                )}

                {loading ? (
                    <div className="grid gap-4 lg:grid-cols-3">
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="h-72 animate-pulse rounded-2xl bg-white/50" />
                        ))}
                    </div>
                ) : (
                    <div className="grid items-start gap-4 lg:grid-cols-3">
                        {columns.map((column) => (
                            <Column
                                key={column.key}
                                title={column.title}
                                count={column.items.length}
                                accent={column.accent}
                                emptyLabel={column.emptyLabel}
                                searching={Boolean(query)}
                            >
                                {column.items.map((task) => (
                                    <TaskCard
                                        key={task._id}
                                        task={task}
                                        busy={busyTaskId === task._id}
                                        onStatusChange={handleTaskStatusUpdate}
                                        onDelete={handleDeleteTask}
                                        isEditing={editingTaskId === task._id}
                                        onStartEdit={handleStartEdit}
                                    />
                                ))}
                            </Column>
                        ))}
                    </div>
                )}
            </main>
        </div>
    )
}

export default Tasks
