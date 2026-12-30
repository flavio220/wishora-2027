"use client";

import { useEffect, useState } from "react";
import { Gift, Sparkles } from "lucide-react";

type WishData = {
  slug: string; senderName: string; recipientName: string; message: string;
  templateId: string; plan: string; createdAt: string;
};
export default function WishPage({ params }: { params: Promise<{ slug: string }> }) {
  const [slug, setSlug] = useState("");
  const [wish, setWish] = useState<WishData | null>(null);
  const [locked, setLocked] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [opened, setOpened] = useState(false);

  useEffect(() => { params.then(p => setSlug(p.slug)); }, [params]);
  useEffect(() => {
    if (!slug) return;
    fetch(`/api/wishes/${slug}`).then(async r => {
      const data = await r.json();
      if (!r.ok) setError(data.error || "Vœu introuvable.");
      else if (data.locked) setLocked(data.revealAt);
      else setWish(data.wish);
    }).catch(() => setError("Impossible de charger ce vœu."));
  }, [slug]);

  const tone = wish?.templateId === "fireworks" ? "blue" : wish?.templateId === "love" ? "rose" : "gold";
  return <main className={`wish-page ${tone}`}>
    <div className="wish-card">
      <div className="wish-brand"><span className="brand-mark">W</span> wishora <small>2027</small></div>
      {error ? <><Gift size={38}/><h1>Un petit imprévu.</h1><p>{error}</p></> :
       locked ? <><Gift size={45}/><div className="eyebrow">UNE SURPRISE VOUS ATTEND</div><h1>Le moment n'est pas encore arrivé.</h1><p>Cette attention se dévoilera à la date prévue.</p><small>{new Date(locked).toLocaleString("fr-FR")}</small></> :
       !wish ? <><Sparkles className="loading-spark"/><h1>Préparation de votre surprise…</h1></> :
       !opened ? <><div className="wish-eyebrow">UNE ATTENTION PERSONNELLE</div><div className="wish-year">2027</div><h1>Un vœu spécial<br/>vous attend.</h1><p>Une création préparée pour {wish.recipientName}.</p><button className="primary-btn" onClick={()=>setOpened(true)}><Gift size={17}/> Ouvrir mon cadeau</button></> :
       <><div className="wish-eyebrow">POUR {wish.recipientName.toUpperCase()}</div><div className="wish-year">2027</div><h1>Bonne année !</h1><p className="wish-message">{wish.message}</p><div className="wish-sign">Avec affection,<br/><strong>{wish.senderName}</strong></div><div className="wish-footer">✦ CRÉÉ AVEC WISHORA ✦</div><a className="primary-btn" href="/">Créer mon propre vœu <Sparkles size={16}/></a></>}
    </div>
  </main>;
}
