# Charles Barber Studio

Site de barbearia feito com Next.js, TypeScript e Tailwind CSS. Inclui apresentação dos serviços, contacto directo pelo WhatsApp e formulário de pedidos de marcação ligado a PostgreSQL (Layerbase).

## Começar

```bash
npm install
cp .env.example .env.local
npm run dev
```

Para activar as reservas online:

1. No painel do Layerbase, copia a connection string PostgreSQL e coloca-a em `DATABASE_URL` no ficheiro `.env.local`.
2. Executa `db/schema.sql` no editor SQL do Layerbase.
3. Reinicia o servidor Next.js. Em produção, define a mesma variável no ambiente de deployment.

Sem `DATABASE_URL`, o site continua disponível e encaminha os pedidos de marcação para o WhatsApp do Charles.

## Ajustes rápidos

- Logótipo PNG (1024 × 1024): `public/logo.png`; versão vectorial: `public/logo.svg`.
- Retratos fictícios do carrossel: `public/images/`; são ilustrações de demonstração que podes substituir pelas fotos reais.
- Serviços e preços de referência: `src/lib/services.ts`.
- Contacto e ligação WhatsApp: `src/app/page.tsx`.
- Horários disponíveis: `src/components/booking-form.tsx` e `src/app/api/bookings/route.ts`.

```bash
npm run build
```
