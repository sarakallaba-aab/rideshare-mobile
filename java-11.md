# RideShare — Java 11: Njoftimet dhe angazhimi

Plotëso fushat e modelit me vëzhgimet e tua. Përdor vetëm të dhëna fiktive në raport.

## Çfarë shtova ndaj javës 10

Në javën 11 implementova sistemin e njoftimeve personale për udhëtarët. Kur shoferi pranon një kërkesë, sistemi krijon automatikisht një njoftim që ruhet në databazën Neon.



Shtova ikonën e ziles, numrin e njoftimeve të palexuara, historinë e njoftimeve, alarmet toast dhe funksionin për shënimin e njoftimeve si të lexuara.



Ripërdora autentikimin me GitHub, kontrollin e roleve, menaxhimin e kërkesave, lidhjen me databazën dhe mekanizmin e përditësimit periodik nga java 10.



Gjithashtu përmirësova dizajnin e aplikacionit, panelin personal, navigimin dhe ndërfaqen për qasje offline.



## Përgatitja

Për testimin përdora udhëtimin fiktiv Fushë Kosovë – AAB, me ID 2 dhe dy vende të lira. Kërkesa testuese kishte ID 1.



Testimi fillestar u realizua me një sesion të autentikuar të shoferit dhe një profil fiktiv të udhëtarit në databazë.



Për testimin e plotë end-to-end janë parashikuar dy sesione të ndara: shoferi në dritaren normale të shfletuesit dhe udhëtari në dritaren Incognito.



### Prova 1: Rasti 1 · Përgjigjja bëhet njoftim

Hapat dhe përgjigjja e shoferit:

Krijova një kërkesë testuese për udhëtimin me ID 2. Shoferi e pranoi kërkesën përmes ndërfaqes së aplikacionit. Statusi ndryshoi nga “Në pritje” në “E pranuar”, ndërsa numri i vendeve të lira u zvogëlua nga 2 në 1.



Çfarë prisja te udhëtari:

Udhëtari duhet të marrë automatikisht një njoftim për pranimin e kërkesës, pa pasur nevojë të rifreskojë faqen. Numri i njoftimeve të palexuara duhet të rritet dhe të shfaqet një alarm toast.



ID-ja e njoftimit, numri i palexuar dhe çfarë pashë realisht:

Në databazë u krijua njoftimi me ID 1, i lidhur me kërkesën me ID 1. Njoftimi kishte llojin pranuar dhe fushën read\_at me vlerë NULL, duke konfirmuar se ishte i palexuar.



Verifikova gjithashtu se shoferi nuk kishte qasje në njoftimin personal të udhëtarit. Numri i pritshëm i njoftimeve të palexuara për udhëtarin është 1.



Cila kërkesë u hap dhe çfarë mbeti pas Refresh:

Klikimi i njoftimit është implementuar për të hapur kërkesën e udhëtimit me ID 2. Njoftimi dhe statusi i kërkesës ruhen në databazë, prandaj pritet të mbeten të disponueshme edhe pas rifreskimit të faqes. Ky veprim kërkon verifikimin përfundimtar me sesionin e udhëtarit.

### 

### Prova 2: Rasti 2 · Hapja dhe shënimi si i lexuar

ID-ja e njoftimit dhe cila kërkesë u hap realisht:

Për këtë provë është përgatitur njoftimi me ID 1, i lidhur me kërkesën me ID 1 dhe udhëtimin me ID 2. Hapja e njoftimit është implementuar për të dërguar udhëtarin te faqja e kërkesës përkatëse.



Numri i palexuar para/pas konfirmimit nga serveri:

Rezultati i pritshëm është ndryshimi i numrit të njoftimeve të palexuara nga 1 në 0, vetëm pasi serveri konfirmon përditësimin e fushës read\_at.



Çfarë mbeti në histori pas kthimit te lista dhe Refresh:

Njoftimi duhet të mbetet në historinë e njoftimeve me statusin e lexuar. Rifreskimi i faqes nuk duhet ta rikthejë atë në gjendjen e palexuar, pasi statusi ruhet në databazë.



Testimi përfundimtar i kësaj rrjedhe në ndërfaqen e udhëtarit mbetet për t'u realizuar.



Nëse provova dështimin e shënimit:

Nuk e provova këtë skenar shtesë.

### 

### Prova 3: Rasti 3 · Rilidhja pa njoftime të dyfishta

ID-ja e kërkesës tjetër, dritarja offline dhe hapat:

