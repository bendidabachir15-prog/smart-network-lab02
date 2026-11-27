// Simulated command-line tools for the troubleshooting lab. Pure, no real network traffic.
import type { Cat, Res, TestCtx } from '../data/scenarios';
import { parseIPv4 } from './ip';

type Lang = 'fr' | 'ar';
export interface CmdResult { output: string; summary: string; known: boolean; cleared?: boolean }

const isHostname = (s: string) => /[a-z]/i.test(s) && !/^\d+(\.\d+){3}$/.test(s);

export function helpText(lang: Lang): string {
  return lang === 'fr'
    ? 'Commandes disponibles :\n  ipconfig            configuration IP\n  ipconfig /all       configuration détaillée\n  ipconfig /renew     renouveler le bail DHCP\n  ping <adresse|nom>  test de connectivité\n  tracert <adresse>   chemin vers une destination\n  nslookup <nom>      résolution DNS\n  arp -a              table ARP\n  clear               effacer l’écran'
    : 'Available commands:\n  ipconfig            IP configuration\n  ipconfig /all       detailed configuration\n  ipconfig /renew     renew the DHCP lease\n  ping <address|name> connectivity test\n  tracert <address>   path to a destination\n  nslookup <name>     DNS resolution\n  arp -a              ARP table\n  clear               clear the screen';
}

export function categorize(ctx: TestCtx, target: string): Cat | 'loopback' {
  const n = parseIPv4(target);
  if (n !== null && (n >>> 24) === 127) return 'loopback';
  if (target === 'localhost') return 'loopback';
  if (ctx.ip && target === ctx.ip) return 'self';
  if (ctx.gw && target === ctx.gw) return 'gw';
  if (n !== null) {
    const a = n >>> 24, b = (n >>> 16) & 255;
    const priv = a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
    if (a === 192 && b === 168 && ((n >>> 8) & 255) === 1) return 'lan';
    if (priv) return 'lan';
    return 'inet';
  }
  return 'name';
}

function pingResult(ctx: TestCtx, target: string): { res: Res; cat: Cat | 'loopback' } {
  const cat = categorize(ctx, target);
  if (cat === 'loopback') return { res: 'ok', cat };
  if (ctx.override && ctx.override[target]) return { res: ctx.override[target], cat };
  if (!ctx.link) return { res: 'general', cat };
  return { res: ctx.ping[cat], cat };
}

