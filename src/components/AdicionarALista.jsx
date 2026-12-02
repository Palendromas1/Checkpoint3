import { useState } from 'react'
import { usePlataforma } from '../contexto/contexto.js'
import { adicionarItem } from '../dados/listas.js'
import { abrirComSetas } from '../hooks/useAcessibilidade.js'

export default function AdicionarALista({ obra }) {
  const { dados, executar } = usePlataforma()
  const [escolhida, setEscolhida] = useState('')
  const [mensagem, setMensagem] = useState('')
  const minhas = dados.listas.filter((lista) => lista.donoId === dados.usuarioAtual)
  const lista = minhas.find((item) => item.id === escolhida)

  if (minhas.length === 0) {
    return <p className="vazio">Quer montar uma sequência? <a href="#/listas/nova">Crie sua primeira lista</a>.</p>
  }

  return (
    <div className="campo">
      <label htmlFor="adicionar-lista">Adicionar a uma lista sua</label>
      <div className="linha">
        <select
          id="adicionar-lista"
          value={escolhida}
          onKeyDown={abrirComSetas}
          onChange={(e) => {
            setEscolhida(e.target.value)
            setMensagem('')
          }}
        >
          <option value="">Escolha uma lista</option>
          {minhas.map((item) => <option key={item.id} value={item.id}>{item.titulo}</option>)}
        </select>
        <button
          type="button"
          className="botao secundario"
          aria-disabled={!lista}
          onClick={() => {
            if (!lista) return
            if (lista.itens.some((item) => item.obraId === obra.id)) {
              setMensagem('Esta obra já está nessa lista.')
              return
            }
            executar(adicionarItem(lista.id, obra.id))
            setMensagem(`Adicionada a "${lista.titulo}".`)
          }}
        >
          Adicionar à lista
        </button>
      </div>
      <p className="mensagem" role="status">{mensagem}</p>
    </div>
  )
}
