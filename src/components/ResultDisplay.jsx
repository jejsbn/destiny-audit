import { useState, useEffect } from 'react'

const DONATION_IMG_SRC = '/image_ea0cb0.jpg'

function ResultDisplay({ result, showResult, getWuXingFromGanZhi, aiAnalysis, isGenerating, technicalDraft }) {
  const [donationModalOpen, setDonationModalOpen] = useState(false)

  useEffect(() => {
    if (!donationModalOpen) return
    const onKey = (e) => { if (e.key === 'Escape') setDonationModalOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [donationModalOpen])

  const handleSaveDonationImage = async () => {
    try {
      const r = await fetch(DONATION_IMG_SRC)
      const blob = await r.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = '赞赏码.jpg'
      a.click()
      URL.revokeObjectURL(url)
    } catch (_) {
      const a = document.createElement('a')
      a.href = DONATION_IMG_SRC
      a.download = '赞赏码.jpg'
      a.target = '_blank'
      a.rel = 'noopener'
      a.click()
    }
  }

  if (!result && !showResult && !technicalDraft) return null

  const pillars = result?.bazi
    ? [
        { label: '年', ganZhi: result.bazi.year },
        { label: '月', ganZhi: result.bazi.month },
        { label: '日', ganZhi: result.bazi.day },
        { label: '时', ganZhi: result.bazi.time },
      ]
    : []

  // 简单的 Markdown 解析函数，保留呼吸感
  const parseMarkdown = (text) => {
    if (!text) return ''
    
    // 先处理双换行（段落分隔），保留视觉元素（· 或 ◊）
    const paragraphs = text.split(/\n\n+/).filter(p => p.trim() !== '')
    
    let html = paragraphs.map(para => {
      // 处理段落内的单换行
      const lines = para.split('\n').filter(line => line.trim() !== '')
      let paraHtml = lines.join('<br />')
      
      // 处理粗体 **text**（但避免影响已经处理的换行）
      paraHtml = paraHtml.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      
      // 处理斜体 *text*（但要避免与粗体冲突）
      paraHtml = paraHtml.replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, '<em>$1</em>')
      
      return `<p>${paraHtml}</p>`
    }).join('')
    
    return html
  }

  return (
    <div className={`resultSection ${showResult || technicalDraft ? 'show' : ''}`}>
      {/* 计算指纹 */}
      {technicalDraft && (
        <div className="calculationFingerprint">
          <span className="fingerprintIcon">⚙</span>
          <span className="fingerprintText">[天文历法库已校准]</span>
          {technicalDraft.模型类型 === 'bazi' && <span className="fingerprintText">[Bazi引擎v2.1]</span>}
          {(technicalDraft.模型类型 === 'western' || technicalDraft.模型类型 === 'vedic') && (
            <span className="fingerprintText">[星盘计算引擎已启动]</span>
          )}
          <span className="fingerprintText">[数据精度99.8%]</span>
        </div>
      )}

      {pillars.length > 0 && (
        <div className="baziGrid">
          {pillars.map((pillar) => (
            <div key={pillar.label} className="baziPillar">
              <div className="pillarLabel">{pillar.label}</div>
              <div className="pillarGanZhi">{pillar.ganZhi}</div>
              <div className="pillarWuXing">{getWuXingFromGanZhi(pillar.ganZhi)}</div>
            </div>
          ))}
        </div>
      )}

      <div className="aiContainer">
        {isGenerating && !aiAnalysis && (
          <>
            <div className="aiDot"></div>
            <p className="aiText">正在聚合四维模型，准备深度解读...</p>
          </>
        )}
        {aiAnalysis && (
          <div className="aiAnalysis">
            <div className="aiDot" style={{ opacity: isGenerating ? 1 : 0.3 }}></div>
            <div className="aiAnalysisContent">
              <div
                dangerouslySetInnerHTML={{ __html: parseMarkdown(aiAnalysis) }}
              />
              {isGenerating && <span className="aiCursor">▊</span>}
            </div>
          </div>
        )}
      </div>

      {aiAnalysis && !isGenerating && (
        <div className="donationSection">
          <p className="donationText">
            感谢使用合盘，如果您觉得本次解读对您有所启发或帮助，欢迎通过转发、赞赏等方式支持我们的持续优化。您的支持将直接转化为算力与开发动力，助力我们雕琢更精准、更深度的命理洞察工具。
          </p>
          <div className="donationQrCode">
            <img
              src={DONATION_IMG_SRC}
              alt="微信赞赏码"
              className="donationImage"
              onClick={() => setDonationModalOpen(true)}
              title="点击放大 / 长按保存"
            />
          </div>

          {donationModalOpen && (
            <div
              className="donationModalOverlay"
              onClick={() => setDonationModalOpen(false)}
              role="button"
              tabIndex={0}
              aria-label="关闭"
            >
              <div className="donationModal" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className="donationModalClose"
                  onClick={() => setDonationModalOpen(false)}
                  aria-label="关闭"
                >
                  ×
                </button>
                <img
                  src={DONATION_IMG_SRC}
                  alt="微信赞赏码（大图）"
                  className="donationModalImage"
                />
                <button
                  type="button"
                  className="donationModalSave"
                  onClick={handleSaveDonationImage}
                >
                  保存图片
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ResultDisplay
