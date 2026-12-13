const AppHeader = ({user, logout}) => {
    return (
        <header className="relative border-b border-white/50 bg-foam/70 backdrop-blur-sm">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
                    <span className="font-display text-2xl font-bold tracking-tight text-ink">
                        Zenspace
                    </span>
                    <div className="flex items-center gap-3 sm:gap-4">
                        {user?.name && (
                            <span className="hidden text-sm text-slate-600 sm:inline">
                                Signed in as <span className="font-semibold text-ink">{user.name}</span>
                            </span>
                        )}
                        <button
                            onClick={logout}
                            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-sea/30"
                        >
                            Log out
                        </button>
                    </div>
                </div>
            </header>
    )
}

export default AppHeader