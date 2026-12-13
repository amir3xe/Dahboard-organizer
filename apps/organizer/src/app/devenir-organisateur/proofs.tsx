import { ArrowLeft, ArrowRight, Check, FileText } from 'lucide-react';
import { EditorForm } from '../../workspace/dialog';
import { FormHeading } from './structure';

export const blankProofs = {identity:'CNI', mandate:'Agrément', front:false, back:false, authority:false, certified:false};
export type Proofs = typeof blankProofs;

export function Documents({proofs:p,update,submit}:{proofs:Proofs;update:(v:Partial<Proofs>)=>void;submit:()=>void}) {
  const slots = [
    {key:'front',label:p.identity==='CNI'?'CNI · recto':'Passeport · page d’identité'},
    ...(p.identity==='CNI'?[{key:'back' as const,label:'CNI · verso'}]:[]),
    {key:'authority',label:p.mandate},
  ] as const;
  return <div className="join-form-page">
    <a className="join-back" href="#structure"><ArrowLeft size={16}/> Structure et contact</a>
    <FormHeading step={2} title="Justificatifs" text="Vous pouvez ajouter des pièces d’exemple ou terminer la démonstration directement."/>
    <EditorForm className="join-form" onSave={async()=>{ submit(); }}>
      <div className="join-fields"><label><span id="identity-label">Pièce d’identité</span><select aria-labelledby="identity-label" value={p.identity} onChange={e=>update({identity:e.target.value,front:false,back:false})}><option>CNI</option><option>Passeport</option></select></label>
      <label><span id="mandate-label">Habilitation de la structure</span><select aria-labelledby="mandate-label" value={p.mandate} onChange={e=>update({mandate:e.target.value,authority:false})}><option>Agrément</option><option>Mandat de représentation</option><option>Attestation provisoire</option></select></label></div>
      <div className="join-doc-list">{slots.map(({key,label})=>
        <div key={key} className="join-doc">
          <span className="join-guide-icon">{p[key]?<Check aria-hidden="true" size={20}/>:<FileText aria-hidden="true" size={20}/>}</span>
          <div><strong>{label}</strong><small aria-live="polite">{p[key]?'Pièce fictive ajoutée':'Facultatif'}</small></div>
          <button className="join-secondary" type="button" aria-label={(p[key]?'Retirer':'Ajouter un exemple')+' · '+label} onClick={()=>update({[key]:!p[key]})}>{p[key]?'Retirer':'Ajouter un exemple'}</button>
        </div>)}</div>
      <label className="join-cert"><input type="checkbox" checked={p.certified} onChange={e=>update({certified:e.target.checked})}/>Je confirme représenter la structure pour cette demande fictive.</label>
      <div className="join-actions"><button className="join-cta">Transmettre le dossier fictif <ArrowRight size={17}/></button></div>
    </EditorForm>
  </div>;
}
