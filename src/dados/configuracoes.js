import { avisarFalhaAoSalvar } from './falhas.js'

export const PADRAO_PREFERENCIAS = { fonte: 'normal', movimento: 'padrao', contraste: 'padrao', capas: true, pais: 'BR', chaveTmdb: '' }

export const PADRAO_USUARIO = {
  privacidade: { perfil: 'todos', comunidades: true, concluidas: true, aceitarAmizades: true },
  notificacoes: { ativas: true, comentarios: true, moderacao: true, amizades: true, novosTopicos: false, listas: true },
}

export function configDe(dados, usuarioId) {
  const salva = dados.configuracoes?.[usuarioId] || {}
  return {
    privacidade: { ...PADRAO_USUARIO.privacidade, ...salva.privacidade },
    notificacoes: { ...PADRAO_USUARIO.notificacoes, ...salva.notificacoes },
  }
}

export function lerPreferencias() {
  try {
    const salvas = JSON.parse(localStorage.getItem('preferencias'))
    const validas = Object.fromEntries(
      Object.entries(PADRAO_PREFERENCIAS)
        .filter(([chave, padrao]) => typeof salvas?.[chave] === typeof padrao)
        .map(([chave]) => [chave, salvas[chave]]),
    )
    return { ...PADRAO_PREFERENCIAS, ...validas }
  } catch {
    return { ...PADRAO_PREFERENCIAS }
  }
}

export function aplicarPreferencias(preferencias) {
  const raiz = document.documentElement.dataset
  raiz.fonte = preferencias.fonte
  raiz.movimento = preferencias.movimento
  raiz.contraste = preferencias.contraste
}

export function aplicarTema(escolha) {
  const claroPreferido = matchMedia('(prefers-color-scheme: light)').matches
  const escuro = escolha === 'sistema' ? !claroPreferido : escolha === 'escuro'
  document.documentElement.dataset.tema = escuro ? 'escuro' : 'claro'
}

export function lerTema() {
  try {
    const salvo = localStorage.getItem('tema')
    return salvo === 'claro' || salvo === 'escuro' ? salvo : 'sistema'
  } catch {
    return 'sistema'
  }
}

export function guardarTema(escolha) {
  try {
    if (escolha === 'sistema') localStorage.removeItem('tema')
    else localStorage.setItem('tema', escolha)
  } catch {
    avisarFalhaAoSalvar()
  }
}

export function guardarPreferencias(preferencias) {
  try {
    localStorage.setItem('preferencias', JSON.stringify(preferencias))
  } catch {
    avisarFalhaAoSalvar()
  }
}
