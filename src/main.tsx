import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './style.css';
if('serviceWorker' in navigator && import.meta.env.PROD) {
 window.addEventListener('load',()=>navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(console.error));
}
class AppErrorBoundary extends React.Component<{children:React.ReactNode},{error:string|null}> {
 constructor(props:{children:React.ReactNode}){super(props);this.state={error:null};}
 static getDerivedStateFromError(error:unknown){return {error:error instanceof Error?error.message:String(error)};}
 componentDidCatch(error:Error,info:React.ErrorInfo){console.error('CUBO STUDIO runtime error:',error,info);}
 render(){if(this.state.error)return <main style={{minHeight:'100vh',background:'#100d18',color:'#fff',fontFamily:'system-ui',padding:'28px',boxSizing:'border-box'}}><h1 style={{color:'#ff9a45'}}>CUBO STUDIO</h1><h2>O aplicativo encontrou um erro.</h2><p style={{color:'#c8bfd2'}}>A interface foi interrompida, mas conseguimos identificar a falha.</p><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',background:'#211b2b',padding:'16px',borderRadius:'10px',color:'#ffb5b5'}}>{this.state.error}</pre><button onClick={()=>location.reload()} style={{padding:'12px 18px',border:0,borderRadius:'8px',background:'#a65cf1',color:'#fff'}}>Recarregar aplicativo</button></main>;return this.props.children;}
}
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><AppErrorBoundary><App/></AppErrorBoundary></React.StrictMode>);