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
3. Executa todo o conteúdo de `db/schema.sql` no editor SQL do Layerbase; este script também actualiza a tabela de marcações existente.
4. Reinicia o servidor Next.js. Em produção, define estas variáveis no ambiente de deployment.

O painel fica em `/admin`. Ao confirmar ou cancelar uma marcação, o painel prepara uma mensagem personalizada com o serviço, a data e a hora. Clica em **Abrir WhatsApp com mensagem pronta** e o Charles só precisa de rever e enviar a mensagem. Não é necessário configurar API nem credenciais WhatsApp. O formulário regista a autorização do cliente para receber actualizações pelo WhatsApp.

O aviso de cancelamento diz que o horário foi cancelado e permite ao cliente pedir outra hora ou não remarcar.

Reservas activas no mesmo horário (ou que se sobreponham pela duração do serviço) são recusadas; reservas canceladas não bloqueiam o horário.

Sem `DATABASE_URL`, o site continua disponível e encaminha os pedidos de marcação para o WhatsApp do Charles; a gestão de marcações requer a base de dados configurada.

Se uma reserva mostrar que não foi possível guardar, confirma que executaste a versão mais recente de `db/schema.sql` no mesmo banco indicado por `DATABASE_URL`.

## Ajustes rápidos

- Logótipo aproximado em PNG (1024 × 1024): `public/logo.png`; versão vectorial editável: `public/logo.svg`.
- Fotos reais dos cortes no carrossel: `public/images/`; podes substituir estes ficheiros mantendo os nomes e formatos WebP.
- Serviços e preços de referência: `src/lib/services.ts`.
- Contacto e ligação WhatsApp: `src/app/page.tsx`.
- Horários disponíveis: `src/components/booking-form.tsx` e `src/app/api/bookings/route.ts`.

```bash
npm run build
```
