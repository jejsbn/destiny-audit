const API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY
const API_URL = import.meta.env.VITE_API_URL || 'https://api.deepseek.com'

/**
 * 发送聊天请求，非流式传输（返回完整 JSON 响应）
 * @param {Array} messages - 消息数组，格式: [{ role: 'user'|'system', content: '...' }]
 * @returns {Promise<Object>} 完整的响应对象
 */
export async function postChatJson(messages) {
  if (!API_KEY) {
    throw new Error('API Key 未配置，请在 .env 文件中设置 VITE_DEEPSEEK_API_KEY')
  }

  try {
    const response = await fetch(`${API_URL}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages,
        stream: false,
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      const error = new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`)
      error.status = response.status
      throw error
    }

    return await response.json()
  } catch (err) {
    if (err.status !== undefined) throw err
    const netErr = err instanceof TypeError && err.message?.includes('fetch')
      ? new Error('网络连接失败，请检查网络设置')
      : new Error(err.message || '请求失败')
    netErr.status = netErr.message.includes('网络') ? 0 : undefined
    throw netErr
  }
}

/**
 * 发送聊天请求，支持流式传输（使用 fetch API，兼容浏览器环境）
 * @param {Array} messages - 消息数组，格式: [{ role: 'user', content: '...' }]
 * @param {Function} onChunk - 流式数据回调函数 (chunk: string) => void
 * @param {Function} onComplete - 完成回调函数 (fullText: string) => void
 * @param {Function} onError - 错误回调函数 (error: Error) => void
 * @returns {Promise<void>}
 */
export async function postChat(messages, { onChunk, onComplete, onError } = {}) {
  if (!API_KEY) {
    const error = new Error('API Key 未配置，请在 .env 文件中设置 VITE_DEEPSEEK_API_KEY')
    onError?.(error)
    throw error
  }

  try {
    const response = await fetch(`${API_URL}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages,
        stream: true,
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      const error = new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`)
      error.status = response.status
      onError?.(error)
      throw error
    }

    if (!response.body) {
      const error = new Error('响应体为空')
      onError?.(error)
      throw error
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let fullText = ''
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()

      if (done) {
        // 处理缓冲区中剩余的数据
        if (buffer.trim()) {
          const lines = buffer.split('\n')
          for (const line of lines) {
            if (line.trim() === '' || line.startsWith(':')) continue
            if (line.startsWith('data: ')) {
              const data = line.slice(6).trim()
              if (data === '[DONE]' || !data) continue

              try {
                const parsed = JSON.parse(data)
                const content = parsed.choices?.[0]?.delta?.content || ''
                if (content) {
                  fullText += content
                  onChunk?.(content)
                }
              } catch (e) {
                // 忽略 JSON 解析错误
              }
            }
          }
        }
        onComplete?.(fullText)
        break
      }

      // 解码二进制数据为文本
      const chunk = decoder.decode(value, { stream: true })
      buffer += chunk

      // 按行分割数据
      const lines = buffer.split('\n')
      buffer = lines.pop() || '' // 保留最后一个不完整的行

      // 处理完整的行
      for (const line of lines) {
        if (line.trim() === '' || line.startsWith(':')) continue

        if (line.startsWith('data: ')) {
          const data = line.slice(6).trim()
          if (data === '[DONE]') {
            onComplete?.(fullText)
            return
          }

          if (!data) continue

          try {
            const parsed = JSON.parse(data)
            const content = parsed.choices?.[0]?.delta?.content || ''
            if (content) {
              fullText += content
              onChunk?.(content)
            }
          } catch (e) {
            // 忽略 JSON 解析错误，继续处理下一行
            console.warn('解析 JSON 失败:', e.message, '原始数据:', data)
          }
        }
      }
    }
  } catch (error) {
    // 处理网络错误或其他异常
    if (error instanceof TypeError && error.message.includes('fetch')) {
      const networkError = new Error('网络连接失败，请检查网络设置')
      networkError.status = 0
      onError?.(networkError)
      throw networkError
    }
    
    // 如果错误已经有 status 属性（如 HTTP 错误），直接传递
    if (error.status !== undefined) {
      onError?.(error)
      throw error
    }

    // 其他未知错误
    const unknownError = new Error(error.message || '未知错误')
    unknownError.status = error.status
    onError?.(unknownError)
    throw unknownError
  }
}
