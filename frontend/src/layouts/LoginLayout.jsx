
import { Layout } from 'antd'

const { Content } = Layout

const LoginLayout = ({ children }) => {
  return (
    <Layout
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a, #1e3a8a, #2563eb)',
        padding: '24px'
      }}
    >
      <Content
        style={{
          maxWidth: 450,
          width: '100%',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 'calc(100vh - 48px)'
        }}
      >
        <div style={{ width: '100%' }}>
          {children}
        </div>

        <div
          style={{
            color: '#cbd5e1',
            textAlign: 'center',
            fontSize: '13px',
            marginTop: '24px'
          }}
        >
          Hệ thống quản lý tài sản bằng mã QR
        </div>
      </Content>
    </Layout>
  )
}

export default LoginLayout
