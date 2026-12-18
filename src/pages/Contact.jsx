import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Send, CheckCircle, ArrowLeft } from 'lucide-react';
import { sendFeedback } from '../utils/feedback';

const SUJETS = [
  { id: 'prix', label: 'Prix incorrect' },
  { id: 'medicament', label: 'Médicament manquant ou erroné' },
  { id: 'garde', label: 'Pharmacie de garde erronée' },
  { id: 'suggestion', label: 'Suggestion / idée' },
  { id: 'autre', label: 'Autre' },
];

export default function Contact({ dbVersion, dbCount }) {
  const navigate = useNavigate();
  const params = new URLSearchParams(useLocation().search);
  const [sujet, setSujet] = useState(SUJETS.some((s) => s.id === params.get('sujet')) ? params.get('sujet') : 'prix');
  const [objet, setObjet] = useState(params.get('objet') || '');
  const [message, setMessage] = useState('');
  const [prixConstate, setPrixConstate] = useState('');
  const [contact, setContact] = useState('');
  const [etat, setEtat] = useState(null); // null | 'envoi' | 'envoye' | 'en_attente'

  const envoyer = async (e) => {
    e.preventDefault();
    if (!message.trim() && !prixConstate) return;
    setEtat('envoi');
    const r = await sendFeedback({
      sujet,
      objet: objet.trim() || null,
      prix_constate: prixConstate ? Number(prixConstate) : null,
      message: message.trim() || null,
      contact: contact.trim() || null,
    });
    setEtat(r);
  };

  if (etat === 'envoye' || etat === 'en_attente') {
    return (
      <div style={{ padding: '3.25rem 1rem 7rem' }}>
        <div className="card flex-col items-center" style={{ textAlign: 'center', padding: '2rem 1.25rem' }}>
          <CheckCircle size={48} style={{ color: 'var(--primary)', marginBottom: '1rem' }} />
          <h1 className="text-xl">Merci !</h1>
          <p className="text-sm text-muted mb-4">
            {etat === 'envoye'
              ? 'Votre message nous est bien parvenu. Il nous aide à améliorer Pharma Guide BJ.'
              : 'Pas de connexion pour le moment : votre message est gardé sur le téléphone et sera envoyé automatiquement plus tard.'}
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>Retour à l'accueil</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '3.25rem 1rem 7rem' }}>
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-muted mb-2"
        style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer' }}>
        <ArrowLeft size={16} /> Retour
      </button>
      <h1 className="text-xl">Contactez-nous</h1>
      <p className="text-sm text-muted mb-4">
        Aidez-nous à corriger : un prix différent en pharmacie, un médicament manquant, une pharmacie de garde fermée…
      </p>

      <form onSubmit={envoyer} className="flex-col gap-4">
        <label className="flex-col gap-2">
          <span className="text-sm font-semibold">Sujet</span>
          <select className="form-field" value={sujet} onChange={(e) => setSujet(e.target.value)}>
            {SUJETS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </label>

        {sujet !== 'suggestion' && sujet !== 'autre' && (
          <label className="flex-col gap-2">
            <span className="text-sm font-semibold">{sujet === 'garde' ? 'Pharmacie concernée' : 'Médicament concerné'}</span>
            <input className="form-field" value={objet} onChange={(e) => setObjet(e.target.value)}
              placeholder={sujet === 'garde' ? 'Ex : Pharmacie Zogbo, Cotonou' : 'Ex : Doliprane 1000 mg B/8'} />
          </label>
        )}

        {sujet === 'prix' && (
          <label className="flex-col gap-2">
            <span className="text-sm font-semibold">Prix payé en pharmacie (FCFA)</span>
            <input className="form-field" type="number" inputMode="numeric" min="0" value={prixConstate}
              onChange={(e) => setPrixConstate(e.target.value)} placeholder="Ex : 950" />
          </label>
        )}

        <label className="flex-col gap-2">
          <span className="text-sm font-semibold">Message</span>
          <textarea className="form-field" rows={4} value={message} onChange={(e) => setMessage(e.target.value)}
            placeholder="Décrivez ce qui ne va pas, ou votre idée." maxLength={2000} />
        </label>

        <label className="flex-col gap-2">
          <span className="text-sm font-semibold">Votre téléphone ou e-mail <span className="text-muted">(facultatif)</span></span>
          <input className="form-field" value={contact} onChange={(e) => setContact(e.target.value)}
            placeholder="Seulement si vous souhaitez une réponse" maxLength={120} />
        </label>

        <button type="submit" className="btn btn-primary" disabled={etat === 'envoi' || (!message.trim() && !prixConstate)}
          style={{ padding: '0.9rem', opacity: !message.trim() && !prixConstate ? 0.6 : 1 }}>
          <Send size={18} /> {etat === 'envoi' ? 'Envoi…' : 'Envoyer'}
        </button>
      </form>

      <p className="text-xs text-muted mt-4">
        Base des médicaments : {dbCount} produits du répertoire ABMed
        {dbVersion?.date ? `, mise à jour le ${new Date(dbVersion.date).toLocaleDateString('fr-FR')}` : ''}.
        Prix public estimé = PGHT × 1,78 (arrêté interministériel n° 006 du 18 février 2002).
      </p>
    </div>
  );
}
