import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {installNativeSpeechRecognition} from './native/nativeSpeech';

installNativeSpeechRecognition();

createRoot(document.getElementById('root')!).render(<App />);
