import { useState } from 'react'
import { Tabs } from 'antd'
import { UnorderedListOutlined, QrcodeOutlined, ScanOutlined } from '@ant-design/icons'
import DanhSachDotKiemKe from './tabs/DanhSachDotKiemKe'
import QuetKiemKe from './tabs/QuetKiemKe'
import KiemKeTrucQuan from './tabs/KiemKeTrucQuan'

const KiemKe = () => {
  const [activeTab, setActiveTab] = useState('truc-quan')

  const tabs = [
    {
      key: 'danh-sach',
      label: (
        <span>
          <UnorderedListOutlined />
          Danh sách đợt kiểm kê
        </span>
      ),
      children: <DanhSachDotKiemKe />,
    },
    {
      key: 'truc-quan',
      label: (
        <span>
          <ScanOutlined />
          Kiểm kê trực quan
        </span>
      ),
      children: <KiemKeTrucQuan />,
    },
    {
      key: 'quet-kiem-ke',
      label: (
        <span>
          <QrcodeOutlined />
          Quét kiểm kê (Cũ)
        </span>
      ),
      children: <QuetKiemKe />,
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
