import { QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './contexts/AuthContext'
import { NotificationProvider } from './contexts/NotificationContext'
import { queryClient } from './lib/queryClient'
import './App.css'

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <NotificationProvider>
          <div className="app">
            <h1>RentAnything Platform</h1>
            <p>State management setup complete!</p>
          </div>
        </NotificationProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App
