# Computer Programming II (Python, Colab-temelli)
**Kurum / Bölüm:** İstanbul Sağlık ve Teknoloji Üniversitesi (İSTÜN) — Mekatronik Mühendisliği
**Dönem:** Spring 2026-27 · **Süre:** 14 hafta — **5 saat/hafta**
**Format:** Google Colab notebook'ları (`notebooks/Week_01.ipynb`–`Week_14.ipynb`) + **PyQuest Arena** (`pyquest/cp2/`)
**Ön koşul & CP1 Tanı Testi (Diagnostic):** CP1 (Computer Programming I). Hafta 1'de PyQuest Arena üzerinden CP1 ön koşul tanı testi (Placement Diagnostic) uygulanır; eksik görülen CP1 becerileri (döngüler, listeler, sözlükler, temel fonksiyonlar, kapsam, `try/except`) için PyQuest CP1 Review Mode yönlendirmesi yapılır.

## 🎯 CORE MASTERY: "Build a clean, understandable, testable engineering Python program"
> **Functional Decomposition — the Pipeline Mindset.** Given an engineering problem,
> the student can split it into a small set of focused, pure, testable helper functions,
> wire them into a pipeline (read → clean → process → output) with a thin `main()`,
> and verify each piece independently with `assert`.
>
> Every week teaches new *tools* (dicts, CSV, numpy, matplotlib) always in
> service of this ONE skill. The weekly question is always:
> **"How does this tool become a stage in my decomposed pipeline?"**

## Haftalık çalışma düzeni (5 saat/hafta) ve Değerlendirme
Her hafta 5 saatlik ders üç blok halinde yürütülür: **~2 saat ders + 1.5 saat PyQuest + 1.5 saat proje**:
- **Web dersi & Colab notebook'u (`w1/`–`w14/`, `notebooks/Week_01.ipynb`–`Week_14.ipynb`):** ~2 saatlik ders rehberi, `Minimum Route` odak listesi, çalışır örnekler ve isteğe bağlı ek alıştırmalar (açık çalışma materyali).
- **PyQuest CP2 (`pyquest/cp2/` — Hafta 1–14 tam kapsam):** Haftalık 4 parçalı pratik (`CORE`, `PRACTICE`, `CHALLENGE`, `CHECKPOINT`) ve CP1 Review Mode. **`CORE` + Haftalık Checkpoint birlikte 1.5 saatlik blok içine sığar**; `PRACTICE` ve `CHALLENGE` isteğe bağlı pekiştirmedir.
- **Değerlendirme (`index.html` ve `syllabus.html` ile uyumlu):** **Vize (Hafta 1–7)**, **Final (Hafta 1–14)** ve 12 mühendislik projesi arasından rastgele çekilen notlandırılan **Dönem Projesi**:
  - **Haftalık proje adımları (%30):** Bir sonraki derse kadar PyQuest üzerinde öğrencinin kendi veri setiyle doğrulanır.
  - **Rastgele sınıf içi demolar (%30):** Her hafta rastgele seçilen öğrencilerle 3–4 dakikalık canlı kod kontrolü.
  - **Final canlı sunumu (%40 — zorunlu geçme koşulu):** Vize haftası ve 14. haftada yeni veri seti üzerinde canlı çalıştırma ve anlık kod değişikliği. *Final canlı sunumundan geçmeden projeden geçilemez.* (Haftalık web dersleri ve Colab notebook alıştırmaları notlandırılmayan çalışma materyalidir.)

## CP2 hedefleri
- Fonksiyonel tasarım (modülerlik) — **THE core skill**
- Veri okuma/temizleme/çizdirme — pipeline stages
- Basit test kültürü (assert tabanlı) — pipeline verification
- Parametreleşme (notebook başında "ayar hücresi") — pipeline configuration
- `numpy` ile vektörel/verimli hesap (Hafta 07 — CP1 Hafta 13 girişinin devamı) — pipeline compute stage
- Mekatronik mühendisliği bağlamı: sensör logları, motor/aktüatör telemetrisi, kalibrasyon tabloları ve sinyal filtreleme boru hatları

## Colab pratikleri
- Veri dosyaları: repo'dan indirme (`wget/curl`) veya Drive
- "CLI yerine": notebook başında `CONFIG` hücresi (DATA_URL, window_size, threshold vs.)
- Çıktı standardı: CSV/JSON + plot + kısa rapor hücresi

