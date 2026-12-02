// script.js – Dijital kartvizit etkileşimleri
// 1) Karanlık/aydınlık mod  2) Form doğrulama ve güvenli gönderim  3) Günün finans terimi

// ======================================================================
// 1) KARANLIK / AYDINLIK MOD
// ======================================================================

const temaDugmesi = document.getElementById("tema-dugmesi");
const TEMA_ANAHTARI = "kartvizit-tema"; // Tercihin tarayıcıda saklandığı anahtar adı

// Verilen temayı sayfaya uygular: <html> etiketine data-tema yazar, düğmenin
// yazısını ve ekran okuyucular için aria-pressed durumunu buna göre değiştirir.
function temayiUygula(tema) {
  const karanlikMi = tema === "karanlik";
  if (karanlikMi) {
    document.documentElement.setAttribute("data-tema", "karanlik");
  } else {
    document.documentElement.removeAttribute("data-tema");
  }
  temaDugmesi.textContent = karanlikMi ? "Aydınlık mod" : "Karanlık mod";
  temaDugmesi.setAttribute("aria-pressed", String(karanlikMi));
}

// Düğmeye her basıldığında temayı tersine çevirir ve seçimi tarayıcıya kaydeder.
// Sakladığımız tek şey "karanlik" ya da "aydinlik" kelimesidir; kişisel veri değildir.
function temayiDegistir() {
  const simdikiTema = document.documentElement.getAttribute("data-tema");
  const yeniTema = simdikiTema === "karanlik" ? "aydinlik" : "karanlik";
  temayiUygula(yeniTema);
  try {
    localStorage.setItem(TEMA_ANAHTARI, yeniTema);
  } catch (hata) {
    // Gizli sekmede localStorage kapalı olabilir; tema yine de çalışır, sadece hatırlanmaz.
  }
}

// Sayfa açılırken daha önce seçilmiş tema varsa onu, yoksa aydınlık temayı yükler.
function kayitliTemayiYukle() {
  let kayitliTema = null;
  try {
    kayitliTema = localStorage.getItem(TEMA_ANAHTARI);
  } catch (hata) {
    kayitliTema = null;
  }
  temayiUygula(kayitliTema === "karanlik" ? "karanlik" : "aydinlik");
}

temaDugmesi.addEventListener("click", temayiDegistir);
kayitliTemayiYukle();

// ======================================================================
// 2) FORM DOĞRULAMA VE GÜVENLİ GÖNDERİM
// ======================================================================

const form = document.getElementById("iletisim-formu");
const adAlani = document.getElementById("ad");
const epostaAlani = document.getElementById("eposta");
const mesajAlani = document.getElementById("mesaj");
const onayKutusu = document.getElementById("onay");
const durumYazisi = document.getElementById("form-durum");
const onizlemeKutusu = document.getElementById("onizleme-kutu");
const onizlemeYazisi = document.getElementById("onizleme");

// E-postada boşluk olmamalı, tek bir @ olmalı ve @'ten sonra nokta ile ayrılmış
// bir alan adı (en az 2 harfli uzantı) gelmeli. "ali@" ya da "ali@site" geçmez.
function epostaGecerliMi(eposta) {
  const kalip = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return kalip.test(eposta);
}

// Alanı hatalı olarak işaretler ve altına ne yapılması gerektiğini söyleyen mesajı yazar.
// Mesaj textContent ile yazıldığı için HTML olarak çalıştırılmaz.
function hataGoster(alan, mesaj) {
  const hataKutusu = document.getElementById(alan.id + "-hata");
  hataKutusu.textContent = mesaj;
  alan.setAttribute("aria-invalid", "true");
}

// Alandaki hata işaretini ve mesajını siler.
function hatayiTemizle(alan) {
  const hataKutusu = document.getElementById(alan.id + "-hata");
  hataKutusu.textContent = "";
  alan.removeAttribute("aria-invalid");
}

// Dört kontrolü sırayla yapar: ad, e-posta, mesaj ve aydınlatma onayı.
// Hepsi geçerliyse true döner; değilse ilk hatalı alana imleci taşır ve false döner.
function formuDogrula() {
  const ad = adAlani.value.trim();
  const eposta = epostaAlani.value.trim();
  const mesaj = mesajAlani.value.trim();
  let ilkHataliAlan = null;

  if (ad === "") {
    hataGoster(adAlani, "Lütfen adınızı yazın.");
    ilkHataliAlan = ilkHataliAlan || adAlani;
  } else if (ad.length < 2) {
    hataGoster(adAlani, "Adınız en az 2 harf olmalı.");
    ilkHataliAlan = ilkHataliAlan || adAlani;
  } else {
    hatayiTemizle(adAlani);
  }

  if (eposta === "") {
    hataGoster(epostaAlani, "Lütfen e-posta adresinizi yazın.");
    ilkHataliAlan = ilkHataliAlan || epostaAlani;
  } else if (!epostaGecerliMi(eposta)) {
    hataGoster(epostaAlani, "E-posta adresi eksik görünüyor. ad@ornek.com biçiminde yazın.");
    ilkHataliAlan = ilkHataliAlan || epostaAlani;
  } else {
    hatayiTemizle(epostaAlani);
  }

  if (mesaj.length < 10) {
    hataGoster(mesajAlani, "Mesajınız en az 10 karakter olmalı.");
    ilkHataliAlan = ilkHataliAlan || mesajAlani;
  } else {
    hatayiTemizle(mesajAlani);
  }

  if (!onayKutusu.checked) {
    hataGoster(onayKutusu, "Göndermeden önce aydınlatma metnini okuduğunuzu işaretleyin.");
    ilkHataliAlan = ilkHataliAlan || onayKutusu;
  } else {
    hatayiTemizle(onayKutusu);
  }

  if (ilkHataliAlan !== null) {
    ilkHataliAlan.focus();
    return false;
  }
  return true;
}