export function ping(ctx: TestCtx, target: string, lang: Lang): CmdResult {
  const fr = lang === 'fr';
  if (!target) return { output: fr ? 'Utilisation : ping <adresse | nom>' : 'Usage: ping <address | name>', summary: '', known: true };
  let ip = target;
  const lines: string[] = [];
  if (isHostname(target) && target !== 'localhost') {
    if (!ctx.dnsOk || !ctx.link) {
      const out = fr ? `La requête Ping n’a pas pu trouver l’hôte ${target}. Vérifiez le nom et essayez à nouveau.` : `Ping request could not find host ${target}. Please check the name and try again.`;
      return { output: out, summary: fr ? `ping ${target} : nom non résolu (KO)` : `ping ${target}: name not resolved (FAIL)`, known: true };
    }
    ip = '142.250.74.46';
  }
  const { res, cat } = isHostname(target) && target !== 'localhost' ? { res: ctx.ping.inet === 'ok' ? 'ok' as Res : ctx.ping.inet, cat: 'name' as const } : pingResult(ctx, target);
  const shown = target === 'localhost' ? '127.0.0.1' : ip;
  lines.push(fr ? `Envoi d’une requête 'Ping' ${target !== shown ? target + ' [' + shown + '] ' : shown} avec 32 octets de données :` : `Pinging ${target !== shown ? target + ' [' + shown + ']' : shown} with 32 bytes of data:`);
  const ttl = cat === 'lan' ? 128 : cat === 'gw' ? 64 : cat === 'name' || cat === 'inet' ? 117 : 128;
  for (let i = 0; i < 4; i++) {
    if (res === 'ok') {
      const ms = cat === 'inet' || cat === 'name' ? 22 + i * 2 : cat === 'loopback' || cat === 'self' ? 0 : 1;
      lines.push(fr ? `Réponse de ${shown} : octets=32 temps${ms === 0 ? '<1ms' : '=' + ms + 'ms'} TTL=${ttl}` : `Reply from ${shown}: bytes=32 time${ms === 0 ? '<1ms' : '=' + ms + 'ms'} TTL=${ttl}`);
    } else if (res === 'unreach') {
      lines.push(fr ? `Réponse de ${ctx.ip} : Impossible de joindre l’hôte de destination.` : `Reply from ${ctx.ip}: Destination host unreachable.`);
    } else if (res === 'timeout') {
      lines.push(fr ? 'Délai d’attente de la demande dépassé.' : 'Request timed out.');
    } else {
      lines.push(fr ? 'PING : échec de la transmission. Échec général.' : 'PING: transmit failed. General failure.');
    }
  }
  const recv = res === 'ok' ? 4 : 0;
  lines.push('');
  lines.push(fr ? `Statistiques Ping pour ${shown}:` : `Ping statistics for ${shown}:`);
  lines.push(fr ? `    Paquets : envoyés = 4, reçus = ${recv}, perdus = ${4 - recv} (${recv ? 0 : 100}% perte)` : `    Packets: Sent = 4, Received = ${recv}, Lost = ${4 - recv} (${recv ? 0 : 100}% loss)`);
  const summary = recv ? (fr ? `ping ${target} : 4/4 réponses (OK)` : `ping ${target}: 4/4 replies (OK)`) : (fr ? `ping ${target} : 0/4 réponse (KO — ${res === 'timeout' ? 'délai dépassé' : res === 'unreach' ? 'hôte inaccessible' : 'échec général'})` : `ping ${target}: 0/4 replies (FAIL — ${res})`);
  return { output: lines.join('\n'), summary, known: true };
}

export function ipconfig(ctx: TestCtx, args: string, lang: Lang): CmdResult {
  const fr = lang === 'fr';
  const a = args.trim().toLowerCase();
  if (a === '/renew') {
    if (!ctx.link) return { output: fr ? `Une erreur s’est produite lors du renouvellement de l’interface ${ctx.adapter} : impossible de contacter votre serveur DHCP.` : `An error occurred while renewing interface ${ctx.adapter}: unable to contact your DHCP server.`, summary: fr ? 'ipconfig /renew : échec (pas de liaison)' : 'ipconfig /renew: failed (no link)', known: true };
    if (!ctx.dhcp) return { output: fr ? `Le DHCP n’est pas activé pour l’interface ${ctx.adapter}.` : `DHCP is not enabled for the interface ${ctx.adapter}.`, summary: fr ? 'ipconfig /renew : DHCP désactivé sur la carte' : 'ipconfig /renew: DHCP disabled on adapter', known: true };
    return { output: fr ? 'Le bail DHCP a été renouvelé.' : 'The DHCP lease was renewed.', summary: 'ipconfig /renew : OK', known: true };
  }
  if (a !== '' && a !== '/all') return { output: fr ? 'Option non reconnue. Utilisez ipconfig ou ipconfig /all.' : 'Unrecognised option. Use ipconfig or ipconfig /all.', summary: '', known: true };
  const L: string[] = [];
  L.push(fr ? 'Configuration IP de Windows' : 'Windows IP Configuration', '');
  if (a === '/all') L.push(`   Host Name . . . . . . . . . . . . : ${ctx.host}`, '');
  L.push(`${ctx.adapter === 'Wi-Fi' ? (fr ? 'Carte réseau sans fil' : 'Wireless LAN adapter') : (fr ? 'Carte Ethernet' : 'Ethernet adapter')} ${ctx.adapter} :`, '');
  if (!ctx.link) {
    L.push(fr ? '   État du média. . . . . . . . . . . . : Média déconnecté' : '   Media State . . . . . . . . . . . : Media disconnected');
    if (a === '/all') L.push(`   Physical Address. . . . . . . . . : ${ctx.mac}`, `   DHCP Enabled. . . . . . . . . . . : ${ctx.dhcp ? 'Yes' : 'No'}`);
    return { output: L.join('\n'), summary: fr ? 'ipconfig : média déconnecté (aucune liaison, aucune IP)' : 'ipconfig: media disconnected (no link, no IP)', known: true };
  }
  if (a === '/all') L.push(`   Physical Address. . . . . . . . . : ${ctx.mac}`, `   DHCP Enabled. . . . . . . . . . . : ${ctx.dhcp ? 'Yes' : 'No'}`);
  L.push(`   IPv4 Address. . . . . . . . . . . : ${ctx.ip}`, `   Subnet Mask . . . . . . . . . . . : ${ctx.mask}`, `   Default Gateway . . . . . . . . . : ${ctx.gw ?? ''}`);
  if (a === '/all') L.push(`   DHCP Server . . . . . . . . . . . : ${ctx.dhcp ? '192.168.1.1' : '—'}`, `   DNS Servers . . . . . . . . . . . : ${ctx.dns ?? ''}`);
  return { output: L.join('\n'), summary: `ipconfig : ${ctx.ip}/${ctx.mask} gw ${ctx.gw}${ctx.dhcp ? ' (DHCP)' : fr ? ' (statique)' : ' (static)'}`, known: true };
}

