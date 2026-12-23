# Charles Barber Studio

Site de barbearia feito com Next.js, TypeScript e Tailwind CSS. Inclui apresentação dos serviços, contacto directo pelo WhatsApp e formulário de pedidos de marcação ligado a PostgreSQL (Layerbase).

## Começar

```bash
npm install
cp .env.example .env.local
npm run dev
```

Para activar as reservas online, o painel privado e as mensagens automáticas:

1. No painel do Layerbase, copia a connection string PostgreSQL e coloca-a em `DATABASE_URL` no ficheiro `.env.local`.
2. Define uma `ADMIN_PASSWORD` forte (mínimo 12 caracteres) e um `ADMIN_SESSION_SECRET` aleatório (mínimo 32 caracteres). Gera um segredo com `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
3. Executa `db/schema.sql` no editor SQL do Layerbase; este script também actualiza uma tabela de marcações existente.
4. No Meta for Developers, configura a WhatsApp Cloud API e cria/aprova os modelos de categoria Utility `charles_booking_confirmed` e `charles_booking_cancelled` no idioma `pt_PT`. Ambos devem ter quatro variáveis no corpo, nesta ordem: nome, serviço, data e hora. Texto sugerido para confirmação: `Olá {{1}}! A tua marcação de {{2}} está confirmada para {{3}} às {{4}}. Até já! — Charles Barber Studio`. Para cancelamento: `Olá {{1}}, a tua marcação de {{2}} para {{3}} às {{4}} foi cancelada. Responde com outro horário para remarcar ou avisa-nos se preferes cancelar definitivamente. — Charles Barber Studio`.
5. Preenche `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TEMPLATE_CONFIRMED` e `WHATSAPP_TEMPLATE_CANCELLED` no `.env.local`. O token é secreto e fica apenas no servidor. Se a versão Graph ou o idioma aprovado forem diferentes, actualiza `WHATSAPP_API_VERSION` e `WHATSAPP_TEMPLATE_LANGUAGE`.
6. Reinicia o servidor Next.js. Em produção, define estas variáveis no ambiente de deployment.

O painel fica em `/admin`. O formulário pede autorização para enviar actualizações da marcação via WhatsApp e guarda essa autorização. Ao confirmar ou cancelar, o painel envia o modelo correspondente pela Cloud API; se o envio falhar, mostra o motivo e permite tentar de novo. A Meta só aceita destinatários e modelos configurados conforme as regras da conta WhatsApp Business. O cancelamento liberta o horário e a mensagem oferece remarcar ou cancelar definitivamente.

Reservas activas no mesmo horário (ou que se sobreponham pela duração do serviço) são recusadas; reservas canceladas não bloqueiam o horário.

Sem `DATABASE_URL`, o site continua disponível e encaminha os pedidos de marcação para o WhatsApp do Charles; a gestão de marcações requer a base de dados configurada.

## Ajustes rápidos

- Logótipo PNG (1024 × 1024): `public/logo.png`; versão vectorial: `public/logo.svg`.
- Retratos fictícios do carrossel: `public/images/`; são ilustrações de demonstração que podes substituir pelas fotos reais.
- Serviços e preços de referência: `src/lib/services.ts`.
- Contacto e ligação WhatsApp: `src/app/page.tsx`.
- Horários disponíveis: `src/components/booking-form.tsx` e `src/app/api/bookings/route.ts`.

```bash
npm run build
```
