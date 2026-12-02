import { useId, useState } from 'react'

function validar(campo, bruto, valores) {
  const valor = String(bruto).trim()
  if (!valor) return campo.opcional ? '' : 'Preencha este campo antes de enviar.'
  if (campo.minimo && valor.length < campo.minimo) return `Digite pelo menos ${campo.minimo} caracteres.`
  if (campo.tipo === 'number') {
    const numero = Number(valor)
    if (!Number.isInteger(numero) || numero < campo.de || numero > campo.ate) {
      return `Informe um número entre ${campo.de} e ${campo.ate}.`
    }
  }
  if (campo.tipo === 'date' && !/^(19|20)\d{2}-\d{2}-\d{2}$/.test(valor)) return 'Informe uma data válida.'
  return campo.validar?.(valor, valores) || ''
}

export default function Formulario({ campos, inicial = {}, botao, aoSalvar, aoCancelar, focar, escCancela }) {
  const vazio = () => Object.fromEntries(campos.map((c) => [c.nome, inicial[c.nome] ?? c.opcoes?.[0]?.valor ?? '']))
  const [valores, setValores] = useState(vazio)
  const [erros, setErros] = useState({})
  const id = useId()
  const visiveis = campos.filter((campo) => !campo.mostrar || campo.mostrar(valores))

  function enviar(evento) {
    evento.preventDefault()
    const formulario = evento.currentTarget
    const novos = {}
    visiveis.forEach((campo) => {
      const erro = validar(campo, valores[campo.nome], valores)
      if (erro) novos[campo.nome] = erro
    })
    setErros(novos)

    const primeiro = Object.keys(novos)[0]
    if (primeiro) {
      formulario.elements[primeiro].focus()
      return
    }

    aoSalvar(Object.fromEntries(Object.entries(valores).map(([nome, valor]) => [nome, String(valor).trim()])))
    if (Object.keys(inicial).length === 0) setValores(vazio())
  }

  return (
    <form
      className="formulario"
      onSubmit={enviar}
      noValidate
      onKeyDown={(evento) => {
        if (!escCancela || evento.key !== 'Escape') return
        evento.preventDefault()
        evento.stopPropagation()
        aoCancelar()
      }}
    >
      {visiveis.map((campo, indice) => {
        const idCampo = `${id}-${campo.nome}`
        const comuns = {
          id: idCampo,
          name: campo.nome,
          value: valores[campo.nome],
          autoFocus: focar && indice === 0,
          'aria-invalid': erros[campo.nome] ? true : undefined,
          'aria-required': campo.opcional ? undefined : true,
          'aria-describedby':
            [erros[campo.nome] && `${idCampo}-erro`, campo.tipo === 'textarea' && campo.maximo && `${idCampo}-limite`]
              .filter(Boolean)
              .join(' ') || undefined,
          autoComplete: campo.autocompletar || 'off',
          onChange: (evento) => {
            setValores({ ...valores, [campo.nome]: evento.target.value })
            setErros({ ...erros, [campo.nome]: '' })
          },
        }

        return (
          <div className="campo" key={campo.nome}>
            <label htmlFor={idCampo}>
              {typeof campo.rotulo === 'function' ? campo.rotulo(valores) : campo.rotulo}
              {campo.opcional && ' (opcional)'}
            </label>
            {campo.opcoes ? (
              <select {...comuns}>
                {campo.opcoes.map((opcao) => (
                  <option key={opcao.valor} value={opcao.valor}>{opcao.texto}</option>
                ))}
              </select>
            ) : campo.tipo === 'textarea' ? (
              <textarea {...comuns} rows="3" maxLength={campo.maximo} />
            ) : (
              <input
                {...comuns}
                type={campo.tipo === 'date' ? 'date' : 'text'}
                inputMode={campo.tipo === 'number' ? 'numeric' : undefined}
                maxLength={campo.maximo}
              />
            )}
            {campo.tipo === 'textarea' && campo.maximo && (
              <p className="limite" id={`${idCampo}-limite`}>
                {String(valores[campo.nome]).length} de {campo.maximo} caracteres
              </p>
            )}
            {erros[campo.nome] && (
              <p className="erro" id={`${idCampo}-erro`} role="alert">{erros[campo.nome]}</p>
            )}
          </div>
        )
      })}
      <div className="acoes">
        <button type="submit" className="botao">{botao}</button>
        {aoCancelar && (
          <button type="button" className="botao secundario" onClick={aoCancelar}>Cancelar</button>
        )}
      </div>
    </form>
  )
}