export function tracert(ctx: TestCtx, target: string, lang: Lang): CmdResult {
  const fr = lang === 'fr';
  if (!target) return { output: fr ? 'Utilisation : tracert <adresse>' : 'Usage: tracert <address>', summary: '', known: true };
  if (isHostname(target) && !ctx.dnsOk) return { output: fr ? `Impossible de résoudre le nom du système cible ${target}.` : `Unable to resolve target system name ${target}.`, summary: fr ? `tracert ${target} : nom non résolu (KO)` : `tracert ${target}: name not resolved (FAIL)`, known: true };
  const cat = categorize(ctx, target);
  const L: string[] = [fr ? `Détermination de l’itinéraire vers ${target} avec un maximum de 30 sauts :` : `Tracing route to ${target} over a maximum of 30 hops:`, ''];
  if (!ctx.link) { L.push(fr ? '  1  PING : échec de la transmission. Échec général.' : '  1  General failure.'); return { output: L.join('\n'), summary: fr ? `tracert ${target} : échec (aucune liaison)` : `tracert ${target}: failed (no link)`, known: true }; }
  if (cat === 'inet' || cat === 'name') {
    const hops = ctx.hops ?? [];
    let fail = false;
    hops.forEach((h, i) => {
      if (h) L.push(`${String(i + 1).padStart(3)}    ${h.ms < 2 ? '<1' : h.ms} ms   ${h.ip}`);
      else { fail = true; L.push(`${String(i + 1).padStart(3)}     *        *        *     ${fr ? 'Délai d’attente de la demande dépassé.' : 'Request timed out.'}`); }
    });
    if (fail) L.push('', fr ? '(simulation interrompue après 4 sauts sans réponse)' : '(simulation stopped after 4 hops without reply)');
    else L.push('', fr ? 'Itinéraire déterminé.' : 'Trace complete.');
    const firstFail = hops.findIndex((h) => !h);
    return { output: L.join('\n'), summary: fail ? (fr ? `tracert ${target} : s’arrête au saut ${firstFail + 1}${firstFail === 1 ? ' (juste après le routeur)' : ''} (KO)` : `tracert ${target}: stops at hop ${firstFail + 1}${firstFail === 1 ? ' (right after the router)' : ''} (FAIL)`) : `tracert ${target} : OK`, known: true };
  }
  const r = pingResult(ctx, target);
  if (r.res === 'ok') { L.push(`  1    <1 ms   ${target}`, '', fr ? 'Itinéraire déterminé.' : 'Trace complete.'); return { output: L.join('\n'), summary: `tracert ${target} : OK`, known: true }; }
  L.push(fr ? '  1  ' + (ctx.ip ?? '') + ' Impossible de joindre l’hôte de destination.' : `  1  ${ctx.ip} reports: Destination host unreachable.`);
  return { output: L.join('\n'), summary: fr ? `tracert ${target} : inaccessible (KO)` : `tracert ${target}: unreachable (FAIL)`, known: true };
}

