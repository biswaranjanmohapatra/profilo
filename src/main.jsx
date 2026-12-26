import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/index.css';

const container = document.getElementById('root');
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// The build writes the finished HTML into the page; during development it is empty.
if (container.firstElementChild) hydrateRoot(container, app);
else createRoot(container).render(app);
