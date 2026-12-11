# 🌱 EcoFood ATU — Smart Food Waste Management for a University Campus

[English](#english) · [Русский](#русский) · [Қазақша](#қазақша)

🌐 **Live demo:** https://zkm-zkm.github.io/ecofood-atu/ (serverless demo mode, data stays in your browser)
👥 **Team project** — developed together with [@23b55631-netizen](https://github.com/23b55631-netizen)

**Stack:** Node.js 20 (no frameworks, built-in `http`) · Vanilla JavaScript · HTML/CSS · Telegram Bot API · jsPDF · SheetJS (Excel) · jsQR / QRCode · GitHub Actions + Pages · `node:test`

<p align="center">
  <img src="github-pages-live.png" width="420">
  <img src="smart-qr-live.png" width="420">
</p>

---

## English

An MVP web platform for **registering, reviewing, reporting and analysing food waste** across ATU university canteens and cafés, with ESG (environmental) analytics and a trilingual interface (Kazakh / Russian / English).

### Features
1. **Digital forms** — per-organisation report templates, several measurements per period, kg / litres, new waste types on the fly, server-side validation.
2. **Mobile input** — location auto-selected by **QR code**, camera / photo attachment, drafts.
3. **Submission workflow** — draft → submitted → in review → approved / rejected, with comments, reminders and change history.
4. **Organisations & roles** — user, reviewer, admin and leadership (read-only) roles; users only see their own organisation.
5. **Consolidated reporting** — monthly / quarterly / yearly summaries, missing-report tracking, **Excel and Unicode PDF export**.
6. **Analytics dashboard** — trends, structure by waste type, comparisons by organisation, recycling share, CO₂e and water footprint estimates.
7. **Telegram bot** — answers questions about the system in 3 languages, step-by-step guide (`/guide`), ESG calculator (`/calc`), feedback (`/feedback`); works via webhook or long polling.

### Security
Passwords are stored as **scrypt** hashes, sessions use HttpOnly cookies, role and organisation checks are enforced on the server, the Telegram webhook is protected with a secret token. Secrets are read from `.env` (see `.env.example`) and never committed.

### Run locally
```bash
cp .env.example .env          # optional: Telegram token, public URL
node --env-file=.env server.mjs
# open http://127.0.0.1:4174   — demo password for all demo accounts: demo2026
node --test tests/*.test.*            # run tests
node --env-file=.env telegram-bot.mjs   # start the Telegram bot (long polling)
```
Demo accounts: `user@atu.kz`, `reviewer@atu.kz`, `admin@atu.kz`, `leadership@atu.kz`.
More details: [docs/architecture.md](docs/architecture.md), full Kazakh documentation: [docs/README_full_kk.md](docs/README_full_kk.md).

---

## Русский

MVP веб-платформа для **учёта, проверки, отчётности и анализа пищевых отходов** в столовых и кафе университета ATU с ESG-аналитикой и интерфейсом на трёх языках.

### Возможности
- Цифровые формы отчётов для каждой организации, ввод в кг / литрах, проверка данных на сервере
- Мобильный ввод: автоматический выбор места по **QR-коду**, фото с камеры, черновики
- Процесс согласования: черновик → отправлен → на проверке → принят / отклонён, комментарии и история изменений
- Роли: пользователь, проверяющий, администратор, руководство
- Сводные отчёты за месяц / квартал / год, **экспорт в Excel и PDF**
- Дашборд аналитики: динамика, структура отходов, CO₂e и водный след
- **Telegram-бот** на трёх языках: справка, пошаговая инструкция, ESG-калькулятор, обратная связь
- Безопасность: хэширование паролей scrypt, HttpOnly-сессии, проверка ролей на сервере

**Запуск:** `node --env-file=.env server.mjs` → http://127.0.0.1:4174 (пароль демо-аккаунтов `demo2026`). Тесты: `node --test tests/*.test.*`.

**Командный проект** совместно с [@23b55631-netizen](https://github.com/23b55631-netizen).

---

## Қазақша

ATU университетінің асханалары мен кафелеріндегі **тамақ қалдықтарын тіркеу, тексеру, есеп беру және талдауға** арналған ESG-аналитикасы бар үш тілді MVP веб-платформа.

### Мүмкіндіктері
- Әр ұйымға арналған цифрлық есеп формалары, кг / литрмен енгізу, серверлік тексеру
- Мобильді енгізу: **QR-код** арқылы орынды автоматты таңдау, камерадан фото, жобалар
- Жұмыс процесі: жоба → жіберілді → тексеруде → қабылданды / қайтарылды, пікірлер мен өзгерістер тарихы
- Рөлдер: пайдаланушы, тексеруші, әкімші, басшылық
- Ай / тоқсан / жыл бойынша жиынтық есептер, **Excel және PDF экспорты**
- Аналитика панелі: динамика, қалдық құрылымы, CO₂e және су ізі
- Үш тілде жауап беретін **Telegram-бот**: анықтама, қадамдық нұсқаулық, ESG-калькулятор, кері байланыс
- Қауіпсіздік: құпиясөздер scrypt хэшімен сақталады, HttpOnly сессия, рөлдерді серверде тексеру

**Іске қосу:** `node --env-file=.env server.mjs` → http://127.0.0.1:4174 (демо құпиясөз `demo2026`). Тесттер: `node --test tests/*.test.*`.

**Командалық жоба** — [@23b55631-netizen](https://github.com/23b55631-netizen) бірге әзірленді.
