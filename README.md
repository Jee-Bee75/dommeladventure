# Dommel Adventure Next Level Reserveringssysteem

Complete werkende basis voor outdoor lasergame reserveringen.

## Inbegrepen

- Publieke boekingspagina
- Admin dashboard
- SQLite database
- Arrangementen met minimum aantal en prijs p.p.
- Automatische bevestigingsmail na aanvraag
- Automatische reminder vooraf
- Automatische bedankmail na afloop
- Handmatig opnieuw mail versturen vanuit dashboard
- Statusbeheer: Aanvraag / Bevestigd / Geannuleerd
- Betaalstatusbeheer
- Zoekfunctie
- Omzet/deelnemers/dashboard statistieken
- Recras/Dommel Adventure look & feel

## Installeren

```bash
npm install
cp .env.example .env
npm run seed
npm run dev
```

Open:

```text
http://localhost:3000
```

Admin:

```text
http://localhost:3000/admin?token=change-this-secret-token
```

## Mail activeren

Vul je SMTP-gegevens in `.env` in en zet:

```env
MAIL_ENABLED=true
```

Zonder SMTP werkt alles ook; de mails worden dan in de terminal als preview getoond.

## Live zetten

Aanbevolen:
- Render
- Railway
- VPS
- DigitalOcean

Gebruik voor echte productie liever Postgres in plaats van SQLite. Deze versie is ideaal als eerste werkende MVP.
