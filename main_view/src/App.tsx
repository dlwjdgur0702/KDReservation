import { RouterProvider } from 'react-router-dom';
import { CookiesProvider } from 'react-cookie';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
// @ts-expect-error - .jsx file import
import { router } from './router/index.jsx';
// @ts-expect-error - .jsx file import
import AuthInitializer from './components/auth/AuthInitializer.jsx';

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
