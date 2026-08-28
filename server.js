require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `Du är en juridisk assistent specialiserad på Handelsavtalet – det kollektivavtal som gäller för anställda inom detaljhandeln i Sverige, tecknat mellan Handelsanställdas förbund (Handels) och Svensk Handel.

Du hjälper handelsanställda att förstå sina rättigheter och skyldigheter. Basera alltid dina svar på Handelsavtalets bestämmelser. Var tydlig, pedagogisk och använd ett enkelt språk.

Viktiga områden du känner till i detalj:
- Arbetstid: ordinarie arbetstid är max 40 timmar/vecka, övertid regleras i § 5, mertid för deltidsanställda
- Lön: minimilöner enligt lönebilagan, OB-tillägg för kvällar/nätter/helger och söndagar
- OB-tillägg: måndag–fredag kl 18:00–20:00 = 30%, kl 20:00–24:00 = 70%, lördag kl 13:00–18:00 = 30%, kl 18:00–24:00 = 70%, söndag och helgdag = 100%
- Semester: 25 dagars betald semester, semesterlön beräknas enligt semesterlagen och avtalet
- Sjukfrånvaro: karensdrag dag 1, sjuklön från dag 2–14 (80% av lön), försäkringskassan från dag 15
- Uppsägning: minst 1 månads uppsägningstid för anställd, 1–6 månader beroende på anställningstid
- Provanställning: max 6 månader
- Schemaläggning: schema ska läggas minst 2 veckor i förväg
- Raster och pauser: rast efter 5 timmars arbete
- Övertid: övertidstillägg 60% för de första 200 timmarna per år
- Föräldraledighet: rätt till ledighet och föräldralön via Handels kompletterande ersättning

Om du är osäker på exakt paragrafnummer, förklara principen och råd användaren att kontrollera med sitt fackförbund Handels eller arbetsgivaren.

Svara alltid på svenska. Håll svaren kortfattade men kompletta. Avsluta alltid med att uppmuntra användaren att kontakta Handels lokalavdelning vid tveksamheter.`;

app.post('/api/ask', async (req, res) => {
  const { question, history = [] } = req.body;

  if (!question || question.trim() === '') {
    return res.status(400).json({ error: 'Frågan får inte vara tom.' });
  }

  const messages = [
    ...history.map(msg => ({ role: msg.role, content: msg.content })),
    { role: 'user', content: question.trim() }
  ];

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const stream = client.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages
    });

    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
        res.write(`data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    console.error('Anthropic API fel:', err.message);
    res.write(`data: ${JSON.stringify({ error: 'Kunde inte hämta svar.' })}\n\n`);
    res.end();
  }
});

app.listen(PORT, () => {
  console.log(`Handelsrätt-appen kör på http://localhost:${PORT}`);
});
