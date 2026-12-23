import { BrowserRouter } from 'react-router';
import { AuthProvider } from './context/AuthContext';
import { ComplaintsProvider } from './context/ComplaintsContext';
import { AppRoutes } from './routes/AppRoutes';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ComplaintsProvider>
          <AppRoutes />
        </ComplaintsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
