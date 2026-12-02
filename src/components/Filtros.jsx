import { useId } from 'react'
import { abrirComSetas } from '../hooks/useAcessibilidade.js'
import { chipsDe, erroDePeriodo, FILTROS_VAZIOS, opcoesDe, remover, rotulosDeLista } from '../dados/filtros.js'

function AdicionarEm({ campo, filtros, aoMudar, obras }) {
  const id = useId()
  const disponiveis = opcoesDe(obras, campo).filter((valor) => !filtros[campo].includes(valor))

  return (
    <div className="campo">
      <label htmlFor={id}>{rotulosDeLista[campo]}</label>
      <select
        id={id}
        value=""
        onKeyDown={abrirComSetas}
        disabled={disponiveis.length === 0}
        onChange={(evento) => aoMudar({ ...filtros, [campo]: [...filtros[campo], evento.target.value] })}
      >
        <option value="">{disponiveis.length ? 'Adicionar filtro…' : 'Todos já adicionados'}</option>
        {disponiveis.map((valor) => (
          <option key={valor} value={valor}>{valor}</option>
        ))}
      </select>
    </div>
  )
}

function CampoSimples({ rotulo, children }) {
  const id = useId()
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      {children(id)}
    </div>
  )
}

export default function Filtros({ filtros, aoMudar, obras }) {
  const chips = chipsDe(filtros)
  const erro = erroDePeriodo(filtros)
  const altera = (campo) => (evento) => aoMudar({ ...filtros, [campo]: evento.target.value })
  const numero = (campo) => (evento) => aoMudar({ ...filtros, [campo]: evento.target.value.replace(/\D/g, '').slice(0, 4) })

  return (
    <div className="filtros-corpo">
      <p className="vazio">Os filtros se combinam: a obra precisa atender a todos. Dentro de um mesmo filtro, vale qualquer valor escolhido.</p>

      <div className="grade-filtros">
        <CampoSimples rotulo="Título, autor ou elenco">
          {(id) => <input id={id} type="search" value={filtros.texto} autoComplete="off" onChange={altera('texto')} />}
        </CampoSimples>
        {Object.keys(rotulosDeLista).map((campo) => (
          <AdicionarEm key={campo} campo={campo} filtros={filtros} aoMudar={aoMudar} obras={obras} />
        ))}
        <CampoSimples rotulo="Lançada a partir de (ano)">
          {(id) => <input id={id} type="text" inputMode="numeric" placeholder="Ex.: 2006" value={filtros.anoDe} onChange={numero('anoDe')} />}
        </CampoSimples>
        <CampoSimples rotulo="Lançada até (ano)">
          {(id) => <input id={id} type="text" inputMode="numeric" placeholder="Ex.: 2020" value={filtros.anoAte} onChange={numero('anoAte')} />}
        </CampoSimples>
        <CampoSimples rotulo="Avaliação mínima">
          {(id) => (
            <select id={id} value={filtros.notaMinima} onChange={altera('notaMinima')}>
              <option value="">Qualquer</option>
              {[2, 3, 3.5, 4].map((nota) => (
                <option key={nota} value={nota}>{`${nota} ★ ou mais`.replace('.', ',')}</option>
              ))}
            </select>
          )}
        </CampoSimples>
        <CampoSimples rotulo="Status">
          {(id) => (
            <select id={id} value={filtros.status} onChange={altera('status')}>
              <option value="">Todas</option>
              <option value="feitas">Concluídas por mim</option>
              <option value="pendentes">Ainda não concluídas</option>
            </select>
          )}
        </CampoSimples>
      </div>
      {erro && <p className="erro periodo" role="alert">{erro}</p>}

      {chips.length > 0 && (
        <div className="chips-ativos">
          <ul aria-label="Filtros ativos">
            {chips.map((chip) => (
              <li key={chip.texto}>
                <button
                  type="button"
                  className="chip removivel"
                  aria-label={`Remover filtro ${chip.texto}`}
                  onClick={() => aoMudar(remover(filtros, chip))}
                >
                  {chip.texto} <span aria-hidden="true">✕</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="botao secundario pequeno" onClick={() => aoMudar(FILTROS_VAZIOS)}>
            Limpar todos os filtros
          </button>
        </div>
      )}
    </div>
  )
}
