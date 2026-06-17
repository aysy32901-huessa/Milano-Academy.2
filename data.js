// استيراد دالات التهيئة الرسمية والسريعة من سيرفرات الفايربيس
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

// بيانات قاعدة البيانات الحية الخاصة بإمبراطورية ميلانو التعليمية
const firebaseConfig = {
    apiKey: "AIzaSyA...", // المفتاح الخاص بك
    authDomain: "milano-academy.firebaseapp.com",
    databaseURL: "https://milano-academy-default-rtdb.firebaseio.com", // رابط السيرفر الحي
    projectId: "milano-academy",
    storageBucket: "milano-academy.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456:web:abcdef"
};

// تشغيل وربط السيرفر أوتوماتيكياً
const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);