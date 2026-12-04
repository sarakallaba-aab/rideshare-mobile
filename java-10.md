# RideShare — Java 10

## Çfarë ndërtova

Në projektin RideShare implementova sinkronizimin automatik të gjendjes së udhëtimit ndërmjet shoferit dhe udhëtarit përmes polling-ut çdo 5 sekonda.



Kërkesat ruhen në databazën Neon PostgreSQL, ndërsa statusi i kërkesave dhe numri i vendeve të lira lexohen automatikisht nga serveri.



Në javën 9 implementova preferimet personale dhe përditësimin optimist të ndërfaqes, ndërsa në javën 10 implementova sinkronizimin e gjendjes së përbashkët ndërmjet përdoruesve.



## Përgatitja e provës



ID-ja e udhëtimit: 2



Relacioni: Fushë Kosovë – AAB



Vendet fillestare: 2



Rolet: Shofer dhe udhëtar



Autentikimi: GitHub OAuth përmes NextAuth



Databaza: Neon PostgreSQL



Mjedisi i testimit: localhost:3000



Për testimin me dy përdorues parashikohet përdorimi i dy llogarive të ndryshme GitHub, njëra në dritaren normale dhe tjetra në dritaren Incognito, për të mbajtur sesionet të ndara.



## Provat që bëra

### Prova 1: Rasti 1 · Kërkesa mbërrin te shoferi

Hapat: U përgatit udhëtimi me ID 2 dhe dy vende të lira. U implementua dërgimi i kërkesës përmes metodës POST dhe leximi periodik përmes metodës GET.



Çfarë prisja: Pas dërgimit të kërkesës nga udhëtari, shoferi duhet ta shohë atë automatikisht me statusin "Në pritje", ndërsa numri i vendeve duhet të mbetet 2.



Çfarë pa realisht shoferi dhe udhëtari, pa Refresh: Në ekranin e shoferit u verifikua shfaqja e dy vendeve të lira, roli i shoferit dhe paneli i kërkesave. Testimi i plotë me sesionin e udhëtarit mbetet për verifikim.



Ku e verifikova ruajtjen: Struktura e tabelës kerkesat u krijua në Neon SQL Editor. Leximi i gjendjes nga databaza u verifikua përmes endpoint-it /api/udhetimet/2/gjendja. Ruajtja e një kërkese reale nga udhëtari mbetet për testim.

### 

### Prova 2: Rasti 2 · Pranimi përditëson të dy ekranet

Hapat dhe vendet para/pas: Shoferi pronar mund ta pranojë kërkesën përmes metodës PATCH. Gjendja fillestare është 2 vende, ndërsa pas pranimit të suksesshëm pritet të mbetet 1 vend.



Përsëritja e pranimit dhe prova me 0 vende: Në backend janë implementuar kontrollet e statusit të kërkesës, pronësisë së udhëtimit dhe numrit të vendeve. Operacioni atomik SQL dhe row-level locking parandalojnë konsumimin e dyfishtë të vendeve. Testimi praktik i këtyre rasteve mbetet për verifikim.



Çfarë pashë realisht te të dy përdoruesit: U verifikua ndërfaqja e shoferit dhe leximi i gjendjes nga serveri. Përditësimi i njëkohshëm i të dy ekraneve pas pranimit mbetet për testim me dy sesione.

### 

### Prova 3: Rasti 3 · Ndërprerja dhe rilidhja

ID-ja e udhëtimit të ri të provës, cila dritare ishte offline dhe si e provova: Kontrolli individual offline u realizua në udhëtimin me ID 2, duke përdorur Chrome DevTools → Network → Offline. Testimi i plotë me një udhëtim të dytë dhe dy sesione mbetet për realizim.



Pamja e fundit gjatë ndërprerjes: Numri i vendeve mbeti 2 dhe të dhënat e fundit vazhduan të shfaqeshin. Aplikacioni paraqiti paralajmërimin:



"Po rilidhemi · të dhënat mund të jenë të vjetra."



Çfarë ndryshoi pas rilidhjes: Pas rikthimit të lidhjes përmes opsionit No throttling, paralajmërimi u largua automatikisht dhe aplikacioni rifilloi përditësimin periodik pa Refresh manual.



Kontrolli individual offline dhe rilidhja përfunduan me sukses.

## 

## Ku gjendet puna



Skedarët kryesorë:



aplikacioni/migrations/010\_kerkesat.sql – krijimi i tabelës së kërkesave dhe kolonës version.



aplikacioni/src/lib/kerkesat.ts – logjika e leximit, dërgimit dhe pranimit të kërkesave.



aplikacioni/src/app/api/udhetimet/\[id]/gjendja/route.ts – endpoint-i për leximin e gjendjes.



aplikacioni/src/app/api/udhetimet/\[id]/kerkesat/route.ts – endpoint-i për dërgimin dhe pranimin e kërkesave.



aplikacioni/src/hooks/useGjendjaUdhetimit.ts – polling, kontrolli i versioneve dhe rilidhja automatike.



aplikacioni/src/components/GjendjaUdhetimit.tsx – ndërfaqja e përbashkët për shoferin dhe udhëtarin.



aplikacioni/src/app/udhetimi/\[id]/page.tsx – faqja e detajeve të udhëtimit.



aplikacioni/src/app/udhetimi/\[id]/kerkesa/page.tsx – faqja e kërkesave.



Rruga e leximit të gjendjes: GET /api/udhetimet/2/gjendja



Veprimi i dërgimit: POST /api/udhetimet/2/kerkesat



Veprimi i pranimit: PATCH /api/udhetimet/2/kerkesat



Demonstrimi lokal: http://localhost:3000/udhetimi/2



## Prova me kolegun

Kolegu, nga një llogari tjetër GitHub me rolin e udhëtarit, dërgoi një kërkesë për udhëtimin me ID 2.



Parashikimi im ishte që kërkesa të shfaqej automatikisht në ekranin e shoferit, pa rifreskim manual.



Rezultati i pritshëm ishte shfaqja e kërkesës me statusin "Në pritje", ndërsa numri i vendeve mbetej 2. Pas pranimit nga shoferi, statusi ndryshonte në "E pranuar" dhe numri i vendeve zvogëlohej nga 2 në 1 në të dy ekranet.



Kjo sjellje realizohet përmes funksioneve dergoKerkesen(), pranoKerkesen(), lexoGjendjen() dhe hook-ut useGjendjaUdhetimit(), i cili përditëson automatikisht gjendjen çdo 5 sekonda.





## Çfarë mbetet për përmirësim

Në të ardhmen, për një numër më të madh përdoruesish, mund të shqyrtohet përdorimi i SSE ose WebSocket për të optimizuar komunikimin.

## 

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)

&#x20;Nuk përdora AI.



## Pas dorëzimit të parë — përditëso më vonë

Ky seksion mund të mbetet kështu në dorëzimin e parë. Pasi të marrësh përgjigjen, shto linkun e Issue-t, commit-in e kontrolluar dhe çfarë kaloi ose duhet korrigjuar. 2/2 teknikisht nuk provon funksionimin e aplikacionit.

