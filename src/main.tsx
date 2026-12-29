import {createRoot} from 'react-dom/client';
import {initAutoUpdater} from './game/autoUpdater';
import App from './App.tsx';
import './index.css';

initAutoUpdater();

createRoot(document.getElementById('root')!).render(<App />);
