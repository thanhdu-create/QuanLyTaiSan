import { useState } from 'react'
import { Tabs } from 'antd'
import { UnorderedListOutlined, QrcodeOutlined } from '@ant-design/icons'
import DanhSachDotKiemKe from './tabs/DanhSachDotKiemKe'
import QuetKiemKe from './tabs/QuetKiemKe'

const KiemKe = () => {
  const [activeTab, setActiveTab] = useState('danh-sach')
  const [selectedDotForScan, setSelectedDotForScan] = useState(null)

  const handleStartKiemKe = (dot) => {
    setSelectedDotForScan(dot)
    setActiveTab('quet-kiem-ke')
  }

  const tabs = [
    {
      key: 'danh-sach',
      label: (
        <span>
          <UnorderedListOutlined />
          Quản lý đợt kiểm kê
        </span>
      ),
      children: <DanhSachDotKiemKe onStartKiemKe={handleStartKiemKe} />,
    },
    {
      key: 'quet-kiem-ke',
      label: (
        <span>
          <QrcodeOutlined />
          Quét kiểm kê
        </span>
      ),
      children: <QuetKiemKe selectedDot={selectedDotForScan} />,
    },
  ]

  return (
    <div>
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={tabs}
      />
    </div>
  )
}

export default KiemKe

