# Küfür çetelesi

Tunahan, Çağrı ve Ali'nin küfretmeme yarışı. Site GitHub Pages'te durur, skorlar Firebase Realtime Database'de tutulur.

## Bir kerelik kurulum

1. [Firebase konsolunda](https://console.firebase.google.com) ücretsiz bir proje aç. Analytics gerekmez.
2. **Realtime Database > Create Database** de (**Firestore değil**, o ayrı bir ürün), bölge olarak Belçika'yı (europe-west1), mod olarak **locked mode**'u seç.
3. En az 12 karakterlik bir grup kodu belirle. Harf, rakam, `-` ve `_` kullanılabilir. **Kodu bu depoya yazma**, depo herkese açık.
4. `firebase-rules.json` içeriğini Realtime Database'in **Rules** sekmesine yapıştır, oradaki `GRUP_KODU` yerine kendi kodunu yaz ve **Publish** de.
5. **Data** sekmesindeki `https://...firebasedatabase.app` adresini `index.html` içindeki `DB_URL` satırına yaz. Bu adres gizli değildir.
6. GitHub'da **Settings > Pages > Deploy from a branch**, `main` ve `/ (root)` seç.

Arkadaşlarına şu biçimde link at, kodu elle yazmaları gerekmez:
`https://alitekce2005.github.io/kufur_sayaci/#kod=GRUP_KODU`

## Bilgisayarda denemek

`node server.js` ile, `DB_URL` boşken. Kayıtlar `data.json` dosyasına yazılır ve GitHub'a gitmez.
