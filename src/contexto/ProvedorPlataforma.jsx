import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CHAVE, interpretar, salvar } from '../dados/armazenamento.js'
import {
  aplicarPreferencias,
  aplicarTema,
  configDe,
  guardarPreferencias,
  guardarTema,
  lerPreferencias,
  lerTema,
  PADRAO_PREFERENCIAS,
} from '../dados/configuracoes.js'
import { EVENTO_FALHA } from '../dados/falhas.js'
import { obras as obrasBase } from '../dados/obras.js'
import { ContextoPlataforma } from './contexto.js'

export default function ProvedorPlataforma({ iniciais, children }) {
  const [dados, setDados] = useState(iniciais)
  const [mensagem, setMensagem] = useState('')
  const [tema, setTema] = useState(lerTema)
  const [preferencias, setPreferencias] = useState(lerPreferencias)
  const relogio = useRef(null)

  const [falhaAoSalvar, setFalhaAoSalvar] = useState(false)

  useEffect(() => {
    const registrar = () => setFalhaAoSalvar(true)
    window.addEventListener(EVENTO_FALHA, registrar)
    return () => window.removeEventListener(EVENTO_FALHA, registrar)
  }, [])

  useEffect(() => salvar(dados), [dados])

  useEffect(() => {
    function sincronizar(evento) {
      const novos = evento.key === CHAVE && interpretar(evento.newValue)
      if (novos) setDados(novos)
    }
    window.addEventListener('storage', sincronizar)
    return () => window.removeEventListener('storage', sincronizar)
  }, [])

  useEffect(() => {
    aplicarTema(tema)
    if (tema !== 'sistema') return undefined
    const consulta = matchMedia('(prefers-color-scheme: light)')
    const acompanhar = () => aplicarTema('sistema')
    consulta.addEventListener('change', acompanhar)
    return () => consulta.removeEventListener('change', acompanhar)
  }, [tema])

  useEffect(() => aplicarPreferencias(preferencias), [preferencias])

  const avisar = useCallback((texto) => {
    clearTimeout(relogio.current)
    setMensagem(texto)
    relogio.current = setTimeout(() => setMensagem(''), 5000)
  }, [])

  const executar = useCallback(
    (acao, aviso) => {
      setDados(acao)
      if (aviso) avisar(aviso)
    },
    [avisar],
  )

  const escolherTema = useCallback((escolha) => {
    guardarTema(escolha)
    setTema(escolha)
  }, [])

  const definirPreferencia = useCallback((chave, valor) => {
    setPreferencias((atual) => {
      const novas = { ...atual, [chave]: valor }
      guardarPreferencias(novas)
      return novas
    })
  }, [])

  const restaurarAparencia = useCallback(() => {
    guardarTema('sistema')
    guardarPreferencias(PADRAO_PREFERENCIAS)
    setTema('sistema')
    setPreferencias({ ...PADRAO_PREFERENCIAS })
  }, [])

  const valor = useMemo(() => {
    const usuarios = new Map(dados.usuarios.map((usuario) => [usuario.id, usuario]))
    const mediaDe = (obraId) => {
      const notas = Object.values(dados.avaliacoes[obraId] || {})
      const media = notas.length ? notas.reduce((soma, nota) => soma + nota, 0) / notas.length : 0
      return { media, total: notas.length, minha: dados.avaliacoes[obraId]?.[dados.usuarioAtual] || 0 }
    }
    const minhasNotificacoes = dados.notificacoes.filter((item) => item.usuarioId === dados.usuarioAtual)
    return {
      dados,
      executar,
      avisar,
      eu: usuarios.get(dados.usuarioAtual),
      nomeDe: (id) => usuarios.get(id)?.nome || 'Usuário removido',
      obras: [...obrasBase, ...dados.obras],
      completos: dados.completos[dados.usuarioAtual] || [],
      mediaDe,
      configDe: (id) => configDe(dados, id),
      minhaConfig: configDe(dados, dados.usuarioAtual),
      notificacoes: minhasNotificacoes,
      naoLidas: minhasNotificacoes.filter((item) => !item.lida).length,
      tema,
      escolherTema,
      preferencias,
      definirPreferencia,
      restaurarAparencia,
    }
  }, [dados, executar, avisar, tema, escolherTema, preferencias, definirPreferencia, restaurarAparencia])

  return (
    <ContextoPlataforma.Provider value={valor}>
      {falhaAoSalvar && (
        <p className="alerta alerta-topo" role="alert">
          Não foi possível salvar neste navegador. As alterações serão perdidas ao recarregar. Verifique se o
          armazenamento está bloqueado ou cheio.
        </p>
      )}
      {children}
      <div className="aviso-flutuante" role="status">
        {mensagem && <p>{mensagem}</p>}
      </div>
    </ContextoPlataforma.Provider>
  )
}