// Gönder'e basılınca sayfanın yenilenmesini durdurur ve formu doğrular.
// Form geçerliyse kullanıcının mesajını textContent ile önizlemede gösterir ve formu temizler.
// Veriler hiçbir yere gönderilmez ve tarayıcıda saklanmaz.
function formGonderildi(olay) {
  olay.preventDefault();
  durumYazisi.classList.remove("hata-durum");

  if (!formuDogrula()) {
    durumYazisi.textContent = "Formda düzeltilmesi gereken alanlar var.";
    durumYazisi.classList.add("hata-durum");
    onizlemeKutusu.hidden = true;
    return;
  }

  const ad = adAlani.value.trim();
  durumYazisi.textContent = "Teşekkürler " + ad + ", mesajınız alındı.";
  onizlemeYazisi.textContent = mesajAlani.value.trim(); // innerHTML değil: girdi metin olarak kalır
  onizlemeKutusu.hidden = false;
  form.reset();
}

form.addEventListener("submit", formGonderildi);

// Kullanıcı hatalı bir alanı düzeltirken hata mesajı hemen kalksın diye
// her alan değiştiğinde yalnızca o alanın hatası temizlenir.
[adAlani, epostaAlani, mesajAlani, onayKutusu].forEach(function (alan) {
  alan.addEventListener("input", function () {
    if (alan.getAttribute("aria-invalid") === "true") {
      hatayiTemizle(alan);
    }
  });
});

// ======================================================================
// 3) GÜNÜN FİNANS TERİMİ
// ======================================================================

const terimler = [
  { ad: "Sharpe Oranı", tanim: "Bir yatırımın risksiz getirinin üzerindeki getirisinin, oynaklığına (standart sapmasına) bölünmesiyle bulunur; birim risk başına kazancı gösterir." },
  { ad: "İç Kontrol", tanim: "Bir şirketin varlıklarını korumak, kayıtların doğruluğunu sağlamak ve kurallara uyulmasını güvenceye almak için kurduğu süreçlerin bütünüdür." },
  { ad: "Getiri Eğrisi", tanim: "Aynı kredi kalitesindeki tahvillerin faizlerini vadelerine göre gösteren eğridir; ters dönmesi çoğu zaman resesyon habercisi sayılır." },
  { ad: "Likidite Riski", tanim: "Bir varlığın değerini kaybetmeden hızla nakde çevrilememesi ya da kısa vadeli borçların ödenememesi riskidir." },
  { ad: "Etkin Sınır", tanim: "Markowitz modelinde, her risk düzeyi için ulaşılabilecek en yüksek beklenen getiriyi veren portföylerin oluşturduğu eğridir." },
  { ad: "Akıllı Sözleşme", tanim: "Blokzincir üzerinde çalışan ve önceden belirlenen koşullar gerçekleştiğinde kendiliğinden işleyen programdır." },
  { ad: "Spread (Faiz Farkı)", tanim: "İki tahvilin getirisi arasındaki farktır; örneğin Fransa-Almanya farkı, piyasanın Fransa'ya biçtiği ek riski gösterir." },
];

const terimDugmesi = document.getElementById("terim-dugmesi");
const terimAdi = document.getElementById("terim-ad");
const terimTanimi = document.getElementById("terim-tanim");
const terimSayaci = document.getElementById("terim-sayac");
let gosterilenSira = 0;   // Şu an ekrandaki terimin listedeki sırası
let gorulenSiralar = [0]; // Bu ziyarette görülen farklı terimlerin sıraları

// Listeden rastgele bir terim seçer; aynı terim art arda gelirse yeniden seçer.
// Terimi ekrana yazar; daha önce görülmemişse sayaca ekler ve kaç farklı terim görüldüğünü yazar.
function yeniTerimGoster() {
  let yeniSira = Math.floor(Math.random() * terimler.length);
  while (yeniSira === gosterilenSira) {
    yeniSira = Math.floor(Math.random() * terimler.length);
  }
  gosterilenSira = yeniSira;
  if (!gorulenSiralar.includes(yeniSira)) {
    gorulenSiralar.push(yeniSira);
  }

  terimAdi.textContent = terimler[yeniSira].ad;
  terimTanimi.textContent = terimler[yeniSira].tanim;
  if (gorulenSiralar.length === terimler.length) {
    terimSayaci.textContent = "Tebrikler, " + terimler.length + " terimin hepsini gördünüz.";
  } else {
    terimSayaci.textContent = "Bu ziyarette " + gorulenSiralar.length + " / " + terimler.length + " terim öğrendiniz.";
  }
}

terimDugmesi.addEventListener("click", yeniTerimGoster);