export function nslookup(ctx: TestCtx, name: string, lang: Lang): CmdResult {
  const fr = lang === 'fr';
  if (!name) return { output: fr ? 'Utilisation : nslookup <nom>' : 'Usage: nslookup <name>', summary: '', known: true };
  if (!ctx.link || !ctx.dns) return { output: fr ? '*** Aucun serveur DNS configuré ou joignable.' : '*** No DNS server configured or reachable.', summary: `nslookup ${name} : KO`, known: true };
  if (!ctx.dnsOk) {
    return { output: `Server:  UnKnown\nAddress:  ${ctx.dns}\n\nDNS request timed out.\n    timeout was 2 seconds.\n*** Request to UnKnown timed-out`, summary: fr ? `nslookup ${name} : délai dépassé (KO)` : `nslookup ${name}: timed out (FAIL)`, known: true };
  }
  return { output: `Server:  gateway.lan\nAddress:  ${ctx.dns}\n\n${fr ? 'Réponse ne faisant pas autorité' : 'Non-authoritative answer'}:\nName:    ${name}\nAddress:  142.250.74.46`, summary: `nslookup ${name} : 142.250.74.46 (OK)`, known: true };
}

export function arp(ctx: TestCtx, lang: Lang): CmdResult {
  const fr = lang === 'fr';
  if (!ctx.link || !ctx.ip) return { output: fr ? 'Aucune entrée ARP trouvée.' : 'No ARP Entries Found.', summary: fr ? 'arp -a : aucune entrée' : 'arp -a: no entries', known: true };
  const gwOk = ctx.ping.gw === 'ok';
  const rows = gwOk ? '  192.168.1.1           aa-bb-cc-00-00-01     dynamic\n  192.168.1.255         ff-ff-ff-ff-ff-ff     static' : '  192.168.1.255         ff-ff-ff-ff-ff-ff     static';
  return { output: `Interface: ${ctx.ip} --- 0x4\n  Internet Address      Physical Address      Type\n${rows}`, summary: gwOk ? (fr ? 'arp -a : MAC de la passerelle connue' : 'arp -a: gateway MAC known') : (fr ? 'arp -a : passerelle absente de la table (KO)' : 'arp -a: gateway missing (FAIL)'), known: true };
}

export function runCommand(ctx: TestCtx, raw: string, lang: Lang): CmdResult {
  const line = raw.trim().replace(/\s+/g, ' ');
  const [cmd, ...rest] = line.split(' ');
  const arg = rest.join(' ');
  switch (cmd.toLowerCase()) {
    case '': return { output: '', summary: '', known: true };
    case 'help': case '?': return { output: helpText(lang), summary: '', known: true };
    case 'clear': case 'cls': return { output: '', summary: '', known: true, cleared: true };
    case 'ipconfig': return ipconfig(ctx, arg, lang);
    case 'ping': return ping(ctx, rest.filter((x) => !x.startsWith('-'))[0] ?? '', lang);
    case 'tracert': case 'traceroute': return tracert(ctx, rest[0] ?? '', lang);
    case 'nslookup': return nslookup(ctx, rest[0] ?? '', lang);
    case 'arp': return arp(ctx, lang);
    default: return { output: lang === 'fr' ? `« ${cmd} » n’est pas reconnu. Tapez « help ».` : `'${cmd}' is not recognised. Type 'help'.`, summary: '', known: false };
  }
}
