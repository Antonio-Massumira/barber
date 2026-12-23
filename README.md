# Charles Barber Studio

Site de barbearia feito com Next.js, TypeScript e Tailwind CSS. Inclui apresentação dos serviços, contacto directo pelo WhatsApp e formulário de pedidos de marcação ligado a PostgreSQL (Layerbase).

## Começar

```bash
npm install
cp .env.example .env.local
npm run dev
```

Para activar as reservas online e o painel privado do Charles:

1. No painel do Layerbase, copia a connection string PostgreSQL e coloca-a em `DATABASE_URL` no ficheiro `.env.local`.
2. Define uma `ADMIN_PASSWORD` forte (mínimo 12 caracteres) e um `ADMIN_SESSION_SECRET` aleatório (mínimo 32 caracteres). Gera um segredo com `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
3. Executa `db/schema.sql` no editor SQL do Layerbase; este script também actualiza uma tabela de marcações existente.
4. Reinicia o servidor Next.js. Em produção, define estas variáveis no ambiente de deployment.

O painel fica em `/admin`. Sem `DATABASE_URL`, o site continua disponível e encaminha os pedidos de marcação para o WhatsApp do Charles; a gestão de marcações requer a base de dados configurada.

## Ajustes rápidos

- Logótipo PNG (1024 × 1024): `public/logo.png`; versão vectorial: `public/logo.svg`.
- Retratos fictícios do carrossel: `public/images/`; são ilustrações de demonstração que podes substituir pelas fotos reais.
- Serviços e preços de referência: `src/lib/services.ts`.
- Contacto e ligação WhatsApp: `src/app/page.tsx`.
- Horários disponíveis: `src/components/booking-form.tsx` e `src/app/api/bookings/route.ts`.

```bash
npm run build
```
