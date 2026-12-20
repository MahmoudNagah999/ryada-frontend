import { RouterProvider } from 'react-router/dom'
import { createAppRouter } from '@/routes'

// One router for the whole life of the app.
const router = createAppRouter()

function App() {
  return <RouterProvider router={router} />
}

export default App
