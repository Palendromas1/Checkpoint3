import { useState } from 'react'
import Fileira from '../components/Fileira.jsx'
import ModalObra from '../components/ModalObra.jsx'
import { usePlataforma } from '../contexto/contexto.js'

export default function MinhaLista() {
  const { obras, completos, dados } = usePlataforma()
  const [aberta, setAberta] = useState(null)
  const feitas = obras.filter((obra) => completos.includes(obra.id))
  const cadastradas = obras.filter((obra) => obra.criadorId === dados.usuarioAtual)

  return (
    <>
      <h1 className="titulo-pagina">Minha Lista</h1>
      <Fileira
        id="titulo-concluidas"
        titulo={`Concluídas (${feitas.length} de ${obras.length})`}
        obras={feitas}
        aoAbrir={setAberta}
        vazio="Sua lista está vazia. Marque obras como concluídas no catálogo."
      />
      <Fileira
        id="titulo-cadastradas"
        titulo={`Cadastradas por você (${cadastradas.length})`}
        obras={cadastradas}
        aoAbrir={setAberta}
        vazio="Você ainda não cadastrou obras."
      />
      <p className="secao acoes">
        <a className="botao" href="#/obras/nova">Cadastrar obra</a>
        <a className="botao secundario" href="#/">Ir para o catálogo</a>
      </p>
      {aberta && <ModalObra obra={aberta} aoFechar={() => setAberta(null)} />}
    </>
  )
}
