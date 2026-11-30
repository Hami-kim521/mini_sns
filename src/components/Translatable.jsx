import { useState } from 'react'
import { useLang } from '../lib/i18n.jsx'

// 영어 원고가 없는 한국어 글을, 사용자가 누를 때만 무료 번역 API(MyMemory)로 번역합니다.
// 한 번에 보낼 수 있는 길이가 짧아 UTF-8 500바이트 이하로 나눕니다.
function chunk(text, limit = 480) {
  const bytes = new TextEncoder()
  const parts = []
  let buffer = ''
  for (const char of text) {
    if (bytes.encode(buffer + char).length > limit) {
      const cut = Math.max(buffer.lastIndexOf('\n'), buffer.lastIndexOf(' '))
      const end = cut > 0 ? cut + 1 : buffer.length
      parts.push(buffer.slice(0, end))
      buffer = buffer.slice(end)
    }
    buffer += char
  }
  if (buffer) parts.push(buffer)
  return parts
}

async function translate(text) {
  const out = []
  // 줄바꿈을 보존하기 위해 줄 단위로 번역합니다.
  for (const line of text.split('\n')) {
    let result = ''
    for (const part of line.trim() ? chunk(line) : []) {
      const url = `https://api.mymemory.translated.net/get?langpair=ko|en&q=${encodeURIComponent(part)}`
      const res = await fetch(url)
      const data = await res.json()
      if (!res.ok || Number(data.responseStatus) !== 200) throw new Error('translate failed')
      result += `${data.responseData.translatedText} `
    }
    out.push(result.trim())
  }
  return out.join('\n')
}

export default function Translatable({ text, className }) {
  const { lang, t } = useLang()
  const [state, setState] = useState({ status: 'idle', result: '' })
  if (!text) return null

  const canTranslate = lang === 'en' && /[가-힣]/.test(text)
  const showResult = canTranslate && state.status === 'shown'

  const toggle = async () => {
    if (state.result) {
      setState((s) => ({ ...s, status: s.status === 'shown' ? 'idle' : 'shown' }))
      return
    }
    setState({ status: 'loading', result: '' })
    try {
      setState({ status: 'shown', result: await translate(text) })
    } catch {
      setState({ status: 'error', result: '' })
    }
  }

  return (
    <div className={className}>
      <p className="pre">{showResult ? state.result : text}</p>
      {canTranslate && (
        <p className="translate">
          <button type="button" className="text-btn" onClick={toggle} disabled={state.status === 'loading'}>
            {state.status === 'loading' ? t('translating') : showResult ? t('original') : t('translate')}
          </button>
          {showResult && <small>{t('machineNote')}</small>}
          {state.status === 'error' && <small role="alert">{t('translateFail')}</small>}
        </p>
      )}
    </div>
  )
}
