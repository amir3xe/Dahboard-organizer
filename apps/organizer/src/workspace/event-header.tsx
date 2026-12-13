import { ArrowLeft, ArrowUpRight, CalendarDays, MapPin, Maximize2, Pencil } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

import { EditorForm, Panel } from './dialog';
import { Edition } from './edition';
import { announcementIssue } from './event-publication';
import { editionDate, type Save, type Workspace } from './model';

export function EventHeader({ data, save, primaryHeading }: {
  data: Workspace;
  save: Save;
  primaryHeading: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const { edition } = data;
  const Title = primaryHeading ? 'h1' : 'h2';
  const publicationBlock = publishing ? announcementIssue(edition, data.races.map(race => race.km)) : '';

  return (
    <header className="workspace-event-header">
      <a className="workspace-event-back" href="#vue=evenements">
        <ArrowLeft size={16} aria-hidden="true" /> Tous les événements
      </a>
      <div className="workspace-event-identity">
        <div className="workspace-event-name">
          <Title>{edition.name}</Title>
          <div className="workspace-event-meta">
            <span><CalendarDays size={16} aria-hidden="true" />{editionDate(edition.day)}
              {edition.endDay && edition.endDay !== edition.day && ' – ' + editionDate(edition.endDay)}
            </span>
            <span><MapPin size={16} aria-hidden="true" />{edition.city}</span>
            {edition.publication && <span className="workspace-event-state" data-draft={edition.publication === 'draft'}>
              {edition.publication === 'draft' ? 'Brouillon' : 'Publié'}
            </span>}
            {edition.registrationPending && <span className="workspace-event-state">Inscriptions à venir</span>}
          </div>
        </div>
        {edition.photo && (
          <button type="button" className="workspace-event-poster" onClick={() => setPreview(true)} aria-label="Agrandir l’affiche">
            <Image src={edition.photo} alt="" width={112} height={80} unoptimized />
            <span><Maximize2 size={14} aria-hidden="true" /></span>
          </button>
        )}
        <div className="workspace-event-actions">
          <button type="button" className="workspace-event-edit" onClick={() => setEditing(true)}>
            <Pencil size={16} aria-hidden="true" /> Modifier
          </button>
          {edition.publication === 'draft' && <button type="button" className="workspace-event-edit primary" onClick={() => setPublishing(true)}>
            Publier <ArrowUpRight size={16} aria-hidden="true" />
          </button>}
        </div>
      </div>
      {editing && <Edition data={data} save={save} close={() => setEditing(false)} />}
      {preview && (
        <Panel title="Affiche de l’événement" close={() => setPreview(false)}>
          <Image src={edition.photo} alt={'Affiche · ' + edition.name} className="workspace-event-poster-image" width={960} height={720} unoptimized />
        </Panel>
      )}
      {publishing && (
        <Panel title="Publier l’annonce" close={() => setPublishing(false)}>
          <EditorForm className="editor" onSave={async () => {
            if (await save(event => {
              const issue = announcementIssue(event.edition, event.races.map(race => race.km));
              if (issue) throw Error(issue);
              event.edition.publication = 'published';
              event.edition.registrationPending = true;
            })) setPublishing(false);
          }}>
            <p>Cette action publie l’annonce dans la démonstration. Les inscriptions restent à venir.</p>
            {publicationBlock ? (
              <>
                <p>{publicationBlock}</p>
                <button type="button" onClick={() => setPublishing(false)}>Revenir à l’événement</button>
              </>
            ) : <button className="primary">Publier l’annonce</button>}
          </EditorForm>
        </Panel>
      )}
    </header>
  );
}
