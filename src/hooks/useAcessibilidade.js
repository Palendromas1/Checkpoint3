import { useEffect } from 'react'

const TECLAS_QUE_MUDAM = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown']

export function abrirComSetas(evento) {
  const select = evento.currentTarget
  if (evento.altKey || evento.ctrlKey || evento.metaKey || !select.showPicker) return
  const digitando = evento.key.length === 1 && evento.key !== ' '
  if (!digitando && !TECLAS_QUE_MUDAM.includes(evento.key)) return
  evento.preventDefault()
  try {
    select.showPicker()
  } catch {
    select.focus()
  }
}

export function fecharComEsc(evento) {
  const painel = evento.currentTarget
  if (evento.key !== 'Escape' || !painel.open) return
  evento.preventDefault()
  painel.open = false
  painel.querySelector('summary').focus()
}

export function useResgateDeFoco() {
  useEffect(() => {
    function acompanhar(evento) {
      const alvo = evento.target.closest?.('button, a, input, select, summary')
      if (!alvo) return
      const regioes = []
      for (let no = alvo.parentElement; no; no = no.parentElement) {
        if (no.matches('section, article, main')) regioes.push(no)
      }
      setTimeout(() => {
        const ativo = document.activeElement
        if (ativo !== document.body && !(ativo === alvo && alvo.disabled)) return
        const destino = regioes.find((regiao) => regiao.isConnected) || document.querySelector('main')
        if (!destino) return
        if (!destino.hasAttribute('tabindex')) destino.setAttribute('tabindex', '-1')
        destino.focus({ preventScroll: true })
      }, 80)
    }
    document.addEventListener('click', acompanhar, true)
    return () => document.removeEventListener('click', acompanhar, true)
  }, [])
}

export function useDispensarPrevia() {
  useEffect(() => {
    const raiz = document.documentElement
    let cartao = null
    const dispensar = (evento) => {
      if (evento.key === 'Escape') raiz.dataset.semPrevia = 'sim'
    }
    const restaurar = (evento) => {
      const novo = evento.target.closest?.('.card')
      if (novo && novo !== cartao) delete raiz.dataset.semPrevia
      cartao = novo
    }
    document.addEventListener('keydown', dispensar)
    document.addEventListener('pointerover', restaurar)
    document.addEventListener('focusin', restaurar)
    return () => {
      document.removeEventListener('keydown', dispensar)
      document.removeEventListener('pointerover', restaurar)
      document.removeEventListener('focusin', restaurar)
    }
  }, [])
}
