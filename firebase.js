import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

/* >>> Thay khối này bằng firebaseConfig bạn copy từ Firebase Console <<< */
const firebaseConfig = {
  apiKey: "AIzaSyB3VmJfoRUMSglppqO4ysNehcRA_2JNA5Y",
  authDomain: "vocabmaster-f87ca.firebaseapp.com",
  projectId: "vocabmaster-f87ca",
  storageBucket: "vocabmaster-f87ca.firebasestorage.app",
  messagingSenderId: "971729305859",
  appId: "1:971729305859:web:18fef4a023bf9ff309e936",
  measurementId: "G-FJNKG50B95"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const userDoc = () => doc(db, "users", auth.currentUser.uid);

window.VMCloud = {
  user: () => auth.currentUser,

  login: async () => {
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (e) {
      window.VMApp.toast("Đăng nhập thất bại: " + (e.code || e.message));
    }
  },

  logout: () => signOut(auth),

  // Lưu toàn bộ state dưới dạng chuỗi JSON (tránh giới hạn mảng lồng nhau của Firestore)
  push: (state) => setDoc(userDoc(), {
    data: JSON.stringify(state),
    updatedAt: state.updatedAt || Date.now()
  }),

  pull: async () => {
    const snap = await getDoc(userDoc());
    if (!snap.exists()) return null;
    const d = snap.data();
    return { state: JSON.parse(d.data), updatedAt: d.updatedAt || 0 };
  }
};

onAuthStateChanged(auth, async (user) => {
  window.VMApp.onAuth();            // vẽ lại nút Đăng nhập / Đăng xuất
  if (!user) return;
  try {
    const cloud = await window.VMCloud.pull();
    window.VMApp.merge(cloud);      // so sánh thời gian, lấy bản mới hơn
  } catch (e) {
    window.VMApp.toast("Không đồng bộ được: " + (e.code || e.message));
  }
});
