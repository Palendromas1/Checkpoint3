import { usePlataforma } from '../contexto/contexto.js'
import Avatar from './Avatar.jsx'

const links = [
  { rota: '/', texto: 'Descobrir' },
  { rota: '/minha-lista', texto: 'Minha Lista' },
  { rota: '/listas', texto: 'Listas' },
  { rota: '/comunidades', texto: 'Comunidades' },
  { rota: '/amigos', texto: 'Amigos' },
  { rota: '/notificacoes', texto: 'Notificações' },
  { rota: '/configuracoes', texto: 'Configurações' },
  { rota: '/ajuda', texto: 'Ajuda' },
]

export default function Cabecalho({ rota }) {
  const { eu, naoLidas } = usePlataforma()
  const ativo = (destino) => (destino === '/' ? rota === '/' || rota === '/catalogo' : rota.startsWith(destino))

  return (
    <header className="topo">
      <a href="#/" className="logo" aria-label="Página inicial">
        <img src="/logo.png" alt="" width="44" height="44" />
      </a>
      <nav className="menu" aria-label="Principal">
        {links.map((link) => (
          <a key={link.rota} href={`#${link.rota}`} aria-current={ativo(link.rota) ? 'page' : undefined}>
            {link.texto}
            {link.rota === '/notificacoes' && naoLidas > 0 && (
              <span className="selo">
                <span className="oculto">, </span>
                {naoLidas}
                <span className="oculto"> não lidas</span>
              </span>
            )}
          </a>
        ))}
      </nav>
      <a
        href="#/perfil"
        className="botao-perfil"
        aria-label={`Perfil de ${eu.nome}`}
        aria-current={rota === '/perfil' ? 'page' : undefined}
        title="Seu perfil"
      >
        <Avatar foto={eu.foto} />
      </a>
    </header>
  )
}
