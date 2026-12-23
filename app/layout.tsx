import './globals.css';
import type {Metadata,Viewport} from 'next';

export const metadata:Metadata={
  title:'BriefReady — Make the brief clear',
  description:'Turn a client request into a reviewable, evidence-backed project brief.',
  icons:{icon:[{url:'/briefready-mark.svg',type:'image/svg+xml'}],shortcut:'/briefready-mark.svg'}
};

export const viewport:Viewport={
  width:'device-width',
  initialScale:1,
  themeColor:'#d3eaff'
};

export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}