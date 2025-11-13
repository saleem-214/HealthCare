importScripts('https://www.gstatic.com/firebasejs/9.22.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyCemLhDUq0aiijZa0zmM3cIlMrTcqwDXHE",
  authDomain: "healthcare-web-57197.firebaseapp.com",
  projectId: "healthcare-web-57197",
  storageBucket: "healthcare-web-57197.appspot.com",
  messagingSenderId: "26103932920",
  appId: "1:26103932920:web:781b66dba00040bdcf180d"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[Service Worker] Background message:', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/pr.jpg'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
