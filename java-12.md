# RideShare — Java 12 · Validimi dhe siguria mobile

## Çfarë ndërtova

Në Javën 12 përmirësova mekanizmin ekzistues të pranimit të kërkesave në server, duke shtuar validimin e identifikuesve, kontrollin e autentikimit, autorizimin sipas rolit dhe verifikimin e pronësisë së udhëtimit.



Kontrolli i lidhjes ndërmjet kërkesës dhe udhëtimit u integrua brenda operacionit atomik në databazë. Gjithashtu, ruajta funksionalitetin e njoftimeve të implementuar në Javën 11.



Fshehja ose çaktivizimi i butonit në frontend nuk mjafton, sepse përdoruesi mund të dërgojë kërkesa drejtpërdrejt në API përmes Developer Tools. Për këtë arsye, kontrollet e sigurisë realizohen në server, pavarësisht ndërfaqes së përdoruesit.





## Përgatitja

Për testim krijova një udhëtim të veçantë me të dhëna fiktive:



ID e udhëtimit: test-java12



Relacioni: Gjilan – AAB



Ora: 08:30



Vendet fillestare: 2



Versioni fillestar: 0



Shoferi: pronari i autorizuar i udhëtimit



Udhëtarët: profile fiktive për testim



ID-të e kërkesave: 2, 3 dhe 4



Përdora sesionin e autentikuar të shoferit dhe një dritare Incognito për testimin pa autentikim. Gjithashtu, realizova testim me një kolege duke përdorur llogari të ndara.





## Provat që bëra

### Rasti 1 · Pranimi i vlefshëm

ID e udhëtimit dhe kërkesës, vendet para/pas:



Udhëtimi: test-java12



Kërkesa: 2



Vendet para pranimit: 2



Vendet pas pranimit: 1



Veprimi, përgjigjja reale dhe gjendja e ruajtur:



Nga sesioni i shoferit pronar klikova butonin për pranimin e kërkesës. Pranimi u realizua me sukses dhe databaza konfirmoi ndryshimin e statusit.



Parametri



Para



Pas



Vende të lira



2



1



Statusi



ne\_pritje



pranuar



Versioni



0



1



Njoftime



0



1



Çfarë pa udhëtari pas rileximit:



Gjatë testimit me llogari të ndara u konfirmua funksionimi i rrjedhës së pranimit. Komponenti i udhëtarit pas rileximit shfaq statusin e përditësuar, konfirmimin e vendit dhe numrin aktual të vendeve të lira.



Përsëritja me të njëjtën ID dhe numri i vendeve:



Dërgova përsëri një kërkesë PATCH me ID 2 drejtpërdrejt nga Developer Tools.



Serveri ktheu:



409 Conflict



{"sukses":false,"rezultati":"nuk\_lejohet"}



Pas verifikimit në Neon, numri i vendeve mbeti 1, versioni mbeti 1 dhe numri i njoftimeve mbeti 1.



Rezultati: Testi kaloi me sukses.

### 

### Rasti 2 · Serveri refuzon veprimin e palejuar

Si e thirre veprimin nga sesioni i udhëtarit në projektin tënd:



Për testimin e autorizimit përdora kërkesa PATCH drejtpërdrejt në API, duke anashkaluar ndërfaqen e aplikacionit. Kontrolli i rolit në server ndalon pranimin nga përdoruesit që nuk kanë rolin e shoferit.



Testi individual i rolit të udhëtarit nuk është dokumentuar me një përgjigje HTTP të veçantë.



Kodi/mesazhi real, statusi dhe vendet e pandryshuara:



Nga sesioni i shoferit tentova të kryej pranimin për një udhëtim që nuk ishte në pronësinë time. Serveri ktheu:



403 Forbidden



Verifikimi në databazë konfirmoi se vendet dhe versionet e udhëtimeve mbetën të pandryshuara.



Prova pa sesion dhe me ID të pavlefshme; çfarë ndryshove:



Realizova testimin pa sesion duke përdorur credentials: "omit" dhe testimin me identifikuesin e pavlefshëm abc.



Skenari



Përgjigjja HTTP



Rezultati



ID e pavlefshme



400 Bad Request



Refuzuar



Pa autentikim



401 Unauthorized



Refuzuar



Shoferi nuk është pronar



403 Forbidden



Refuzuar



Pranim i përsëritur



409 Conflict



Refuzuar



Asnjë nga veprimet e refuzuara nuk ndryshoi numrin e vendeve apo versionet e udhëtimeve.



Rezultati: Skenarët e testuar kaluan me sukses.

### 

### Rasti 3 · Vendi i fundit, vetëm një fitues

Udhëtimi me 1 vend dhe dy ID kërkesash në pritje:



Për këtë provë ripërdora udhëtimin testues test-java12, i cili pas provës së parë kishte vetëm një vend të lirë.



Krijova dy kërkesa të reja nga dy profile fiktive:



Kërkesa ID 3 – Udhetar Testues A



Kërkesa ID 4 – Udhetar Testues B



Statusi fillestar i të dyja kërkesave: ne\_pritje



Vendet e lira: 1



Versioni fillestar: 1



Si nise dy thirrje pa pritur përfundimin e së parës dhe ku verifikove mbivendosjen:



