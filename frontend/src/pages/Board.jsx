import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../AuthContext"
import { api } from "../api"
import AppHeader from "../components/AppHeader"

const formatDate = (value) =>
    new Date(value).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
    })

const Board = () => {
    const [boards, setBoards] = useState([])
    const [title, setTitle] = useState("")
    const [loading, setLoading] = useState(true)
    const [creating, setCreating] = useState(false)
    const [deletingId, setDeletingId] = useState(null)
    const [error, setError] = useState(null)
    const { token, logout, user } = useAuth()

    useEffect(() => {
        if (!token) return
        const fetchBoards = async () => {
            try {
                setLoading(true)
                setError(null)
                const data = await api.getBoards(token)
                setBoards(data.boards)
            } catch (error) {
                setError(error.message)
            } finally {
                setLoading(false)
            }
        }
        fetchBoards()
    }, [token])

    const handleCreateBoard = async (e) => {
        e.preventDefault()
        if (!title.trim()) {
            setError("Board title is required")
            return
        }
        try {
            setCreating(true)
            setError(null)
            const data = await api.createBoard(title.trim(), token)
            setBoards((prev) => [data.board, ...prev])
            setTitle("")
        } catch (error) {
            setError(error.message)
        } finally {
            setCreating(false)
        }
    }

    const handleDeleteBoard = async (boardId) => {
        if (!window.confirm("Delete this board and all of its tasks?")) return
        try {
            setDeletingId(boardId)
            setError(null)
            await api.deleteBoard(boardId, token)
            setBoards((prev) => prev.filter((board) => board._id !== boardId))
        } catch (error) {
            setError(error.message)
        } finally {
            setDeletingId(null)
        }
    }

    const hasBoards = boards.length > 0

    return (
        <div className="relative min-h-screen overflow-hidden">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#e8f3f4_0%,_#c5d9df_45%,_#a8c4ce_100%)]" />
            <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-sea/10 blur-3xl" />
            <div className="pointer-events-none absolute -right-16 bottom-10 h-64 w-64 rounded-full bg-white/40 blur-3xl" />

            <div>
                <AppHeader user={user} logout={logout}/>
            </div>

            <main className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6">
                <div className="mb-8">
                    <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                        Your boards
                    </h1>
                    <p className="mt-2 max-w-xl text-slate-600">
                        {hasBoards
                            ? `${boards.length} board${boards.length === 1 ? "" : "s"}. Open one to manage its tasks.`
                            : "Create a board for each project, then track its tasks from Todo to Done."}
                    </p>
                </div>

                <form
                    onSubmit={handleCreateBoard}
                    className="flex flex-col gap-3 rounded-2xl border border-white/60 bg-foam/90 p-4 shadow-[0_20px_50px_-28px_rgba(15,28,36,0.45)] backdrop-blur-sm sm:flex-row sm:items-center sm:p-5"
                >
                    <label htmlFor="board-title" className="sr-only">Board title</label>
                    <input
                        id="board-title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="New board title, e.g. Job hunt"
                        disabled={creating}
                        className="w-full flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-slate-400 outline-none transition focus:border-sea focus:ring-2 focus:ring-sea/20 disabled:opacity-60"
                    />
                    <button
                        type="submit"
                        disabled={creating}
                        className="rounded-lg bg-sea px-5 py-2.5 text-[15px] font-semibold text-white transition hover:bg-sea-dark focus:outline-none focus:ring-2 focus:ring-sea/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {creating ? "Creating…" : "Create board"}
                    </button>
                </form>

                {error && (
                    <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                        {error}
                    </p>
                )}

                <section className="mt-10">
                    {loading ? (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {[0, 1, 2].map((i) => (
                                <div key={i} className="h-36 animate-pulse rounded-2xl bg-white/50" />
                            ))}
                        </div>
                    ) : hasBoards ? (
                        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {boards.map((board) => (
                                <li
                                    key={board._id}
                                    className="group flex flex-col justify-between rounded-2xl border border-white/60 bg-foam/90 p-5 transition hover:border-sea/40 hover:shadow-[0_16px_40px_-24px_rgba(15,28,36,0.5)]"
                                >
                                    <Link to={`/boards/${board._id}`} className="block focus:outline-none">
                                        <h2 className="font-display text-xl font-semibold tracking-tight text-ink group-hover:text-sea">
                                            {board.title}
                                        </h2>
                                        <p className="mt-1 text-sm text-slate-500">
                                            Created {formatDate(board.createdAt)}
                                        </p>
                                    </Link>

                                    <div className="mt-6 flex items-center justify-between">
                                        <Link
                                            to={`/boards/${board._id}`}
                                            className="text-sm font-semibold text-sea hover:text-sea-dark"
                                        >
                                            Open board →
                                        </Link>
                                        <button
                                            onClick={() => handleDeleteBoard(board._id)}
                                            disabled={deletingId === board._id}
                                            className="rounded-md px-2.5 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-200 disabled:opacity-50"
                                        >
                                            {deletingId === board._id ? "Deleting…" : "Delete"}
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-slate-400/60 bg-foam/60 px-6 py-14 text-center">
                            <h2 className="font-display text-xl font-semibold text-ink">No boards yet</h2>
                            <p className="mt-2 text-slate-600">
                                Create your first board above to start adding tasks.
                            </p>
                        </div>
                    )}
                </section>
            </main>
        </div>
    )
}

export default Board
