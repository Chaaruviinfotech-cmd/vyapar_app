# Vyapar Billing App - Setup Guide

## 1. Code download karo

1. GitHub par repository kholo: https://github.com/Chaaruviinfotech-cmd/vyapar_app
2. **Code** button par click karo.
3. **Download ZIP** chuno.
4. ZIP file ko extract (unzip) karo.

## 2. Frontend (main_page) setup

Terminal kholo, phir ye commands chalao:

```bash
cd vyapar_app/main_page
npm install
```

## 3. Backend setup

Naya terminal kholo ya project root par wapas aao, phir:

```bash
cd vyapar_app/backend
npm install
```

## 4. Project run karna

Frontend chalane ke liye:

```bash
cd vyapar_app/main_page
npm run dev
```

Backend chalane ke liye (naye terminal me):

```bash
cd vyapar_app/backend
npm run dev
```

Dono terminal ek saath chalne chahiye.

## Zaroori notes

- `backend/.env` aur `main_page/.env` file ZIP me nahi hoti (secrets hain). Inhe khud banao, aur database ka password, port, API keys daalo.
- Database ke liye `backend/vyapar_db.sql` file ko MySQL me import karo (phpMyAdmin me **Import**).
- Node.js install hona chahiye (LTS version recommended).
