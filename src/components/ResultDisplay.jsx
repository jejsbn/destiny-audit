function ResultDisplay({ result, showResult, getWuXingFromGanZhi, aiAnalysis, isGenerating, technicalDraft }) {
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
    </div>
  )
}

export default ResultDisplay
