import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ViewStateProvider } from '@/contexts/ViewStateContext'
import { TasksProvider } from '@/contexts/TasksContext'
import { MainLayout } from '@/components/layout'
import { ViewShell, TaskEditPage, SettingsPage } from '@/pages'

export default function App() {
  return (
    <BrowserRouter>
      <ViewStateProvider>
        <TasksProvider>
          <MainLayout>
            <Routes>
              <Route path="/" element={<Navigate to="/today" replace />} />
              <Route path=":view" element={<ViewShell />}>
                <Route path="tasks/:id" element={<TaskEditPage />} />
              </Route>
              <Route path="list/:listId" element={<ViewShell />}>
                <Route path="tasks/:id" element={<TaskEditPage />} />
              </Route>
              <Route path="tag/:tagId" element={<ViewShell />}>
                <Route path="tasks/:id" element={<TaskEditPage />} />
              </Route>
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/today" replace />} />
            </Routes>
          </MainLayout>
        </TasksProvider>
      </ViewStateProvider>
    </BrowserRouter>
  )
}
