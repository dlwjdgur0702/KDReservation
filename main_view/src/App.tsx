import { RouterProvider } from 'react-router-dom';
// @ts-expect-error - .jsx file import
import { router } from './router/index.jsx';

function App() {
  return <RouterProvider router={router} />;
}

export default App;
