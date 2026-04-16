import { RouterProvider } from 'react-router-dom';
import { CookiesProvider } from 'react-cookie';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { router } from './router/index.jsx';
import AuthInitializer from './components/auth/AuthInitializer.jsx'

function App() {
  return (
    <CookiesProvider defaultSetOptions={{ path: '/' }}>
      <AuthInitializer />
      <RouterProvider router={router} />
      <ToastContainer />
    </CookiesProvider>
  );
}

export default App;
