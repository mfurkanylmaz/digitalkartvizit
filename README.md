# Dijital Kartvizit – Mevlüt Furkan Yılmaz

GEP1316 Ödev 5 ve Ödev 6 kapsamında hazırlanmış kişisel tanıtım sayfası.

## Dosyalar
- `index.html` – Sayfa yapısı
- `style.css` – Renk paleti (aydınlık ve karanlık tema), yerleşim ve `@media` kuralları
- `script.js` – Etkileşimler (Ödev 6)
- `img/profil.svg` – Profil simgesi

## Etkileşimler (Ödev 6)
1. **Karanlık/aydınlık mod:** Tercih tarayıcıda (`localStorage`) hatırlanır.
2. **Form doğrulama:** Boş alan, geçersiz e-posta, kısa mesaj ve aydınlatma onayı kontrol edilir.
3. **Günün finans terimi:** Düğmeye her basışta rastgele yeni bir terim ve sayaç.

## Güvenlik ve gizlilik
- Kullanıcı girdileri sayfaya yalnızca `textContent` ile yazılır (XSS'e karşı).
- Formda yalnızca ad, e-posta ve mesaj istenir; KVKK aydınlatma metni ve onay kutusu vardır.
- Form verisi hiçbir yere gönderilmez ve tarayıcıda saklanmaz.

## Görüntüleme
`index.html` dosyasını tarayıcıda açın.
