import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate, parseIPv4, validate, prefixFromMask, subnets, prefixForHosts, maskFromPrefix, toDotted, inSameNetwork } from '../src/lib/ip';

const calc = (ip: string, p: number) => calculate(parseIPv4(ip)!, p);

test('parseIPv4 accepts valid and rejects invalid', () => {
  assert.equal(parseIPv4('192.168.1.1'), 3232235777);
  assert.equal(parseIPv4('0.0.0.0'), 0);
  assert.equal(parseIPv4('255.255.255.255'), 4294967295);
  for (const bad of ['256.1.1.1', '1.2.3', '1.2.3.4.5', '01.2.3.4', 'a.b.c.d', '', '1.2.3.-4', '1..2.3']) assert.equal(parseIPv4(bad), null, bad);
});

test('192.168.1.10/24', () => {
  const r = calc('192.168.1.10', 24);
  assert.equal(r.mask, '255.255.255.0');
  assert.equal(r.network, '192.168.1.0');
  assert.equal(r.broadcast, '192.168.1.255');
  assert.equal(r.firstHost, '192.168.1.1');
  assert.equal(r.lastHost, '192.168.1.254');
  assert.equal(r.usableHosts, 254);
  assert.equal(r.ipClass, 'C');
  assert.equal(r.isPrivate, true);
});

test('10.20.30.40/8 class A private', () => {
  const r = calc('10.20.30.40', 8);
  assert.equal(r.network, '10.0.0.0');
  assert.equal(r.broadcast, '10.255.255.255');
  assert.equal(r.usableHosts, 16777214);
  assert.equal(r.ipClass, 'A');
  assert.equal(r.isPrivate, true);
});

test('172.16.5.130/26', () => {
  const r = calc('172.16.5.130', 26);
  assert.equal(r.mask, '255.255.255.192');
  assert.equal(r.network, '172.16.5.128');
  assert.equal(r.broadcast, '172.16.5.191');
  assert.equal(r.firstHost, '172.16.5.129');
  assert.equal(r.lastHost, '172.16.5.190');
  assert.equal(r.usableHosts, 62);
  assert.equal(r.ipClass, 'B');
  assert.equal(r.isPrivate, true);
});

test('172.32.0.1 is public (outside 172.16/12)', () => {
  assert.equal(calc('172.32.0.1', 16).isPrivate, false);
  assert.equal(calc('172.31.255.1', 16).isPrivate, true);
  assert.equal(calc('8.8.8.8', 24).isPrivate, false);
});

test('edge prefixes /0 /31 /32 /30', () => {
  const r0 = calc('1.2.3.4', 0);
  assert.equal(r0.mask, '0.0.0.0');
  assert.equal(r0.network, '0.0.0.0');
  assert.equal(r0.broadcast, '255.255.255.255');
  assert.equal(r0.usableHosts, 4294967294);
  const r31 = calc('192.168.0.1', 31);
  assert.equal(r31.usableHosts, 2);
  assert.equal(r31.firstHost, '192.168.0.0');
  assert.equal(r31.lastHost, '192.168.0.1');
  const r32 = calc('192.168.0.1', 32);
  assert.equal(r32.usableHosts, 1);
  assert.equal(r32.firstHost, '192.168.0.1');
  const r30 = calc('192.168.0.5', 30);
  assert.equal(r30.usableHosts, 2);
  assert.equal(r30.firstHost, '192.168.0.5');
  assert.equal(r30.lastHost, '192.168.0.6');
});

test('classes and special ranges', () => {
  assert.equal(calc('127.0.0.1', 8).special, 'loopback');
  assert.equal(calc('169.254.10.1', 16).special, 'link-local');
  assert.equal(calc('224.0.0.5', 24).ipClass, 'D');
  assert.equal(calc('240.0.0.1', 24).ipClass, 'E');
  assert.equal(calc('128.0.0.1', 16).ipClass, 'B');
  assert.equal(calc('191.255.0.1', 16).ipClass, 'B');
  assert.equal(calc('192.0.0.1', 24).ipClass, 'C');
});

test('validate', () => {
  assert.deepEqual(validate('10.0.0.1', '24'), { ok: true, ip: parseIPv4('10.0.0.1'), prefix: 24 });
  assert.deepEqual(validate('10.0.0.1', '/24'), { ok: true, ip: parseIPv4('10.0.0.1'), prefix: 24 });
  assert.equal(validate('10.0.0.1', '33').ok, false);
  assert.equal(validate('10.0.0.1', '-1').ok, false);
  assert.equal(validate('10.0.0.1', '2.5').ok, false);
  assert.equal(validate('10.0.0', '24').ok, false);
  assert.equal(validate('', '24').ok, false);
});

test('mask conversions', () => {
  assert.equal(prefixFromMask('255.255.255.0'), 24);
  assert.equal(prefixFromMask('255.255.255.192'), 26);
  assert.equal(prefixFromMask('255.0.255.0'), null);
  assert.equal(toDotted(maskFromPrefix(20)), '255.255.240.0');
});

test('subnets split', () => {
  const s = subnets(parseIPv4('192.168.10.0')!, 24, 26);
  assert.equal(s.length, 4);
  assert.deepEqual(s.map((x) => x.network), ['192.168.10.0', '192.168.10.64', '192.168.10.128', '192.168.10.192']);
  assert.equal(s[3].broadcast, '192.168.10.255');
  assert.equal(subnets(parseIPv4('192.168.10.0')!, 24, 24).length, 0);
});

test('prefixForHosts', () => {
  assert.equal(prefixForHosts(2), 30);
  assert.equal(prefixForHosts(3), 29);
  assert.equal(prefixForHosts(30), 27);
  assert.equal(prefixForHosts(31), 26);
  assert.equal(prefixForHosts(254), 24);
  assert.equal(prefixForHosts(255), 23);
});

test('inSameNetwork', () => {
  assert.equal(inSameNetwork('192.168.1.10', '192.168.1.200', 24), true);
  assert.equal(inSameNetwork('192.168.1.10', '192.168.2.10', 24), false);
  assert.equal(inSameNetwork('192.168.1.10', '192.168.2.10', 16), true);
});
