import { createContext, useState,useContext } from "react";

const AuthContext = createContext();

const AuthProvider = ({children}) => {
    const [user, setUser] = useState( () => {
        const saved = localStorage.getItem('user')
        return saved ? JSON.parse(saved) : null
 } )
    const [token, setToken] = useState(localStorage.getItem('token') || null)

    const login = (user, token) => {
        setUser(user)
        setToken(token)
        localStorage.setItem('user', JSON.stringify(user))
        localStorage.setItem('token', token)
    }

    const logout = () => {
        setUser(null)
        setToken(null)
        localStorage.removeItem('user')
        localStorage.removeItem('token')
    }

  return <AuthContext.Provider value={{user, token, login, logout}}>
        {children}
    </AuthContext.Provider>
}

const useAuth = () => {
    const context = useContext(AuthContext)
    if(!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

export { AuthProvider, useAuth }    