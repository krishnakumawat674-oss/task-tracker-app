import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { api } from "../api"
import { useAuth } from "../AuthContext"

const Register = () => {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const navigate = useNavigate()
    const { login } = useAuth()

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!name.trim() || !email.trim() || !password.trim()) {
            setError('Please fill in all fields')
            return
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters')
            return
        }

        try {
            setLoading(true)
            setError(null)
            const data = await api.register(name.trim(), email.trim(), password)
            login(data.user, data.token)
            navigate('/boards')
        } catch (error) {
            setError(error.message)
        } finally {
            setLoading(false)
        }
    }

    const inputClass =
        "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-slate-400 outline-none transition focus:border-sea focus:ring-2 focus:ring-sea/20"

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
            {/* soft atmosphere background */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#e8f3f4_0%,_#c5d9df_45%,_#a8c4ce_100%)]" />
            <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-sea/10 blur-3xl" />
            <div className="pointer-events-none absolute -right-16 bottom-10 h-64 w-64 rounded-full bg-white/40 blur-3xl" />

            <div className="relative w-full max-w-md">
                <div className="mb-8 text-center">
                    <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
                        ZenSpace
                    </h1>
                    <p className="mt-2 text-base text-slate-600">
                        Create your account to get started
                    </p>
                </div>

                <div className="rounded-2xl border border-white/60 bg-foam/90 p-6 shadow-[0_20px_50px_-24px_rgba(15,28,36,0.45)] backdrop-blur-sm sm:p-8">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <label className="flex flex-col gap-1.5">
                            <span className="text-sm font-medium text-slate-700">Name</span>
                            <input
                                className={inputClass}
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Your name"
                                autoComplete="name"
                                disabled={loading}
                            />
                        </label>

                        <label className="flex flex-col gap-1.5">
                            <span className="text-sm font-medium text-slate-700">Email</span>
                            <input
                                className={inputClass}
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                autoComplete="email"
                                disabled={loading}
                            />
                        </label>

                        <label className="flex flex-col gap-1.5">
                            <span className="text-sm font-medium text-slate-700">Password</span>
                            <input
                                className={inputClass}
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="At least 6 characters"
                                autoComplete="new-password"
                                disabled={loading}
                            />
                        </label>

                        {error && (
                            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="mt-1 w-full rounded-lg bg-sea px-4 py-2.5 text-base font-semibold text-white transition hover:bg-sea-dark focus:outline-none focus:ring-2 focus:ring-sea/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? 'Creating account…' : 'Create account'}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-slate-600">
                        Already have an account?{' '}
                        <Link to="/login" className="font-semibold text-sea hover:text-sea-dark hover:underline">
                            Login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Register
