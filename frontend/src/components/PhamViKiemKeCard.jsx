const PhamViKiemKeCard = ({ value, currentValue, onClick, title, description }) => {
  const isSelected = currentValue === value

  return (
    <div
      onClick={onClick}
      style={{
        border: isSelected ? '2px solid #1890ff' : '1px solid #d9d9d9',
        borderRadius: '4px',
        padding: '8px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        backgroundColor: isSelected ? '#e6f7ff' : '#fff',
        boxShadow: isSelected ? '0 2px 8px rgba(24, 144, 255, 0.2)' : 'none',
        transform: isSelected ? 'scale(1.02)' : 'scale(1)',
      }}
      onMouseEnter={(e) => {
        if (!isSelected) {
          e.currentTarget.style.borderColor = '#1890ff'
          e.currentTarget.style.boxShadow = '0 2px 8px rgba(24, 144, 255, 0.1)'
        }
      }}
      onMouseLeave={(e) => {
        if (!isSelected) {
          e.currentTarget.style.borderColor = '#d9d9d9'
          e.currentTarget.style.boxShadow = 'none'
        }
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2px' }}>
        <div
          style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            border: isSelected ? '4px solid #1890ff' : '2px solid #d9d9d9',
            marginRight: '6px',
            transition: 'all 0.3s ease',
            flexShrink: 0,
          }}
        />
        <strong style={{ fontSize: '12px' }}>{title}</strong>
      </div>
      <div style={{ fontSize: '11px', color: '#8c8c8c', marginLeft: '18px', lineHeight: '1.3' }}>
        {description}
      </div>
    </div>
  )
}

export default PhamViKiemKeCard

