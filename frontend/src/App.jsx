import { useEffect } from "react"
import { api } from "./api"
import { Routes, Route} from 'react-router-dom'
import Login from "./pages/Login"
import Board from "./pages/Board"
import ProtectedRoute from "./components/ProtectedRoute"
import { Navigate } from "react-router-dom"
import Register from "./pages/Register"
import Tasks from "./pages/Tasks"

const App = () => {
  return (
    <div>
      
      <Routes>
        <Route path="*" element={<Navigate to="/boards" replace/>}/>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />}/>
        <Route path="/boards" element={<ProtectedRoute>
          <div>
            <Board />
            </div>
            </ProtectedRoute>}/>
            <Route 
          path="/boards/:boardId"
          element={
            <ProtectedRoute>
              <div>
                <Tasks />
              </div>
            </ProtectedRoute>
          }
/>

      </Routes>
    </div>
  )
}

export default App;