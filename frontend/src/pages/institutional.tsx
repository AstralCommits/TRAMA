import { useState } from 'react';
import {
  ArrowUpRight,
  ChartNoAxesCombined,
  Layers,
  Menu,
  Scissors,
  Sprout,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand-logo';
import { FlowerSvg, NeedleThread, StitchWave, VillageLine } from '@/components/home-art';
import { SertaoBand } from '@/components/sertao-art';

const navigation = [
  ['Início', 'inicio'],
  ['Sobre nós', 'sobre'],
  ['Conheça a TRAMA', 'plataforma'],
  ['Método', 'metodo'],
  ['Como funciona', 'como'],
  ['Benefícios', 'beneficios'],
];

const features = [
  {
    icon: ChartNoAxesCombined,
    title: 'Enxergue suas vendas',
    description: 'Acompanhe faturamento, produtos e categorias com indicadores que ajudam a entender o ritmo do seu negócio.',
  },
  {
    icon: Layers,
    title: 'Organize a operação',
    description: 'Reúna estoque, produção, pedidos, clientes e informações financeiras em um só espaço de trabalho.',
  },
  {
    icon: Sprout,
    title: 'Decida com mais clareza',
    description: 'Compare períodos, observe tendências e simule possibilidades usando os dados registrados na plataforma.',
  },
];

export function Institutional({ enter }: { enter: (mode: string) => void }) {
  const [menu, setMenu] = useState(false);
  const closeMenu = () => setMenu(false);

  return (
    <>
      <header className="site-nav home-nav">
        <a className="site-logo-link" href="#inicio" aria-label="TRAMA — início" onClick={closeMenu}>
          <BrandLogo variant="wordmark" />
        </a>
        <span className="home-nav-divider" aria-hidden="true" />
        <button
          className="mobile-toggle site-mobile-toggle"
          aria-label={menu ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
          type="button"
        >
          {menu ? <X /> : <Menu />}
        </button>
        <nav className={menu ? 'open' : ''} aria-label="Navegação principal">
          {navigation.map(([label, id]) => (
            <a key={id} href={`#${id}`} onClick={closeMenu} aria-current={id === 'inicio' ? 'page' : undefined}>{label}</a>
          ))}
          <button className="text-button site-login" type="button" onClick={() => { closeMenu(); enter('Entrar'); }}>
            Entrar
          </button>
          <button className="site-signup" type="button" onClick={() => { closeMenu(); enter('Cadastrar-se'); }}>
            Cadastrar-se <ArrowUpRight size={16} />
          </button>
        </nav>
      </header>

      <main className="site-main">

        <section id="inicio" className="home-hero">
          <FlowerSvg className="home-flower home-flower-top" />
          <div className="home-hero-copy">
            <div className="home-eyebrow">FEITA NO AGRESTE, PENSADA PARA VOCÊ.</div>
            <h1>
              Quem tece o futuro<br />precisa de{' '}
              <span className="home-stitch-highlight">uma boa trama.<NeedleThread className="home-needle" /></span>
            </h1>
            <p>
              Da oficina à feira, do primeiro corte à próxima conquista.<br />
              Gestão e inteligência comercial para quem faz a moda acontecer.
            </p>
            <div className="home-hero-actions">
              <button type="button" className="home-button-primary" onClick={() => enter('Cadastrar-se')}>
                Começar agora <ArrowUpRight size={18} />
              </button>
              <a className="home-button-outline" href="#plataforma">Conhecer a plataforma</a>
            </div>
            <button className="home-demo-link" type="button" onClick={() => enter('Entrar na demonstração')}>
              Entrar na demonstração <span aria-hidden="true">→</span>
            </button>
          </div>
          <div className="home-hero-art">
            <img
              className="home-hero-photo"
              src="/images/home-oficina.jpg"
              alt="Ateliê de confecção com manequim vestindo chita vermelha, máquina de costura, carretéis, notebook com o painel da TRAMA e tecidos estampados, com cactos e o pôr do sol do sertão na janela."
              width={1536}
              height={864}
            />
            <div className="stitch-tag home-stitch-tag">
              <Scissors size={24} />
              <span>Raízes locais.<br /><strong>Novas possibilidades.</strong></span>
            </div>
          </div>
          <div className="hero-bottom home-cities">
            <span>SANTA CRUZ DO CAPIBARIBE</span>
            <span className="star">✳</span>
            <span>TORITAMA</span>
            <span className="star">✳</span>
            <span>CARUARU</span>
          </div>
        </section>

        <div className="home-wave" aria-hidden="true">
          <StitchWave className="home-wave-line" />
          <FlowerSvg className="home-flower home-flower-left" />
          <FlowerSvg className="home-flower home-flower-mid" />
        </div>

        <section className="home-bridge" aria-labelledby="home-bridge-title">
          <div className="home-bridge-photo">
            <img
              className="home-bridge-rack"
              src="/images/home-arara.jpg"
              alt="Arara com camisetas amarela, laranja, vermelha, branca e verde ao lado de uma cortina de chita vermelha."
              width={1536}
              height={864}
              loading="lazy"
            />
          </div>
          <div className="home-bridge-copy">
            <h2 id="home-bridge-title">
              A TRAMA é a ponte entre{' '}<br />a <mark>tradição do Agreste</mark> e as{' '}<br />novas oportunidades da moda.
            </h2>
            <p>Tecnologia, gestão e conexão para fortalecer confecções, ateliês e empreendedores da nossa região.</p>
          </div>
          <VillageLine className="home-bridge-village" />
        </section>

        <section id="sobre" className="story story-origin">
          <div>
            <span className="eyebrow">01 / NOSSA ORIGEM</span>
            <h2>A força é daqui.<br />O futuro também.</h2>
          </div>
          <div className="story-copy">
            <p>O Agreste sabe transformar trabalho em oportunidade. A TRAMA nasce desse jeito de fazer: com os pés no chão, respeito por quem produz e informação que ajuda a decidir.</p>
            <p>Uma plataforma pensada para confecções, oficinas e empresas da cadeia têxtil de Pernambuco — do cadastro inicial à gestão diária do negócio.</p>
            <a href="#como" className="inline-link">Conheça nosso jeito de trabalhar <ArrowUpRight size={15} /></a>
          </div>
        </section>

        <section id="plataforma" className="platform">
          <div className="platform-heading">
            <div>
              <span className="eyebrow">02 / CONHEÇA A TRAMA</span>
              <h2>Seu negócio inteiro.<br />Sem perder o fio.</h2>
            </div>
            <p>Uma visão conectada da rotina da sua empresa, para organizar o presente e planejar os próximos passos.</p>
          </div>
          <div className="offers">
            {features.map(({ icon: Icon, title, description }, index) => (
              <article key={title}>
                <div className="offer-index">0{index + 1}</div>
                <span className="offer-icon"><Icon size={24} strokeWidth={1.9} /></span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="metodo" className="method">
          <div className="method-heading">
            <span className="eyebrow">03 / NOSSO MÉTODO</span>
            <h2>Conhecer. Conectar.<br /><em>Crescer.</em></h2>
            <p>Primeiro, entendemos sua rotina. Depois, conectamos as informações. Assim, cada decisão ganha contexto — sem prometer resultados ou substituir sua experiência.</p>
          </div>
          <div className="method-steps">
            <article><span>01</span><h3>Crie seu espaço</h3><p>Cadastre sua conta e informe os dados da sua confecção.</p></article>
            <article><span>02</span><h3>Organize a rotina</h3><p>Registre vendas, estoque, produção, pedidos e equipe.</p></article>
            <article><span>03</span><h3>Acompanhe e decida</h3><p>Use indicadores, tendências e simulações para apoiar suas escolhas.</p></article>
          </div>
        </section>

        <section id="como" className="story how-it-works">
          <div>
            <span className="eyebrow">04 / COMO FUNCIONA</span>
            <h2>Do seu jeito,<br />passo a passo.</h2>
          </div>
          <ol>
            <li>Crie sua conta ou entre na demonstração.</li>
            <li>Organize vendas, estoque e produção da sua confecção.</li>
            <li>Acompanhe indicadores e use as análises para apoiar suas decisões.</li>
          </ol>
        </section>

        <section id="beneficios" className="closing">
          <div className="closing-content">
            <span className="eyebrow">MAIS CLAREZA. MENOS PONTAS SOLTAS.</span>
            <h2>O próximo capítulo do seu negócio começa aqui.</h2>
            <p>Uma plataforma feita para acompanhar a força de quem movimenta o mercado têxtil do Agreste.</p>
            <div className="closing-actions">
              <button type="button" onClick={() => enter('Cadastrar-se')}>Criar minha conta <ArrowUpRight size={18} /></button>
              <button type="button" className="outline-button" onClick={() => enter('Entrar na demonstração')}>Conhecer a demonstração</button>
            </div>
          </div>
          <div className="closing-seal" aria-hidden="true">
            <img className="closing-seal-logo" src="/images/trama-logo-t.png" alt="" width={389} height={512} /><span>TRAMA</span>
            <small>TECENDO RELAÇÕES<br />NO MERCADO DO AGRESTE</small>
          </div>
        </section>
        <SertaoBand className="home-foot-art" />
      </main>
    </>
  );
}