---

## 14 Haftalık Konu Planı (CP2)

### PHASE 1: From Code to Clean Code (Week 1)
*"Refactoring is the first step toward decomposition"*

#### Week 01 — From Working to Clean: The Refactoring Mindset
**Core mastery link:** Before you can decompose, you must learn to see structure in messy code. Refactoring teaches you to RENAME, EXTRACT, SIMPLIFY, DOCUMENT.
- CP1 tanı testi (PyQuest Placement Diagnostic) + CP1 hızlı tekrar + refactor kavramı
- The Four Moves: RENAME, EXTRACT, SIMPLIFY, DOCUMENT
- Code smell catalogue + `CONFIG` hücresi paterni
- Lab: CP1 sensör/sıcaklık alarm mini kodunu `CONFIG` hücresi ve 4 refactor hamlesiyle daha temiz yazma
- Check: refactor checklist

### PHASE 2: The Decomposition Recipe (Weeks 2-3)
*"The core skill: break problems into small, testable functions"*

#### Week 02 — Functions with Superpowers
**Core mastery link:** Functions are the building blocks of decomposition. Master argument patterns and docstrings to make each function a reliable, documented unit.
- Fonksiyonlar (ileri): varsayılan argüman, named args, mutable default trap (`None` sentinel)
- Açık docstring yazma: girdi, davranış, dönüş değeri ve birimler (`help()`, `__doc__`; Google stili isteğe bağlı şablon)
- Lab: küçük mekatronik/sensör yardımcı fonksiyon seti
- Check: docstring + `assert` test

#### Week 03 — The Decomposition Recipe: Divide & Conquer
**Core mastery link:** THIS IS THE CORE WEEK. The design-before-code recipe: READ → DECOMPOSE → NAME → CONTRACT → DRAW → CODE, wired by a thin orchestration `main()`.
- Modüler düşünme: "böl ve birleştir"
- Dependency graphs, I/O contracts
- Bottom-up implementation (leaf nodes first)
- Lab: tek mekatronik/sensör doğrulama problemini odaklı yardımcı fonksiyonlara bölme (genellikle 4–7 fonksiyon; sayı tutturmak için yapay bölme yok)
- Check: bağımlılık kontrolü, global state audit

### PHASE 3: Data Tools for Your Pipeline (Weeks 4-5)
*"These tools become stages in your decomposed pipeline"*

