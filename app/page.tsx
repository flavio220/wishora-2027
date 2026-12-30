"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Check, Crown, Gift, Music2, Sparkles, WandSparkles, Zap, Copy, CheckCheck, Share2 } from "lucide-react";

const templates = [
  { id: "midnight", name: "Minuit doré", tag: "Signature", color: "gold", description: "Une entrée dans la nouvelle année, élégante et lumineuse.", image: "https://images.unsplash.com/photo-1467810563316-b5476525c0f9?auto=format&fit=crop&w=1000&q=85", alt: "Feu d'artifice doré dans le ciel de nuit" },
  { id: "fireworks", name: "Nuit d'étoiles", tag: "Populaire", color: "blue", description: "Des feux d'artifice et une explosion de couleurs.", image: "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1000&q=85", alt: "Foule réunie sous des lumières de fête" },
  { id: "love", name: "À ceux qu'on aime", tag: "Émotion", color: "rose", description: "Un message tendre pour une personne qui compte.", image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1000&q=85", alt: "Bouquet de fleurs aux couleurs tendres" },
];

const offerVisuals = {
  essentiel: { image: "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=900&q=85", alt: "Confettis et décorations pour une célébration", caption: "LE PLAISIR DE PARTAGER", className: "film-essential" },
  emotion: { image: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=900&q=85", alt: "Une célébration illuminée par des lumières chaleureuses", caption: "VOS SOUVENIRS EN IMAGES", className: "film-emotion" },
  prestige: { image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=85", alt: "Une soirée élégante préparée pour une surprise", caption: "UNE SURPRISE À RÉVÉLER", className: "film-prestige" },
};

const planPrices = { FREE: 0, EMOTION: 500, PRESTIGE: 1000 } as const;

export default function Home() {
  const [sender, setSender] = useState("");
  const [recipient, setRecipient] = useState("");
  const [message, setMessage] = useState("Que 2027 t'apporte de belles surprises, de la paix et mille raisons de sourire. Bonne année !");
  const [template, setTemplate] = useState("midnight");
  const [plan, setPlan] = useState<keyof typeof planPrices>("FREE");
  const [paymentMethod, setPaymentMethod] = useState<"mtn_momo" | "celtiis_cash">("mtn_momo");
  const [paymentReference, setPaymentReference] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [manageUrl, setManageUrl] = useState("");
  const [pendingPayment, setPendingPayment] = useState(false);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const selected = useMemo(() => templates.find((t) => t.id === template) ?? templates[0], [template]);

  async function createWish() {
    setBusy(true); setNotice(""); setShareUrl(""); setManageUrl(""); setPendingPayment(false);
    try {
      const response = await fetch("/api/wishes", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderName: sender, recipientName: recipient, message, templateId: template, plan, ...(plan === "FREE" ? {} : { paymentMethod, paymentReference }) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "La création a échoué.");
      setShareUrl(data.shareUrl || "");
      setManageUrl(data.manageUrl || "");
      setPendingPayment(Boolean(data.pendingPayment));
      setShowPreview(false);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Une erreur est survenue.");
    } finally { setBusy(false); }
  }

  async function copyLink() {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
  }

  return (
    <main>
      <nav className="nav wrap">
        <a className="brand" href="#"><span className="brand-mark" aria-hidden="true"></span> wishora<span className="brand-year">2027</span></a>
        <div className="nav-links"><a href="#experiences">Expériences</a><a href="#offres">Offres</a><a href="#creer">Créer un vœu</a></div>
        <a className="nav-cta" href="#creer">Commencer <ArrowRight size={15}/></a>
      </nav>
      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14}/> L'année mérite une entrée exceptionnelle</div>
          <h1>Un simple vœu.<br/><em>Une émotion</em><br/>inoubliable.</h1>
          <p className="hero-text">Faites de vos vœux du Nouvel An une expérience à part. Personnalisez, surprenez et partagez un moment qui restera.</p>
          <div className="hero-actions"><a className="primary-btn" href="#creer">Créer mon vœu <ArrowRight size={17}/></a><a className="text-link" href="#experiences">Explorer les expériences <span>↗</span></a></div>
          <div className="hero-proof"><div className="proof-avatars"><i>F</i><i>M</i><i>A</i></div><span>Un message qui mérite mieux qu'un copier-coller.</span></div>
        </div>
        <div className="hero-art"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="hero-date"><span>THE NEXT CHAPTER</span><strong>2027</strong><small>Make it memorable.</small></div><div className="spark spark-a">✦</div><div className="spark spark-b">✧</div><div className="spark spark-c">✦</div><div className="hero-bottom"><span>NEW YEAR / NEW MOMENTS</span><span>01 — 01 — 2027</span></div></div>
      </section>
      <section className="ticker"><div>MAKE IT PERSONAL <b>✦</b> MAKE IT MAGICAL <b>✦</b> MAKE IT WISHORA <b>✦</b> MAKE IT PERSONAL <b>✦</b></div></section>
      <section className="section wrap" id="experiences">
        <div className="section-heading"><div><div className="eyebrow">BIEN PLUS QU'UNE CARTE</div><h2>Choisissez votre <em>émotion.</em></h2></div><p>Chaque modèle est une porte d'entrée vers un souvenir personnalisé.</p></div>
        <div className="template-grid">{templates.map(t => <button key={t.id} onClick={() => {setTemplate(t.id);document.getElementById("creer")?.scrollIntoView({behavior:"smooth"});}} className={`template-card ${t.color} ${template===t.id?"chosen":""}`}><div className="template-visual"><img className="template-photo" src={t.image} alt={t.alt} loading="lazy"/><span className="template-tag">{t.tag}</span><div className="template-number">20<br/><b>27</b></div><div className="template-stars">✦　✧　✦</div><span className="template-caption">A NEW BEGINNING</span></div><div className="template-info"><div><h3>{t.name}</h3><p>{t.description}</p></div><span className="round-arrow"><ArrowRight size={17}/></span></div></button>)}</div>
      </section>
      <section className="create-section" id="creer"><div className="wrap create-layout">
        <div className="create-intro"><div className="eyebrow"><WandSparkles size={14}/> ATELIER WISHORA</div><h2>Votre attention.<br/><em>Votre création.</em></h2><p>Quelques détails suffisent pour transformer un message en un moment spécial.</p><div className="create-note"><Sparkles size={17}/><span>Votre aperçu se met à jour au fil de votre création.</span></div></div>
        <div className="builder"><div className="builder-top"><span>01 / PERSONNALISATION</span><span className="live-dot">APERÇU EN DIRECT</span></div>
          <label>VOTRE PRÉNOM<input value={sender} onChange={e=>setSender(e.target.value)} placeholder="Ex. Flavio" maxLength={60}/></label>
          <label>DESTINATAIRE<input value={recipient} onChange={e=>setRecipient(e.target.value)} placeholder="Ex. Marie" maxLength={60}/></label>
          <label>VOTRE FORMULE<select value={plan} onChange={e=>setPlan(e.target.value as keyof typeof planPrices)}><option value="FREE">Essentiel · Gratuit</option><option value="EMOTION">Émotion · 500 FCFA</option><option value="PRESTIGE">Prestige · 1 000 FCFA</option></select></label>
          <label>CHOISIR UNE AMBIANCE<select value={template} onChange={e=>setTemplate(e.target.value)}>{templates.map(t=><option value={t.id} key={t.id}>{t.name}</option>)}</select></label>
          <label>VOTRE MESSAGE<textarea value={message} onChange={e=>setMessage(e.target.value)} maxLength={450}/><small>{message.length}/450 caractères</small></label>
          <button className="primary-btn full" disabled={busy || !sender.trim() || !recipient.trim() || message.trim().length<5} onClick={()=>setShowPreview(true)}>{busy?"Création…":"Prévisualiser mon vœu"} <ArrowRight size={17}/></button>
          <p className="fine-print">{plan === "FREE" ? "Création gratuite, sans inscription. Votre lien est prêt après validation." : "Pour une offre payante, le lien sera activé après vérification du dépôt."}</p>
          {notice && <p className="form-error" role="alert">{notice}</p>}
          {shareUrl && <div className="share-result"><div className="share-result-title"><CheckCheck size={17}/> Votre vœu est publié !</div><p>Partagez ce lien avec votre destinataire.</p><div className="share-url">{shareUrl}</div><div className="share-actions"><button className="outline-btn" onClick={copyLink}><Copy size={14}/>{copied?"Copié":"Copier le lien"}</button><a className="outline-btn" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent("Une surprise vous attend : "+shareUrl)}`}><Share2 size={14}/>Partager sur WhatsApp</a></div>{manageUrl && <p className="manage-hint">Lien privé de gestion : <a href={manageUrl}>ouvrir mon espace</a>. Conservez-le précieusement.</p>}</div>}
          {pendingPayment && manageUrl && <div className="share-result payment-pending-result"><div className="share-result-title"><CheckCheck size={17}/> Demande enregistrée, en attente de vérification</div><p>Nous vérifierons le dépôt sur le compte marchand avant de libérer le lien public.</p><p className="manage-hint"><a href={manageUrl}>Suivre le statut dans votre espace privé</a>. Gardez ce lien confidentiel.</p></div>}
        </div>
      </div></section>
      <section className="section wrap offers" id="offres"><div className="section-heading"><div><div className="eyebrow">À CHACUN SON EXPÉRIENCE</div><h2>Un peu de magie.<br/><em>Encore plus avec Premium.</em></h2></div><p>Commencez gratuitement. Débloquez les expériences avancées quand vous le souhaitez.</p></div>
        <div className="offer-grid">
          <article className="offer-card"><div className={`offer-film ${offerVisuals.essentiel.className}`}><img src={offerVisuals.essentiel.image} alt={offerVisuals.essentiel.alt} loading="lazy"/><span className="film-caption">{offerVisuals.essentiel.caption}</span><span className="film-mark" aria-hidden="true">✦</span></div><div className="offer-name">ESSENTIEL</div><div className="price">0 <small>FCFA</small></div><p>Pour envoyer un vœu qui fait plaisir.</p><ul><li><Check/> Modèles essentiels</li><li><Check/> Noms et message personnalisés</li><li><Check/> Animation de base</li><li><Check/> Lien de partage</li></ul><a href="#creer" onClick={()=>setPlan("FREE")} className="outline-btn">Commencer gratuitement</a></article>
          <article className="offer-card featured"><div className="popular"><Crown size={13}/> LE PLUS CHOISI</div><div className={`offer-film ${offerVisuals.emotion.className}`}><img src={offerVisuals.emotion.image} alt={offerVisuals.emotion.alt} loading="lazy"/><span className="film-caption">{offerVisuals.emotion.caption}</span><span className="film-mark" aria-hidden="true">✦</span></div><div className="offer-name">ÉMOTION</div><div className="price">500 <small>FCFA</small></div><p>Pour donner plus de relief à votre attention.</p><ul><li><Check/> Tout ce qui est inclus dans Essentiel</li><li><Check/> Galerie de photos</li><li><Check/> Musique personnalisée</li><li><Check/> Effets visuels exclusifs</li><li><Check/> Sans publicité</li></ul><a className="primary-btn full" href="#creer" onClick={()=>setPlan("EMOTION")}>Créer une expérience <ArrowRight/></a></article>
          <article className="offer-card"><div className={`offer-film ${offerVisuals.prestige.className}`}><img src={offerVisuals.prestige.image} alt={offerVisuals.prestige.alt} loading="lazy"/><span className="film-caption">{offerVisuals.prestige.caption}</span><span className="film-mark" aria-hidden="true">✦</span></div><div className="offer-name">PRESTIGE</div><div className="price">1 000 <small>FCFA</small></div><p>Pour créer une surprise qui marque les esprits.</p><ul><li><Check/> Tout ce qui est inclus dans Émotion</li><li><Check/> Cadeau mystère interactif</li><li><Check/> Message à révélation différée</li><li><Check/> Message vocal</li><li><Check/> Expérience immersive</li></ul><a className="outline-btn" href="#creer" onClick={()=>setPlan("PRESTIGE")}>Découvrir Prestige</a></article>
        </div><p className="payment-note"><Zap size={15}/> Paiement manuel sur MTN MoMo ou Celtiis Cash · activation après vérification du dépôt par l’équipe.</p>
      </section>
      <footer className="footer"><div className="wrap footer-inner"><a className="brand" href="#"><span className="brand-mark" aria-hidden="true"></span> wishora<span className="brand-year">2027</span></a><span>Chaque vœu mérite une expérience extraordinaire.</span><span>© 2026 Wishora</span></div></footer>
      {showPreview && <div className="modal-backdrop" onClick={()=>setShowPreview(false)}><div className={`preview-modal ${selected.color}`} onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowPreview(false)}>×</button><div className="preview-kicker">UNE CRÉATION WISHORA</div><div className="preview-year">2027</div><div className="preview-to">Pour {recipient.trim() || "quelqu'un de spécial"}</div><p className="preview-message">{message}</p><div className="preview-from">Avec affection, {sender.trim() || "votre prénom"}</div><div className="preview-footer">✦ {selected.name.toUpperCase()} · WISHORA ✦</div>{plan !== "FREE" && <section className="manual-payment"><h2>Paiement manuel · {planPrices[plan].toLocaleString("fr-FR")} FCFA</h2><p>Envoyez exactement ce montant au numéro marchand:</p><strong className="merchant-number">{process.env.NEXT_PUBLIC_MANUAL_PAYMENT_NUMBER || "+2290169846232"}</strong><label>RÉSEAU UTILISÉ<select value={paymentMethod} onChange={e=>setPaymentMethod(e.target.value as "mtn_momo" | "celtiis_cash")}><option value="mtn_momo">MTN MoMo</option><option value="celtiis_cash">Celtiis Cash</option></select></label><label>RÉFÉRENCE DE TRANSACTION<input value={paymentReference} onChange={e=>setPaymentReference(e.target.value)} placeholder="Référence affichée après le dépôt" maxLength={100}/></label><p className="manual-payment-warning">La référence seule n'est pas une preuve de paiement. Le lien sera activé après vérification du dépôt.</p></section>}<div className="preview-actions"><button className="primary-btn" disabled={busy || (plan !== "FREE" && paymentReference.trim().length < 4)} onClick={createWish}>{busy?"Enregistrement…":plan === "FREE" ? "Publier et obtenir mon lien" : "Envoyer pour vérification"} <ArrowRight size={15}/></button></div>{notice&&<p className="form-error">{notice}</p>}</div></div>}
    </main>
  );
}
