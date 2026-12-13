import { ArrowLeft, ArrowRight } from 'lucide-react';
import { EditorForm } from '../../workspace/dialog';

export const blankContact = { name:'', email:'', phone:'', kind:'', org:'', wilaya:'' };
export type Contact = typeof blankContact;
const kinds = ['Club ou ligue', 'Association', 'Entreprise ou collectivité'];
const example:Contact = { name:'Samia Exemple', email:'samia@example.org', phone:'0550000000', kind:kinds[0], org:'Club de démonstration', wilaya:'Alger' };

export function FormHeading({step,title,text}:{step:number;title:string;text:string}) {
  return <><nav aria-label="Progression du dossier"><ol className="join-progress">{['Structure','Justificatifs','Confirmation'].map((name,i)=>
    <li key={name} aria-current={i+1===step?'step':undefined}><span>{i+1}</span>{name}</li>)}</ol></nav>
    <h1 tabIndex={-1}>{title}</h1><p className="join-lead">{text}</p></>;
}

export function Structure({contact,update,plan}:{contact:Contact;update:(value:Partial<Contact>)=>void;plan:string}) {
  return <div className="join-form-page">
    <a href="#offres" className="join-back"><ArrowLeft size={16}/> Offres et simulation</a>
    <FormHeading step={1} title="Structure et contact" text="Renseignez les informations que vous souhaitez tester. Tous les champs sont facultatifs."/>
    <div className="join-context"><span>Formule · <strong>{plan}</strong></span><a className="join-text-link" href="#offres">Voir les offres</a></div>
    <EditorForm className="join-form" onSave={async()=>{
      location.hash='justificatifs';
    }}>
      <div className="join-row"><h2>Responsable du dossier</h2><button type="button" className="join-secondary" onClick={()=>update(example)}>Utiliser un exemple</button></div>
      <div className="join-fields"><label>Nom complet<input autoComplete="off" value={contact.name} onChange={e=>update({name:e.target.value})}/></label>
        <label>Adresse e-mail<input inputMode="email" autoComplete="off" value={contact.email} onChange={e=>update({email:e.target.value})}/></label>
        <label>Téléphone mobile<input type="tel" value={contact.phone} onChange={e=>update({phone:e.target.value})}/></label>
      </div>
      <h2>Organisation</h2><div className="join-fields">
        <label>Type de structure<select value={contact.kind} onChange={e=>update({kind:e.target.value})}><option value="">Sélectionner un type</option>{kinds.map(k=><option key={k}>{k}</option>)}</select></label>
        <label>Nom de la structure<input value={contact.org} onChange={e=>update({org:e.target.value})}/></label>
        <label>Wilaya de rattachement<input value={contact.wilaya} onChange={e=>update({wilaya:e.target.value})}/></label>
      </div>
      <div className="join-actions"><button className="join-cta">Continuer vers les justificatifs <ArrowRight size={17}/></button></div>
    </EditorForm>
  </div>;
}