Përdora Promise.all() në Developer Tools për të nisur dy kërkesa PATCH në mënyrë konkurrente, pa pritur përfundimin e kërkesës së parë.



Përgjigjet i kontrollova në Console dhe gjendjen përfundimtare në Neon PostgreSQL. Nisja konkurrente u realizua me sukses, ndërsa mbivendosja e saktë kohore e ekzekutimit në server nuk u mat veçmas.



Dy përgjigjet reale, kërkesat e pranuara dhe vendet e ruajtura:



ID e kërkesës



HTTP



Rezultati



3



409 Conflict



nuk\_lejohet



4



200 OK



pranuar



Gjendja përfundimtare në databazë:



ID e kërkesës



Statusi



Vende



Versioni



Njoftime



2



pranuar



0



2



1



3



ne\_pritje



0



2



0



4



pranuar



0



2



1



Vetëm njëra nga dy kërkesat konkurrente u pranua. Numri i vendeve u zvogëlua nga 1 në 0, pa krijuar vende negative dhe pa konsumuar dy herë të njëjtin vend.



Çfarë panë të dy udhëtarët pas rileximit; prova me rend të kundërt:



Pas rileximit, gjendja e ruajtur mundëson që udhëtari me kërkesën ID 4 të shohë konfirmimin e pranimit, ndërsa udhëtari me kërkesën ID 3 të vazhdojë të shohë statusin Në pritje.



Testimi me llogari të ndara rezultoi i suksesshëm. Prova specifike me rend të kundërt të kërkesave nuk u dokumentua veçmas.



Rezultati: Testi konkurrent kaloi me sukses.



## Ku gjendet puna

Skedarët kryesorë të implementimit janë:



aplikacioni/src/lib/kerkesat.ts – validimi, autorizimi dhe pranimi atomik.



aplikacioni/src/lib/lejet.ts – leximi i sesionit dhe rolit të përdoruesit.



aplikacioni/src/app/api/udhetimet/\[id]/kerkesat/route.ts – përpunimi i kërkesave POST dhe PATCH.



aplikacioni/src/components/GjendjaUdhetimit.tsx – paraqitja e gjendjes dhe menaxhimi i kërkesave.



aplikacioni/src/hooks/useGjendjaUdhetimit.ts – rileximi automatik i gjendjes.



aplikacioni/src/app/udhetimi/\[id]/kerkesa/page.tsx – ndërfaqja e kërkesave për shoferin dhe udhëtarin.



aplikacioni/migrations/010\_kerkesat.sql – skema e kërkesave dhe versionimi.



aplikacioni/migrations/011\_njoftimet.sql – skema e njoftimeve personale.



Funksioni pranoKerkesen() përdor FOR UPDATE për të kontrolluar qasjen konkurrente në të njëjtin udhëtim.



Kontrolli i pronësisë, statusi në pritje, disponueshmëria e vendeve, ndryshimi i statusit, zvogëlimi i vendeve, rritja e versionit dhe krijimi i njoftimit lidhen brenda një operacioni atomik SQL.



Databaza përmban gjithashtu kufizimin CHECK (vende >= 0), i cili parandalon ruajtjen e një numri negativ të vendeve.



Nuk ishte i nevojshëm migrim i ri për Javën 12, sepse skema ekzistuese përmbante kufizimet e nevojshme.





## Prova me kolegun

Realizova testim shtesë me një kolege duke përdorur llogari dhe sesione të ndara.



Parashikimi: Vetëm shoferi pronar duhet të mund të pranojë kërkesat, ndërsa udhëtari duhet të marrë gjendjen e përditësuar pas pranimit. Sistemi nuk duhet të lejojë konsumimin e dyfishtë të vendeve.



Rezultati: Testimi me kolegen rezultoi i suksesshëm dhe funksionaliteti përputhej me sjelljen e pritshme. ID-ja dhe rendi i provës së koleges nuk u regjistruan veçmas.



Funksioni përgjegjës: pranoKerkesen() në src/lib/kerkesat.ts, i cili kontrollon autorizimin dhe integritetin e operacionit në databazë.

## 

## Kufizimi dhe përmirësimi

Gjatë implementimit identifikova se API-ja kontrollonte ekzistencën e kërkesës përpara autentikimit. Kjo mund të ekspozonte informacion për ekzistencën e kërkesave përmes përgjigjeve HTTP. Problemi u korrigjua duke zhvendosur kontrollet në funksionin e autorizuar të serverit.



Gjithashtu, faqja e kërkesave përdorte një komponent të vjetër që nuk mundësonte menaxhimin e kërkesave nga shoferi. E zëvendësova me komponentin GjendjaUdhetimit, duke mundësuar funksionimin për të dy rolet.



Si përmirësim të ardhshëm planifikoj automatizimin e testeve të autorizimit dhe konkurrencës, përsëritjen e testit me rend të kundërt dhe testimin me një numër më të madh kërkesash konkurrente.



## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)

Nuk përdora AI.

## Pas dorëzimit të parë

Ky seksion mund të mbetet kështu fillimisht. Më pas shto linkun e Issue-t, commit-in e kontrolluar dhe çfarë përmirësove. Përgjigjja 2/2 kontrollon strukturën e raportit dhe package.json; nuk teston automatikisht sigurinë, databazën apo garën mes shkrimeve dhe nuk është notë.

