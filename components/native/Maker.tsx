'use client';
import {preload} from 'react-dom';
import { conversion } from '../../lib/conversion';
import {useState,useEffect,useRef} from 'react';
const W=720,H=1280,N=144,FPS=24;
function draw(c:HTMLCanvasElement,img:HTMLImageElement,title:string,time:number){
 const g=c.getContext('2d')!,scale=Math.max(W/img.naturalWidth,H/img.naturalHeight)*(1+time*.015),w=scale*img.naturalWidth,h=scale*img.naturalHeight;
 g.drawImage(img,(W-w)/2,(H-h)/2,w,h);
 const grad=g.createLinearGradient(0,H*.5,0,H);grad.addColorStop(0,'transparent');grad.addColorStop(1,'rgba(0,0,0,.88)');g.fillStyle=grad;g.fillRect(0,0,W,H);
 g.fillStyle='white';g.font='bold 62px Arial';const lines:string[]=[];let line='';
 for(const word of title.split(/\s+/)){if(line&&g.measureText(line+' '+word).width>620){lines.push(line);line=word}else line=line?line+' '+word:word}lines.push(line);lines.forEach((s,i)=>g.fillText(s,48,H-96-(lines.length-1-i)*72,620));
}
const sample='/images/derived/earthrise.portrait.webp';
export default function Maker(){
 preload(sample,{as:'image',type:'image/webp',fetchPriority:'high'});
 const [title,setTitle]=useState('Earthrise'),[image,setImage]=useState<HTMLImageElement|null>(null),[play,setPlay]=useState(false),[time,setTime]=useState(0),[busy,setBusy]=useState(false),[pct,setPct]=useState(0),[msg,setMsg]=useState(''),[result,setResult]=useState<{url:string,ext:string}|null>(null);
 const canvas=useRef<HTMLCanvasElement>(null),cancel=useRef(false),version=useRef(0),pos=useRef(0);pos.current=time;
 useEffect(()=>{
   const im=new Image();
   im.onload=()=>setImage(prev=>prev??im);
   im.onerror=()=>{im.onerror=null;im.src='/images/earthrise.jpg'};
   im.src=sample;
   return()=>{im.onload=null;im.onerror=null;cancel.current=true};
 },[]);
 useEffect(()=>()=>{if(result)URL.revokeObjectURL(result.url)},[result]);
 useEffect(()=>{if(image&&canvas.current)draw(canvas.current,image,title,time)},[image,title,time]);
 useEffect(()=>{if(!play)return;let frame=0;const start=performance.now()-(pos.current>=6?0:pos.current*1000);function tick(now:number){const t=Math.min(6,(now-start)/1000);setTime(t);if(t>=6)setPlay(false);else frame=requestAnimationFrame(tick)}frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)},[play]);
 async function photo(file?:File){if(!file)return;const v=++version.current,url=URL.createObjectURL(file);try{const im=new Image();im.src=url;await im.decode();if(v===version.current){setImage(im);setMsg('');setTime(0);setPlay(false)}}catch{if(v===version.current)setMsg('That image could not be opened. Try a JPEG, PNG or WebP.')}finally{URL.revokeObjectURL(url)}}
 async function make(){if(!image||busy)return;setBusy(true);conversion('task_start',{mode:'clip'});cancel.current=false;setResult(null);setMsg('Preparing video…');setPct(0);setPlay(false);
 try{const m=await import('mediabunny');const c=document.createElement('canvas');c.width=W;c.height=H;const options={width:W,height:H,bitrate:2400000};const codec=await m.canEncodeVideo('avc',options)?'avc':await m.canEncodeVideo('vp9',options)?'vp9':await m.canEncodeVideo('vp8',options)?'vp8':null;if(!codec)throw Error('No compatible encoder. Try a recent version of Chrome, Edge or Safari.');const ext=codec==='avc'?'mp4':'webm',out=new m.Output({format:ext==='mp4'?new m.Mp4OutputFormat():new m.WebMOutputFormat(),target:new m.BufferTarget()});const src=new m.CanvasSource(c,{codec,bitrate:options.bitrate,latencyMode:'realtime'});out.addVideoTrack(src,{frameRate:FPS});await out.start();try{setMsg('Rendering frames…');for(let i=0;i<N;i++){if(cancel.current)throw Error('Export cancelled.');draw(c,image,title,i/FPS);await src.add(i/FPS,1/FPS);setPct(Math.floor(100*(i+1)/N))}setMsg('Finishing file…');await out.finalize()}catch(e){await out.cancel().catch(()=>{});throw e}if(!cancel.current){setResult({url:URL.createObjectURL(new Blob([out.target.buffer!],{type:`video/${ext}`})),ext});conversion('task_complete',{mode:'clip'});setMsg('Your video is ready.')}else setMsg('Export cancelled.');}catch(e){setMsg(cancel.current?'Export cancelled.':e instanceof Error&&e.message.startsWith('No compatible')?e.message:'Could not export the clip. Try again or use another browser.')}finally{setBusy(false)}}
 return <section className="maker" data-capability="portrait-clip" data-operation="render-portrait-video" data-tool-id="portrait-clip" aria-label="Video editor"><div><label htmlFor="photo">Replace photo</label><input id="photo" data-tool-input="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>void photo(e.target.files?.[0])}/><label htmlFor="title">Video title</label><input id="title" data-tool-input="title" value={title} onChange={e=>setTitle(e.target.value)}/>{title.length>60&&<small>A shorter title may be easier to read.</small>}<button className="primary" data-tool-primary="" onClick={make} disabled={busy||!image}>Make my video</button>{busy&&<><progress value={pct} max="100" aria-label="Export progress"/><button onClick={()=>{cancel.current=true}}>Cancel export</button></>}<div data-tool-output="" data-state={result?'success':busy?'running':'idle'}><p role="status">{msg}</p>{result&&<a data-clarity-mask="true" onClick={()=>conversion('export')} href={result.url} download={'my-video.'+result.ext}>Save video</a>}</div></div><figure><canvas data-clarity-mask="true" aria-label="Portrait video preview" ref={canvas} width={W} height={H}/><figcaption><button data-play="" onClick={()=>setPlay(!play)}>{play?'Pause':'Play'}</button><input aria-label="Preview time" type="range" min="0" max="6" step={1/FPS} value={time} onChange={e=>{setPlay(false);setTime(Number(e.target.value))}}/></figcaption></figure></section>
}
