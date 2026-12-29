import { registerRootComponent } from 'expo';
import './docs/config.js';
import App from './src/App';
import { setup } from './src/native';
setup();
registerRootComponent(App);
