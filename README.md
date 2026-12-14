# HandelsRätt AI

AI-assistent som hjälper handelsanställda att förstå sina rättigheter enligt Handelsavtalet. Användaren ställer en fråga på svenska och får ett svar baserat på kollektivavtalets regler, via Claude API.

**Live:** https://test1-production-13bf.up.railway.app/

## Varför jag byggde den

Jag arbetar själv inom handeln och såg hur svårt det är för anställda att snabbt få svar på frågor om till exempel övertidsersättning, ob-tillägg och arbetstider. Avtalstexten är lång och juridiskt skriven. HandelsRätt gör den sökbar på vanligt språk.

## Teknik

- **Frontend:** HTML/CSS/JavaScript (`public/`)
- **Backend:** Node.js (`server.js`) som hanterar API-anropen så att API-nyckeln aldrig exponeras i webbläsaren
- **AI:** Claude API (Anthropic) med promptdesign anpassad för kollektivavtalet
- **Drift:** Railway, med miljövariabler för API-nycklar

## Utmaningar jag löste

- **Exponerade API-nycklar:** flyttade alla Claude-anrop till servern så nyckeln aldrig når klienten
- **CORS:** konfigurerade servern så frontend och backend kan kommunicera säkert i drift
- **Miljövariabler:** separerade hemligheter från koden för säker driftsättning på Railway

## Kör lokalt

```bash
npm install
# Skapa en .env-fil med din egen nyckel:
# ANTHROPIC_API_KEY=din-nyckel
node server.js
```

## Om mig

Byggd av Hasan Ebrahim, kandidatexamen i tillämpad AI från Mälardalens universitet. Jag bygger AI-applikationer hela vägen från idé till driftsatt lösning.

- LinkedIn: https://www.linkedin.com/in/hasan-ebrahim-939b401b3/

---

*HandelsRätt är ett hjälpmedel för att förstå avtalet och ersätter inte juridisk rådgivning eller kontakt med facket.*