#### Week 04 — dict as a Pipeline Tool: Counters, Histograms & Lookups
**Core mastery link:** Dicts are the Swiss army knife of data processing pipelines. Counter → histogram → lookup are three reusable pipeline patterns.
- `dict` derinleşme: sayaç, histogram, hızlı anahtar tabanlı lookup (hash tablosu ve Big-O ayrıntısı DSA Hafta 8'de), nested dicts, dict comprehensions
- Lab: sensör/arıza log verisinden sayaç + histogram + lookup boru hattı üretme (decomposed pipeline)
- Check: doğrulama testleri

#### Week 05 — Reading the World: CSV/JSON as Pipeline Input
**Core mastery link:** Every pipeline starts with reading data. CSV/JSON are how real-world data arrives. Schema validation is the first pipeline stage.
- CSV/JSON okuma-yazma
- Veri sözleşmesi (schema): kolonlar, tipler, fiziksel aralıklar
- Lab: sensör telemetri CSV/JSON verisini doğrulayan schema fonksiyonu (as pipeline stage)
- Check: schema testleri

### PHASE 4: Processing Stages (Weeks 6-7)
*"These are the transformation stages in your pipeline"*

#### Week 06 — Clean Stage: Data Cleaning & Normalization
**Core mastery link:** Real data is messy. The "clean" stage handles missing values, hardware sentinels, physical bounds, and simple min-max scaling — without mutating input data.
- Çekirdek (CORE): eksik değerler (`None`, `NaN`, `-999.0`), fiziksel sınırlar, saf `forward_fill` / filtreleme, sıfır-aralık korumalı min-max ölçekleme
- İsteğe bağlı genişletme (Optional/Challenge): IQR, z-score ve doğrusal ara değerleme (interpolation)
- Lab: gürültülü sensör verisi temizleme pipeline'ı (decomposed: validate → filter → normalize)
- Check: edge-case testleri

#### Week 07 — Compute Stage: numpy for Efficient Processing
**Core mastery link:** When your pipeline processes large data, numpy replaces loops with vectorized operations — same logic, faster execution.
- `numpy` giriş/pekiştirme (CP1 Hafta 13 devamı): görsel scalar/1D/2D şekil (`.shape`), vectorization, boolean mask, `axis=0` vs `axis=1` (broadcasting / kayan pencere isteğe bağlı)
- Lab: sensör sinyallerinde loop vs numpy kıyas fikri (basit)
- Check: doğru sonuç testi (`np.allclose`)

### PHASE 5: Output & Verification (Weeks 8-9)
*"The final pipeline stages: visualize and verify"*

#### Week 08 — Present Stage: matplotlib for Pipeline Output
**Core mastery link:** A pipeline's output often includes clear engineering figures. matplotlib is how you present processed data clearly.
- `matplotlib` temel mühendislik grafikleri (`fig, ax = plt.subplots()`, çizgi/saçılım, başlık, birimli eksenler, lejant, eşik çizgisi; alt grafik ve histogram isteğe bağlı pratik)
- Lab: ölçüm verisi çizimleri + karşılaştırmalı plot
- Check: plot + çıktı dosyası

#### Week 09 — Verify Stage: Testing Your Pipeline
**Core mastery link:** Every function in your pipeline needs verification. Assert-based testing ensures each stage produces correct output.
- Test yaklaşımı: normal, sınır, hatalı girdi, ondalık tolerans (`math.isclose`) ve açık istisna testleri (değişmezlik/aşama testleri pratik; test runner challenge)
- Lab: "expected output" üretme per pipeline stage
- Check: test coverage kontrol listesi

### PHASE 6: Scaling Your Pipeline (Weeks 10-11)
*"Make your decomposed solution faster and more organized"*

#### Week 10 — Measuring Your Pipeline: Empirical Performance
**Core mastery link:** Decomposition makes it easy to find bottlenecks — measure each function empirically with `time.perf_counter()` and verify correctness after speeding up. (Formal Big-O theory is left for DSA.)
- Ampirik performans ölçümü: `time.perf_counter()`, tekrarlı denemeler, aşama profilleme, iki çözümü karşılaştırma ve sezgisel ikiye katlama kontrolü
- Lab: iki çözümü karşılaştırma (per-function profiling) + doğruluk testi
- Check: küçük performans raporu hücresi

#### Week 11 — Organizing Your Pipeline: Project Structure
**Core mastery link:** When your pipeline grows, functions move into separate `.py` files. Plain modules and clean imports organize your decomposed solution.
- Çekirdek (CORE): tek `.py` modülü, açık `import`, `main.py`, basit klasör düzeni ve `if __name__ == "__main__":` koruması
- İsteğe bağlı genişletme (Optional/Challenge): `sys.path`, `importlib.reload`, `__init__.py` paket dışa aktarımı ve döngüsel importlar
- Lab: helper fonksiyonları ayrı dosyadan import
- Check: import çalışırlığı

### PHASE 7: Guided Synthesis Case Study & Final Delivery (Weeks 12-14)
*"See how Weeks 1–11 fit together in a worked classroom case study, then deliver your own assigned semester project"*

#### Week 12 — Guided Synthesis Case Study: Sensor Log Analyzer (Build)
**Core mastery link:** Instructor-guided walkthrough showing how Weeks 1–11 connect end-to-end (separate from your single assigned semester project).
- Clean + normalize + summary (rehberli örnek akış)
- Plot üret ve temiz veri + rapor dışa aktar
- Kendi dönem projenizin aynı entegrasyon aşamasını tamamlayın

#### Week 13 — Guided Synthesis Case Study: Extend & Harden
**Core mastery link:** Extend the worked Sensor Log Analyzer via `CONFIG` without breaking earlier stages, then apply the same discipline to your own semester project.
- Parametreleşme (`CONFIG` hücresi)
- Ek özellik: moving average / median filtresi
- Test setini büyütme

#### Week 14 — Final: Demo & Reflection
**Core mastery link:** Complete the guided quality audit and present your own assigned semester project live.
- Dönem projesi final canlı sunumu (%40 — yeni veri seti üzerinde çalıştırma ve anlık kod değişikliği; zorunlu geçme koşulu)
- Test raporu (kaç test, hangi edge-case'ler)
- Kısa yazılı değerlendirme: "Ne öğrendim, neyi iyileştirdim?"
