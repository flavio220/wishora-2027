"use client";
import { useEffect, useState } from "react";
import { Activity, Check, Eye, Gift, LogOut, RefreshCw, Wallet, X } from "lucide-react";

type Stats = { total: number; last24h: number; views: number; revenueXof: number; successfulPayments: number };
type Wish = { slug: string; senderName: string; recipientName: string; plan: string; views: number; createdAt: string };
type PendingPayment = { id: string; amount: number; method: string; plan: string; providerReference: string | null; createdAt: string; wish: { slug: string; senderName: string; recipientName: string } };
export default function Administration() {
  const [password, setPassword] = useState(""); const [authenticated, setAuthenticated] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null); const [wishes, setWishes] = useState<Wish[]>([]);
  const [pendingPayments, setPendingPayments] = useState<PendingPayment[]>([]);
  const [error, setError] = useState(""); const [loading, setLoading] = useState(false);
  async function load() { setLoading(true); setError(""); try { const r = await fetch("/api/admin/overview", { cache: "no-store" }); const d = await r.json(); if (!r.ok) throw new Error(d.error); setStats(d.stats); setWishes(d.wishes); setPendingPayments(d.pendingPayments ?? []); setAuthenticated(true); } catch(e) { setAuthenticated(false); setError(e instanceof Error ? e.message : "Erreur"); } finally { setLoading(false); } }
  useEffect(() => { void load(); }, []);
  async function login(e: React.FormEvent) { e.preventDefault(); setError(""); const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) }); const d = await r.json(); if (!r.ok) { setError(d.error || "Connexion impossible"); return; } setPassword(""); await load(); }
  async function logout() { await fetch("/api/admin/logout", { method: "POST" }); setAuthenticated(false); setStats(null); }
  async function reviewPayment(id: string, status: "SUCCESSFUL" | "FAILED") {
    const prompt = status === "SUCCESSFUL"
      ? "Confirmez uniquement après avoir vérifié le dépôt dans le compte Mobile Money marchand."
      : "Refuser cette demande de paiement ?";
    if (!window.confirm(prompt)) return;
    setError("");
    try {
      const response = await fetch(`/api/admin/payments/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "La décision n'a pas été enregistrée.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de validation.");
    }
  }
  if (!authenticated) return <main className="admin-shell"><form className="admin-login" onSubmit={login}><div className="brand"><span className="brand-mark" aria-hidden="true"></span> wishora <span className="brand-year">ADMIN</span></div><h1>Administration</h1><p>Accès réservé à l'équipe Wishora.</p><label>Mot de passe administrateur<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required /></label><button className="primary-btn full">Se connecter</button>{error && <p className="form-error">{error}</p>}</form></main>;
  return <main className="admin-shell"><div className="admin-wrap"><header className="admin-head"><div><div className="brand"><span className="brand-mark" aria-hidden="true"></span> wishora <span className="brand-year">ADMIN</span></div><h1>Vue d'ensemble</h1><p>Suivi des créations et de l'activité de la plateforme.</p></div><div className="admin-tools"><button className="outline-btn" onClick={load}><RefreshCw size={14}/> Actualiser</button><button className="outline-btn" onClick={logout}><LogOut size={14}/> Quitter</button></div></header>
    <section className="admin-stats">{[{label:"Vœux créés",value:stats?.total??0,icon:<Gift/>},{label:"Créés sur 24 h",value:stats?.last24h??0,icon:<Activity/>},{label:"Vues cumulées",value:stats?.views??0,icon:<Eye/>},{label:"Revenus confirmés",value:`${(stats?.revenueXof??0).toLocaleString("fr-FR")} FCFA`,icon:<Wallet/>}].map(x=><article className="admin-stat" key={x.label}><span>{x.icon}</span><small>{x.label}</small><strong>{x.value}</strong></article>)}</section>
    {error && <p className="form-error" role="alert">{error}</p>}
    <section className="admin-table payment-queue"><div className="admin-table-head"><h2>Paiements à vérifier</h2><span>{pendingPayments.length} en attente</span></div><p className="payment-review-note">Comparez chaque référence avec les mouvements du compte marchand avant toute confirmation. La référence saisie ne prouve pas le dépôt.</p><div className="admin-scroll"><table><thead><tr><th>Client</th><th>Offre</th><th>Montant</th><th>Réseau</th><th>Référence déclarée</th><th>Date</th><th>Décision</th></tr></thead><tbody>{pendingPayments.map(payment=><tr key={payment.id}><td>{payment.wish.senderName} → {payment.wish.recipientName}</td><td>{payment.plan}</td><td>{payment.amount.toLocaleString("fr-FR")} FCFA</td><td>{payment.method === "mtn_momo" ? "MTN MoMo" : "Celtiis Cash"}</td><td className="payment-reference">{payment.providerReference || "—"}</td><td>{new Date(payment.createdAt).toLocaleDateString("fr-FR")}</td><td><div className="payment-review-actions"><button className="payment-approve" onClick={()=>reviewPayment(payment.id,"SUCCESSFUL")}><Check size={14}/> Confirmer</button><button className="payment-reject" onClick={()=>reviewPayment(payment.id,"FAILED")}><X size={14}/> Refuser</button></div></td></tr>)}</tbody></table>{!pendingPayments.length&&<p className="admin-empty">Aucun paiement en attente.</p>}</div></section>
    <section className="admin-table"><div className="admin-table-head"><h2>Dernières créations</h2><span>{wishes.length} affichées · {stats?.successfulPayments??0} paiements confirmés</span></div><div className="admin-scroll"><table><thead><tr><th>Expéditeur</th><th>Destinataire</th><th>Offre</th><th>Vues</th><th>Date</th><th>Page</th></tr></thead><tbody>{wishes.map(w=><tr key={w.slug}><td>{w.senderName}</td><td>{w.recipientName}</td><td>{w.plan}</td><td>{w.views}</td><td>{new Date(w.createdAt).toLocaleDateString("fr-FR")}</td><td>{w.plan==="PENDING"?"En attente de paiement":<a href={`/v/${w.slug}`} target="_blank" rel="noreferrer">Ouvrir ↗</a>}</td></tr>)}</tbody></table>{!wishes.length&&<p className="admin-empty">Aucune création pour le moment.</p>}</div></section><p className="admin-warning">Les revenus sont comptabilisés uniquement après une confirmation vérifiée par l’équipe.</p></div></main>;
}
