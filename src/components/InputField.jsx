function InputField({ type, value, onChange, placeholder, options, disabled, required, className = '' }) {
  if (type === 'select') {
    return (
      <label className="field">
        <select
          className={`input-underlined input ${className}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          required={required}
        >
          <option value="">{placeholder}</option>
          {options?.map((option) => (
            <option key={typeof option === 'object' ? option.value : option} value={typeof option === 'object' ? option.value : option}>
              {typeof option === 'object' ? option.label : option}
            </option>
          ))}
        </select>
      </label>
    )
  }

  if (type === 'textarea') {
    return (
      <label className="field">
        <div className="fieldLabel">心中所求 / Intent</div>
        <textarea
          className={`input-underlined input textarea ${className}`}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          rows={1}
          style={{ overflow: 'hidden', resize: 'none' }}
          onInput={(e) => {
            e.target.style.height = 'auto'
            e.target.style.height = e.target.scrollHeight + 'px'
          }}
        />
      </label>
    )
  }

  return (
    <label className="field">
      <input
        className={`input-underlined input ${className}`}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
      />
    </label>
  )
}

export default InputField
