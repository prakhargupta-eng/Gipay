import { AppRegistry } from 'react-native';
import './src/assets/Fonts/fonts.css';
import App from './App';
import { name as appName } from './app.json';

import { initFirebaseWeb } from './src/config/firebaseWeb';

initFirebaseWeb();

// Register the app
AppRegistry.registerComponent(appName, () => App);
AppRegistry.runApplication(appName, {
  initialProps: {},
  rootTag: document.getElementById('root'),
});
