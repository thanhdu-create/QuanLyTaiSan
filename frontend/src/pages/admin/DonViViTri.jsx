import { useState, lazy, Suspense } from 'react'
import { Tabs, Card, Grid, Spin } from 'antd'
import { ApartmentOutlined, EnvironmentOutlined } from '@ant-design/icons'

// Lazy load tabs để không load cả 2 cùng lúc
const DonViTab = lazy(() => import('./tabs/DonViTab'))
const ViTriTab = lazy(() => import('./tabs/ViTriTab'))

const DonViViTri = () => {
  const [activeTab, setActiveTab] = useState('donvi')
  const screens = Grid.useBreakpoint()
  const isMobile = screens.md === false

  const tabs = [
    {
      key: 'donvi',
      label: (
        <span>
          <ApartmentOutlined />
          Đơn vị
        </span>
      ),
      children: (
        <Suspense fallback={<div style={{ textAlign: 'center', padding: 50 }}><Spin /></div>}>
          <DonViTab />
        </Suspense>
      ),
    },
    {
      key: 'vitri',
      label: (
        <span>
          <EnvironmentOutlined />
          Vị trí
        </span>
      ),
      children: (
        <Suspense fallback={<div style={{ textAlign: 'center', padding: 50 }}><Spin /></div>}>
          <ViTriTab />
        </Suspense>
      ),
    },
  ]

  return (
    <Card
      title="Quản lý Đơn vị và Vị trí"
      styles={{ body: { padding: isMobile ? 12 : 24 } }}
    >
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={tabs}
      />
    </Card>
  )
}

export default DonViViTri

