import { useEffect, useRef } from 'react'
import Cabecalho from './components/Cabecalho.jsx'
import { usePlataforma } from './contexto/contexto.js'
import { podeVerLista } from './dados/listas.js'
import { useDispensarPrevia, useResgateDeFoco } from './hooks/useAcessibilidade.js'
import { useRota } from './hooks/useRota.js'
import Catalogo, { CatalogoCompleto } from './paginas/Catalogo.jsx'
import Ajuda from './paginas/Ajuda.jsx'
import Amigos from './paginas/Amigos.jsx'
import Aviso from './paginas/Aviso.jsx'
import Comunidade from './paginas/Comunidade.jsx'
import ComunidadeFormulario from './paginas/ComunidadeFormulario.jsx'
import Comunidades from './paginas/Comunidades.jsx'
import Configuracoes from './paginas/Configuracoes.jsx'
import Lista from './paginas/Lista.jsx'
import ListaCompartilhada from './paginas/ListaCompartilhada.jsx'
import ListaFormulario from './paginas/ListaFormulario.jsx'
import Listas from './paginas/Listas.jsx'
import MinhaLista from './paginas/MinhaLista.jsx'
import Notificacoes from './paginas/Notificacoes.jsx'
import ObraFormulario from './paginas/ObraFormulario.jsx'
import UsuarioPerfil from './paginas/UsuarioPerfil.jsx'

const fixas = {
  '/': ['Descobrir', Catalogo],
  '/catalogo': ['Catálogo completo', CatalogoCompleto],
  '/minha-lista': ['Minha Lista', MinhaLista],
  '/comunidades': ['Comunidades', Comunidades],
  '/amigos': ['Amigos', Amigos],
  '/notificacoes': ['Notificações', Notificacoes],
  '/configuracoes': ['Configurações', Configuracoes],
  '/obras/nova': ['Cadastrar obra', ObraFormulario],
  '/ajuda': ['Ajuda', Ajuda],
  '/listas': ['Listas', Listas],
  '/listas/nova': ['Criar lista', ListaFormulario],
}

function escolherPagina(rota, dados) {
  if (fixas[rota]) {
    const [titulo, Pagina] = fixas[rota]
    return { titulo, conteudo: <Pagina key={rota} /> }
  }

  const [, secao, id, extra] = rota.split('/')

  if (secao === 'comunidades' && id === 'nova') {
    return { titulo: 'Criar comunidade', conteudo: <ComunidadeFormulario key={rota} obraInicial={Number(extra) || ''} /> }
  }

  if (secao === 'comunidades') {
    const comunidade = dados.comunidades.find((item) => item.id === id)
    if (comunidade) return { titulo: comunidade.nome, conteudo: <Comunidade key={id} comunidade={comunidade} /> }
  }

  if (rota === '/perfil' || secao === 'usuarios') {
    const usuario = dados.usuarios.find((item) => item.id === (rota === '/perfil' ? dados.usuarioAtual : id))
    if (usuario) {
      return { titulo: rota === '/perfil' ? 'Perfil' : usuario.nome, conteudo: <UsuarioPerfil key={usuario.id} usuario={usuario} /> }
    }
  }

  if (secao === 'compartilhada' && id) {
    return { titulo: 'Lista compartilhada', conteudo: <ListaCompartilhada key={id} codigo={id} /> }
  }

  if (secao === 'listas') {
    const lista = dados.listas.find((item) => item.id === id)
    if (lista && extra === 'editar' && lista.donoId === dados.usuarioAtual) {
      return { titulo: 'Editar lista', conteudo: <ListaFormulario key={rota} lista={lista} /> }
    }
    if (lista && !extra && podeVerLista(dados, lista, dados.usuarioAtual)) {
      return { titulo: lista.titulo, conteudo: <Lista key={id} lista={lista} /> }
    }
  }

  if (secao === 'obras') {
    const obra = dados.obras.find((item) => String(item.id) === id && item.criadorId === dados.usuarioAtual)
    if (obra) return { titulo: 'Editar obra', conteudo: <ObraFormulario key={id} obra={obra} /> }
  }

  return {
    titulo: 'Página não encontrada',
    conteudo: <Aviso titulo="Página não encontrada" texto="O endereço acessado não existe ou não está disponível." />,
  }
}

export default function App() {
  const rota = useRota()
  useResgateDeFoco()
  useDispensarPrevia()
  const { dados } = usePlataforma()
  const principal = useRef(null)
  const rotaAnterior = useRef(rota)
  const { titulo, conteudo } = escolherPagina(rota, dados)

  useEffect(() => {
    document.title = `${titulo} · A`
  }, [titulo])

  useEffect(() => {
    if (rotaAnterior.current === rota) return
    rotaAnterior.current = rota
    window.scrollTo(0, 0)
    principal.current.focus({ preventScroll: true })
  }, [rota])

  return (
    <>
      <button type="button" className="pular" onClick={() => principal.current.focus()}>
        Pular para o conteúdo
      </button>
      <Cabecalho rota={rota} />
      <main ref={principal} tabIndex="-1">
        {conteudo}
      </main>
    </>
  )
}
