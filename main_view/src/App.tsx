import { RouterProvider } from 'react-router-dom';
import { CookiesProvider } from 'react-cookie';
// @ts-expect-error - .jsx file import
import { router } from './router/index.jsx';
// @ts-expect-error - .jsx file import
import AuthInitializer from './components/auth/AuthInitializer.jsx';

function App() {
  return (
    <CookiesProvider defaultSetOptions={{ path: '/' }}>
      {/* <AuthInitializer /> */}
      <RouterProvider router={router} />
    </CookiesProvider>
  );
}

export default App;