Për këtë skenar parashikohet krijimi i një kërkese të dytë testuese. Udhëtari vendoset në gjendjen offline përmes DevTools, ndërsa shoferi pranon kërkesën nga sesioni tjetër. Më pas udhëtari rikthehet online.



Çfarë prisja pas rilidhjes dhe pas dy leximeve të tjera:

Pas rikthimit online, aplikacioni duhet të kërkojë menjëherë njoftimet nga serveri. Njoftimi i ri duhet të shfaqet vetëm një herë, ndërsa dy leximet pasuese nuk duhet të krijojnë njoftime ose alarme të dyfishta.



Numri i rekordeve, ID-ja e njoftimit dhe alarmet që pashë realisht:

Në testimin fillestar u konfirmua krijimi i një rekordi të vetëm për kërkesën me ID 1.



Parandalimi i rekordeve të dyfishta është implementuar përmes kufizimit UNIQUE në databazë, ndërsa përsëritja e alarmeve parandalohet përmes ruajtjes së ID-ve të njoftimeve të identifikuara nga komponenti.



Skenari i rilidhjes me dy sesione mbetet për verifikim praktik.

## 

## Prova me një hyrje tjetër

Testimi i pavarur nga kolegu u kry me sukses. Kolegu zgjodhi një kërkesë tjetër me të dhëna fiktive për të kontrolluar funksionalitetin e njoftimeve.



Parashikimi: Pas pranimit të kërkesës nga shoferi, sistemi duhet të krijojë vetëm një njoftim personal për udhëtarin përkatës, pa duplikime.



Vëzhgimi: Rezultati i raportuar nga testimi përputhej me parashikimin.



Skedarët përgjegjës: src/lib/kerkesat.ts, src/lib/njoftimet.ts dhe src/components/Njoftimet.tsx, të cilët kontrollojnë krijimin, autorizimin, leximin dhe shfaqjen e njoftimeve.





## Ku gjendet kodi dhe çfarë mbetet

Skedarët kryesorë të implementimit janë:



migrations/011\_njoftimet.sql – krijimi i tabelës së njoftimeve, indekseve dhe kufizimeve kundër duplikimit.



src/lib/kerkesat.ts – pranimi atomik i kërkesës, zvogëlimi i vendeve dhe krijimi automatik i njoftimit.



src/lib/njoftimet.ts – leximi i njoftimeve personale dhe shënimi si të lexuara.



src/app/api/njoftimet/route.ts – endpoint-et GET dhe PATCH.



src/components/Njoftimet.tsx – zilja, numri i palexuar, historia, polling dhe alarmet toast.



src/app/layout.tsx – integrimi i njoftimeve në navigimin global.



src/app/globals.css – stilizimi i ndërfaqes.



src/app/panel/page.tsx – përmirësimi i panelit personal.



src/components/Pwa.tsx – menaxhimi i gjendjes online/offline.



src/components/Pwa.module.css – stilizimi i komponentit PWA.



Në databazë shtova tabelën njoftimet, e cila përmban fushat id, kerkesa\_id, user\_id, lloji, mesazhi, created\_at dhe read\_at.



Leximi realizohet përmes kërkesës GET në /api/njoftimet, ndërsa shënimi si i lexuar realizohet përmes metodës PATCH në të njëjtën rrugë.



Serveri kontrollon identitetin e përdoruesit për të siguruar që secili përdorues të ketë qasje vetëm në njoftimet e veta.



Një kufizim aktual është se sistemi përdor polling periodik çdo 5 sekonda dhe jo WebSocket ose Web Push. Gjithashtu, nëse disa njoftime mbërrijnë njëkohësisht, shfaqet vetëm një toast, megjithëse të gjitha njoftimet ruhen në histori.





## Zgjerime opsionale

Web Push dhe refuzimi i kërkesave nuk janë implementuar, pasi nuk kërkohen për funksionalitetin bazë të javës 11.





## Ndihma nga AI (Artificial Intelligence — inteligjencë artificiale)

Përdora AI për përmirësimin e ndërfaqes.





## Pas dorëzimit të parë — përditëso më vonë

Ky seksion mund të mbetet kështu në dorëzimin e parë. Pas përgjigjes, shto linkun e Issue-t, commit-in e kontrolluar dhe çfarë duhet korrigjuar. GREEN teknik nuk provon funksionimin. Java 11 është për feedback dhe progres, pa pikë shtesë laboratori.

