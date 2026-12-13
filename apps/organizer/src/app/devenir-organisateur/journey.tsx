'use client';

import { Flag } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Offers } from './offers';
import { initialQuote, plans, type Quote } from './pricing';
import { blankContact, Structure } from './structure';
import { blankProofs, Documents } from './proofs';
import { Confirmation } from './confirmation';
import { Discovery } from './discovery';

const stages = ['decouverte', 'offres', 'simulateur', 'structure', 'justificatifs', 'confirmation'] as const;
type Stage = (typeof stages)[number];
const titles = ['Découverte', 'Offres et simulation', 'Simulateur de recettes', 'Structure et contact', 'Justificatifs', 'Confirmation'];

export function Journey() {
  const [requested, setStage] = useState<Stage>('decouverte');
  const [quote, setQuote] = useState(initialQuote);
  const [selected, setSelected] = useState<number | null>(null);
  const [contact,setContact] = useState(blankContact);
  const [ready,setReady] = useState(false);
  const [proofs,setProofs] = useState(blankProofs);
  const [receipt,setReceipt] = useState('');
  const plan = selected === null ? 'À préciser' : plans[selected].name;
  const stage = requested === 'confirmation' && !receipt ? 'justificatifs' : requested;
  useEffect(()=>{
    try {
      const draft = JSON.parse(sessionStorage.getItem('nejri.join.v1') ?? 'null');
      if(draft) {
        if(Number.isInteger(draft.quote?.plan) && draft.quote.plan>=0 && draft.quote.plan<plans.length &&
          ['runners','price','online'].every(k=>Number.isFinite(draft.quote[k]))) setQuote({...initialQuote,...draft.quote});
        const savedPlan = draft.selected === true ? draft.quote?.plan : draft.selected;
        if (Number.isInteger(savedPlan) && savedPlan >= 0 && savedPlan < plans.length) setSelected(savedPlan);
        if(draft.contact && Object.keys(blankContact).every(k=>typeof draft.contact[k]==='string')) setContact(draft.contact);
        if(draft.proofs && Object.entries(blankProofs).every(([k,v])=>typeof draft.proofs[k]===typeof v)) setProofs(draft.proofs);
        if(typeof draft.receipt==='string') setReceipt(draft.receipt);
      }
    } catch { /* The in-memory journey also works with browser storage disabled. */ }
    setReady(true);
  },[]);
  useEffect(()=>{
    if(!ready) return;
    try { sessionStorage.setItem('nejri.join.v1',JSON.stringify({quote,selected,contact,proofs,receipt})); } catch { /* Keep this tab usable. */ }
  },[ready,quote,selected,contact,proofs,receipt]);
  const updateQuote = (change:Partial<Quote>) => setQuote(q=>({...q,...change}));
  function restart() {
    setQuote(initialQuote);
    setSelected(null);
    setContact(blankContact);
    setProofs(blankProofs);
    setReceipt('');
    setStage('decouverte');
    history.pushState(history.state, '', '#decouverte');
  }
  const headingArea = useRef<HTMLElement>(null);
  useEffect(() => {
    function sync() {
      const target = location.hash.slice(1) as Stage;
      setStage(stages.includes(target) ? target : 'decouverte');
    }
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  useEffect(()=>{
    if (ready && requested !== stage && location.hash === '#' + requested) {
      history.replaceState(history.state, '', '#' + stage);
      setStage(stage);
    }
  },[ready,requested,stage]);
  useEffect(() => {
    const h = headingArea.current?.querySelector<HTMLElement>(stage === 'simulateur' ? '#sim-title' : 'h1');
    h?.focus({ preventScroll: true });
    if (stage === 'simulateur') h?.scrollIntoView({ block: 'start' });
    else if (location.hash !== '#fonctionnalites') window.scrollTo(0, 0);
    document.title = titles[stages.indexOf(stage)] + ' · Devenir organisateur · NEJRI';
  }, [stage]);

  return <div className="join" id="decouverte">
    <header className="join-head"><div className={(stage === 'decouverte' ? 'join-landing-wrap' : 'join-wrap') + ' join-head-inner'}>
      <a className="join-brand" href="#decouverte" aria-label="NEJRI · Découverte"><Flag aria-hidden="true" size={22} />NEJRI</a>
      {stage === 'decouverte' ? (
        <nav className="join-landing-nav" aria-label="Navigation organisateur">
          <a className="join-nav-features" href="#fonctionnalites">Fonctionnalités</a>
          <a href="#offres">Tarifs</a>
          <a className="join-cta" href={receipt ? '#confirmation' : '#structure'}>{receipt ? 'Mon dossier' : 'Commencer'}</a>
        </nav>
      ) : <span>Espace organisateur</span>}
    </div></header>
    <main ref={headingArea} className={stage === 'decouverte' ? undefined : 'join-wrap join-main'}>
      {stage === 'decouverte' && <Discovery completed={!!receipt} />}
      {(stage === 'offres' || stage === 'simulateur') && <Offers quote={quote} update={updateQuote} completed={!!receipt} choose={()=>setSelected(quote.plan)}/>}
      {stage === 'structure' && <Structure contact={contact} update={change=>setContact(c=>({...c,...change}))} plan={plan}/>}
      {stage === 'justificatifs' && <Documents proofs={proofs} update={change=>setProofs(p=>({...p,...change}))} submit={()=>{
        const id = crypto.getRandomValues(new Uint32Array(1))[0];
        setReceipt('ORG-' + id.toString(16).padStart(8, '0').toUpperCase());
        location.hash='confirmation';
      }}/>}
      {stage === 'confirmation' && <Confirmation contact={contact} proofs={proofs} receipt={receipt} plan={plan} restart={restart} />}
    </main>
  </div>;
}
