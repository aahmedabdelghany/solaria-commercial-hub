# Solaria Commercial Hub - Interactive 3D Sales Experience

Interactive 3D sales app for a commercial mall (66 units): visitors explore the mall and units in 3D, sales manage units, prices and statuses, and the developer controls design, integrations and permissions.

## Features
- 3D mall (React Three Fiber): orbit, 360 spin, exterior walkthrough, balcony/frontage view, tape-measure tool, 2D mini floor plan with camera tracking, AR preview placeholder (WebXR check).
- Smart Match search (budget/area/activity/floor/terrace), filters, favorites, compare up to 4 units, share unit via link/WhatsApp/email.
- Reservation + installment calculator. Arabic RTL + English. PWA offline mode (service worker).
- Config-driven design: import a JSON config to change project name, logo, colors, fonts, hero, location/landmarks, floors and categories with no code edits (sample: public/sample-config.json).
- Database import: Excel (.xlsx) / CSV / JSON drag-and-drop with preview, validation, Arabic/English column mapping, Merge-by-code or Replace All, export current data (template: public/sample-units-template.csv). Data persists in IndexedDB/localStorage, optional Firebase.
- CRM integration: generic REST/webhook connector with presets including CRM 8x, field mapping, test connection, sync now/auto-sync, sync log. No credentials in code - enter your own Base URL + API key.
- Admin roles: Developer/Owner (design, config, CRM, permissions), Client/Sales (database only: units, prices, statuses, leads), Visitor (public units/info only, sensitive fields hidden). Audit log + automatic backup snapshot before import.
- Analytics dashboard: unit views, filter demand, leads, conversion (recorded locally).

## Prerequisites
- Node.js 18+ and npm. Check: node -v and npm -v

## Run locally
    npm install
    npm run dev
Then open http://localhost:5173/ in the browser.

## Build and preview
    npm run build
    npm run preview
Production output goes to dist/.

## Project structure
- src/App.tsx - app wiring and state. src/main.tsx - entry + service worker registration.
- src/components/three/ - 3D scene (MallCanvas, MallEnvironment, ShopUnitMesh, CameraRig, MeasureTool3D, CustomGlbModel).
- src/components/ui/ - TopNavbar, SidebarFilters, UnitDetailsDrawer, BottomToolbar, MiniFloorPlan, SmartMatchModal, CompareModal, ArPreviewModal, AdminLoginModal, Modals.
- src/components/admin/ - AdminHubModal, ConfigManagerTab, DatabaseImportTab, CrmIntegrationTab, AnalyticsTab, UsersPermissionsTab, AuditBackupTab.
- src/config/defaultConfig.ts - default config + validation + live apply. src/data/shopsData.ts - default 66 units.
- src/utils/ - idb.ts (persistence), importUnits.ts, crmConnector.ts, firebaseOptional.ts, analytics.ts, authSecurity.ts.
- public/ - sample-config.json, sample-units-template.csv, manifest.webmanifest, sw.js, icon.svg, images/.

## Change the design (Config import)
1. Open the app, click Admin login in the top bar and sign in as Developer.
2. Admin Hub, Config tab: download sample-config.json, edit name/logo/colors/fonts/hero/location/floors/categories, then import the JSON file (or paste it).
3. Review validation messages, use Preview before applying, then Apply and save. Export current config or Reset to default anytime. Logo upload is stored as Base64 in IndexedDB.

## Import the units database
1. Admin Hub, Database Import tab. Download Template CSV/Excel first if needed.
2. Drag-drop .xlsx/.csv/.json. Columns auto-detect Arabic/English (code, floor, category, grossArea, outdoorArea, pricePerSqm, status, frontage, view); adjust mapping if needed.
3. Check the error report and preview table, choose Merge (update by code, keeps 3D positions) or Replace All (auto-layout), then Apply and save. A backup snapshot is taken before import. Export current data as Excel/CSV/JSON anytime.

## CRM setup
Admin Hub, CRM tab: choose the CRM 8x preset (or Generic REST / Webhook), enter your real Base URL and API key/Bearer token, review endpoints and field mapping (unit_code, status, customer_name, mobile), make sure the CRM server allows CORS from the app domain (or use a proxy), enable integration, then Test Connection and Sync Now; watch the Sync Log. With integration disabled the app works normally offline.

## 3D model (GLB)
To replace the procedural 3D with the real building: export from Revit as .glb and name shop meshes GF-01 .. GF-66 so units map automatically, then upload the GLB in the app.

## Admin roles
- Developer/Owner: everything - design/config, features, CRM, user permissions, audit log, backups.
- Client/Sales: database only - import/edit units, prices, statuses, leads. No design/config/CRM/permissions access.
- Visitor/Buyer: no login; only publishable units and public info; internal prices/notes stay hidden.
Change all default passwords before publishing. Note: front-end-only auth is not production-grade security - for production use a backend or Firebase Auth + security rules.

## Deploy (Firebase Hosting)
    npm run build
    npm install -g firebase-tools
    firebase login
    firebase init hosting   (public directory: dist, single-page app: yes)
    firebase deploy
Any static host works too: upload the dist/ folder. Enable Firebase in the config only if you want data synced across sales devices.

## Editing the code yourself
- Open the folder in VS Code, run npm run dev, edit files under src/, and the page hot-reloads at http://localhost:5173/.
- Most day-to-day changes need no code: use Config import for design and Excel import for data.
- Before publishing: change default admin passwords, set real CRM URL/key, and run npm run build to verify 0 errors.

## بالعربي - إزاي تشغّل وتعدّل بنفسك
- ثبّت Node.js 18 أو أحدث، وافتح فولدر المشروع في VS Code وافتح Terminal جواه.
- أول مرة: npm install وبعدين npm run dev وافتح http://localhost:5173/ في المتصفح. أي تعديل في src/ بيظهر فوراً.
- لتغيير الديزاين من غير كود: ادخل دخول الإدارة، تبويب Config، حمّل sample-config.json وعدّله واستورده، عاين، وبعدين اعتماد وحفظ.
- لاستيراد الوحدات: تبويب استيراد البيانات، اسحب ملف Excel/CSV/JSON، راجع المعاينة والأخطاء، اختر دمج أو استبدال الكل، وبعدين اعتماد وحفظ.
- لربط CRM 8x: تبويب تكامل الـ CRM، اختر القالب، حط Base URL و API Key الحقيقيين، راجع ربط الحقول و CORS، وبعدين Test Connection و Sync Now.
- الصلاحيات: المطور يقدر يعدل كل حاجة، السيلز الداتا بيز بس، الزائر يشوف المعلومات العامة بس. غيّر كلمات المرور الافتراضية قبل النشر.
- للنشر: npm run build وبعدين ارفع فولدر dist على Firebase Hosting أو أي استضافة ثابتة.
