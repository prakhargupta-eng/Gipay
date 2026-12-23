importScripts('https://www.gstatic.com/firebasejs/10.9.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.9.0/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: "AIzaSyCXmej1n9qeHBK9ah-hpSo7HN1Nl08USBU",
  authDomain: "gigpay-5dc4c.firebaseapp.com",
  projectId: "gigpay-5dc4c",
  storageBucket: "gigpay-5dc4c.firebasestorage.app",
  messagingSenderId: "638019750272",
  appId: "1:638019750272:web:96780e4a208bcc06fb1965",
  measurementId: "G-4Y7NK009GW"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification?.title || 'Notification';
  const notificationOptions = {
    body: payload.notification?.body || '',
    icon: '/favicon.ico',
    data: payload.data
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
