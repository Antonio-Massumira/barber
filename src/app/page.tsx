import Image from "next/image";
import BookingForm from "@/components/booking-form";
import { services } from "@/lib/services";

const whatsappUrl =
  "https://wa.me/258869843419?text=Ol%C3%A1%20Charles%2C%20quero%20marcar%20um%20corte.";

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a aria-label="Charles Barber — início" className="brand" href="#">
          <Image alt="Charles Barber Mz" className="brand-mark" height={44} src="/logo.png" unoptimized width={44} />
          <span>
            CHARLES
            <small>BARBER STUDIO</small>
          </span>
        </a>
        <nav aria-label="Navegação principal" className="main-nav">
          <a href="#servicos">Serviços</a>
          <a href="#studio">O studio</a>
        </nav>
        <a className="header-booking" href="#marcar">
          Marcar horário <span aria-hidden="true">↗</span>
        </a>
      </header>

      <section aria-labelledby="hero-title" className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span /> BARBEARIA COM PERSONALIDADE</p>
          <h1 id="hero-title">
            O teu estilo.
            <br />
            <span>As tuas regras.</span>
          </h1>
          <p className="hero-description">
            Mais do que um corte: uma dose de confiança, criatividade e atitude.
            Senta-te. O Charles trata do resto.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#marcar">
              Reserva a tua cadeira <span aria-hidden="true">↗</span>
            </a>
            <a className="text-link" href={whatsappUrl} rel="noreferrer" target="_blank">
              Fala com o Charles <span aria-hidden="true">→</span>
            </a>
          </div>
          <div className="hero-proof">
            <div aria-hidden="true" className="avatar-stack">
              <span>C</span><span>B</span><span>✦</span>
            </div>
            <p><strong>Bom corte, boa energia.</strong><br />A tua próxima visita começa aqui.</p>
          </div>
        </div>

        <div aria-label="Ilustração de um barbeiro no seu estúdio" className="hero-art" role="img">
          <div className="art-sticker">FRESH<br />CUTS<br /><span>✳</span></div>
          <div className="art-sun" />
          <div className="art-chair">
            <div className="chair-head" />
            <div className="chair-body" />
            <div className="chair-arm" />
            <div className="chair-base" />
          </div>
          <div className="art-razor" aria-hidden="true"><span /></div>
          <p className="art-caption">CORTA. CRIA.<br />REPITA.</p>
          <div className="art-index">01 / 03</div>
        </div>
        <div className="hero-bottomline">
          <span>CHARLES BARBER STUDIO · MOÇAMBIQUE</span>
          <a href="#servicos">DESCOBRE O STUDIO <span aria-hidden="true">↓</span></a>
        </div>
      </section>

      <section aria-labelledby="services-title" className="services section-wrap" id="servicos">
        <div className="section-heading">
          <div>
            <p className="eyebrow">O TEU MOMENTO, O TEU CORTE</p>
            <h2 id="services-title">Escolhe a tua <span>vibe.</span></h2>
          </div>
          <p className="section-aside">Detalhe em cada linha.<br />Atitude em cada corte.</p>
        </div>
        <div className="service-grid">
          {services.map((service, index) => (
            <article className={`service-card service-card-${index + 1}`} key={service.id}>
              <div className="service-topline">
                <span>0{index + 1} / SERVIÇO</span>
                <span aria-hidden="true" className="service-symbol">{service.symbol}</span>
              </div>
              <div>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
              </div>
              <div className="service-footer">
                <span>{service.duration}</span>
                <strong>{service.price} <small>MT</small></strong>
              </div>
            </article>
          ))}
        </div>
        <p className="price-note">Preços de referência — confirma o valor ao marcar.</p>
      </section>

      <section aria-labelledby="booking-title" className="booking-section" id="marcar">
        <div className="booking-intro">
          <p className="eyebrow"><span /> SEM FILAS. SÓ BOA ENERGIA.</p>
          <h2 id="booking-title">A cadeira<br />está <span>à tua espera.</span></h2>
          <p>Escolhe o serviço, o dia e a hora. O teu pedido fica guardado e o Charles confirma contigo.</p>
          <div className="booking-contact">
            <span className="contact-icon" aria-hidden="true">↗</span>
            <p>Preferes falar primeiro?<br /><a href={whatsappUrl} rel="noreferrer" target="_blank">WhatsApp +258 86 984 3419</a></p>
          </div>
        </div>
        <BookingForm />
      </section>

      <section aria-labelledby="studio-title" className="studio section-wrap" id="studio">
        <div className="studio-label">
          <span className="studio-star" aria-hidden="true">✳</span>
          <p>CHARLES<br />BARBER<br />STUDIO</p>
        </div>
        <div className="studio-copy">
          <p className="eyebrow">AQUI NÃO HÁ CORTES IGUAIS</p>
          <h2 id="studio-title">Criatividade<br />que se <span>vê.</span></h2>
          <p>O Charles acredita que cada pessoa tem o seu estilo. O trabalho é ouvir, criar e entregar um corte que é mesmo teu.</p>
          <a className="text-link" href={whatsappUrl} rel="noreferrer" target="_blank">
            Vamos conversar <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div aria-hidden="true" className="studio-graphic">
          <span className="graphic-circle" />
          <span className="graphic-word">FRESH</span>
          <span className="graphic-star">✳</span>
        </div>
      </section>

      <footer className="site-footer">
        <a aria-label="Charles Barber — início" className="brand" href="#">
          <Image alt="Charles Barber Mz" className="brand-mark" height={38} src="/logo.png" unoptimized width={38} />
          <span>CHARLES<small>BARBER STUDIO</small></span>
        </a>
        <p>Bom corte. Boa energia. Até já.</p>
        <a className="footer-whatsapp" href={whatsappUrl} rel="noreferrer" target="_blank">
          +258 86 984 3419 <span aria-hidden="true">↗</span>
        </a>
        <small className="copyright">© 2026 CHARLES BARBER</small>
      </footer>
    </main>
  );
}
