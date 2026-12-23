export class CityAuth {
  constructor(state, notify) {
    this.state=state;
    this.notify=notify;
    this.app=null;
    this.auth=null;
    this.db=null;
  }

  async initialize() {
    const config=window.__FIREBASE_CONFIG__ || JSON.parse(localStorage.getItem("city-empire-firebase") || "null");
    if (!config) return false;
    try {
      const [{initializeApp},{getAuth,GoogleAuthProvider,onAuthStateChanged,signInWithPopup,signOut},{getFirestore,doc,getDoc,setDoc}] =
        await Promise.all([
          import("firebase/app"),
          import("firebase/auth"),
          import("firebase/firestore")
        ]);
      this.app=initializeApp(config);
      this.auth=getAuth(this.app);
      this.db=getFirestore(this.app);
      this.GoogleAuthProvider=GoogleAuthProvider;
      this.signInWithPopup=signInWithPopup;
      this.signOut=signOut;
      this.doc=doc;
      this.getDoc=getDoc;
      this.setDoc=setDoc;
      onAuthStateChanged(this.auth, async (user)=>{
        if (!user) return;
        await this.loadUserSave(user.uid);
      });
      return true;
    } catch (error) {
      this.notify("Firebase yapılandırması açılamadı.");
      return false;
    }
  }

  async signIn() {
    if (!this.auth) {
      this.notify("Google giriş için Firebase yapılandırması gerekli.");
      return;
    }
    try {
      const provider=new this.GoogleAuthProvider();
      const result=await this.signInWithPopup(this.auth,provider);
      await this.loadUserSave(result.user.uid);
      this.notify(`${result.user.displayName || "Oyuncu"} hesabıyla giriş yapıldı.`);
    } catch {
      this.notify("Google giriş işlemi iptal edildi.");
    }
  }

  async signOutUser() {
    if (!this.auth) return;
    await this.signOut(this.auth);
  }

  async saveUserSave(uid) {
    if (!this.db) return;
    await this.setDoc(this.doc(this.db,"cityEmpireSaves",uid),this.state.snapshot(),{merge:true});
  }

  async loadUserSave(uid) {
    if (!this.db) return;
    const snap=await this.getDoc(this.doc(this.db,"cityEmpireSaves",uid));
    if (snap.exists()) {
      this.state.load(snap.data().saveJson || JSON.stringify(snap.data()));
      this.notify("Buluttan şehir kaydı yüklendi.");
    }
  }
}
