# Küfür çetelesi

Tunahan, Çağrı ve Ali'nin küfretmeme yarışı. Site GitHub Pages'te durur, skorlar Firebase Realtime Database'de tutulur.

## Bir kerelik kurulum

1. [Firebase konsolunda](https://console.firebase.google.com) ücretsiz bir proje aç. Analytics gerekmez.
2. **Realtime Database > Create Database** de (**Firestore değil**, o ayrı bir ürün), bölge olarak Belçika'yı (europe-west1), mod olarak **locked mode**'u seç.
3. `firebase-rules.json` içeriğini Realtime Database'in **Rules** sekmesindeki her şeyin yerine yapıştır ve **Publish** de.
4. **Data** sekmesindeki `https://...firebasedatabase.app` adresini `index.html` içindeki `DB_URL` satırına yaz. Bu adres gizli değildir.
5. GitHub'da **Settings > Pages > Deploy from a branch**, `main` ve `/ (root)` seç.

Site: https://alitekce2005.github.io/kufur_sayaci/

Şifre yoktur: siteyi bulan herkes skorları görebilir ve kayıt ekleyebilir.

## Bilgisayarda denemek

`node server.js` ile, `DB_URL` boşken. Kayıtlar `data.json` dosyasına yazılır ve GitHub'a gitmez.
