"use client";
import { useRef, useState, type FormEvent } from 'react';
import type { NativeRouteProps } from './registry.tsx';

export default function Contact({content,config}: NativeRouteProps) {
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  const attempt = useRef<{body:string; key:string} | null>(null);
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget, fields = new FormData(form);
    const body = JSON.stringify({email:String(fields.get('email')).trim(), message:String(fields.get('message')).trim()});
    setSending(true); setStatus('Sending…');
    try {
      if (attempt.current?.body !== body) attempt.current = {body,key:crypto.randomUUID()};
      const response = await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':attempt.current.key},body});
      if (response.ok && (await response.json()).ok === true) {
        form.reset(); attempt.current = null; setStatus('Your message has been received.');
      } else if (response.status === 429) {
        const minutes = Math.max(1,Math.ceil(Number(response.headers.get('Retry-After')) / 60));
        setStatus(`Message not sent. Please try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`);
      } else if (response.status === 400) setStatus('Message not sent. Check your email and enter a message.');
      else setStatus('Delivery was not confirmed. Please try again later.');
    } catch { setStatus('Delivery was not confirmed. Check your connection and try again.'); }
    finally { setSending(false); }
  }
  return <main style={{maxWidth:'78ch',margin:'auto',padding:'2rem 1.25rem'}}>
    <a href="/">{config.brandName}</a><h1>{content.h1}</h1><p>{renderCopy(content.heroText)}</p>
    <form data-shipsite-contact method="post" action="/api/_site/contact" onSubmit={send} style={{display:'grid',gap:'0.75rem'}}>
      <label htmlFor="reply">Reply email</label><input type="email" name="email" id="reply" autoComplete="email" maxLength={254} required disabled={sending}/>
      <label htmlFor="message">Message</label><textarea name="message" id="message" rows={6} maxLength={4000} required disabled={sending}/>
      <button type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send message'}</button>
      <p data-shipsite-status role="status" aria-live="polite">{status}</p>
    </form>
    {content.sections.map(section=><section key={section.id} id={section.id}><h2>{section.title}</h2>
      <p>{section.body.split('[video tool](/)').map((part,i)=><span key={i}>{i > 0 && <a href="/">video tool</a>}{part}</span>)}</p>
      {section.items && <dl>{section.items.map(item=><div key={item.title}><dt>{item.title}</dt><dd>{renderCopy(item.body)}</dd></div>)}</dl>}
    </section>)}
  </main>;
}


function renderCopy(value: string) {
  const text = String(value ?? "");
  const chunks = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g);
  return chunks.map((chunk, index) => {
    const bold = /^\*\*([^*]+)\*\*$/.exec(chunk);
    if (bold) return <strong key={index}>{bold[1]}</strong>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(chunk);
    if (!link) return chunk;
    const label = link[1];
    const href = link[2];
    if (href.startsWith("https://")) {
      return <a key={index} href={href} data-prose-link="" rel="nofollow noopener" target="_blank">{label}</a>;
    }
    return <a key={index} href={href} data-prose-link="">{label}</a>;
  });
}
