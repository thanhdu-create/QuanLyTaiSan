import { Layout } from 'antd'

const { Content } = Layout

const LoginLayout = ({ children }) => {
  return (
    <Layout 
      style={{ 
        minHeight: '100vh',
        background: '#ffffff',
        padding: '20px'
      }}
    >
      <Content 
        style={{ 
          maxWidth: 450, 
          width: '100%',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          minHeight: '100vh',
          paddingTop: '20px',
          paddingBottom: '20px'
        }}
      >
        <div style={{ width: '100%' }}>
          {children}
        </div>
      </Content>
    </Layout>
  )
}

export default LoginLayout
